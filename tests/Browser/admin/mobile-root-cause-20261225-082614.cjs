const { chromium } = require('playwright');
const fs = require('fs');

const URL = 'http://127.0.0.1:8000/admin/dashboard';
const stamp = process.argv[2];

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage({
        viewport: { width: 390, height: 844 }
    });

    const report = {
        ancestors: [],
        overflow: [],
        experiments: []
    };

    try {
        await page.goto(URL);
        await page.waitForTimeout(500);

        console.log('\n=== 1. TABLE PARENT STRUCTURE ===');

        report.ancestors = await page.evaluate(() => {
            const table = document.querySelector('table');
            const result = [];

            let el = table;

            while (el) {
                const s = getComputedStyle(el);
                const r = el.getBoundingClientRect();

                result.push({
                    tag: el.tagName,
                    id: el.id,
                    class: String(el.className),
                    width: Math.round(r.width),
                    left: Math.round(r.left),
                    right: Math.round(r.right),
                    clientWidth: el.clientWidth,
                    scrollWidth: el.scrollWidth,
                    cssWidth: s.width,
                    minWidth: s.minWidth,
                    maxWidth: s.maxWidth,
                    display: s.display,
                    grid: s.gridTemplateColumns,
                    flex: s.flex,
                    padding: s.padding,
                    margin: s.margin,
                    overflowX: s.overflowX,
                    boxSizing: s.boxSizing
                });

                el = el.parentElement;
            }

            return result;
        });

        console.log(
            JSON.stringify(report.ancestors, null, 2)
        );

        console.log('\n=== 2. OVERFLOW ROOT ELEMENTS ===');

        report.overflow = await page.evaluate(() => {
            const elements = [...document.querySelectorAll('body *')];

            return elements.filter(el => {
                const r = el.getBoundingClientRect();

                if (!r.width || !r.height) return false;
                if (r.right <= innerWidth + 2) return false;

                if (el.closest('table')) return false;

                return true;
            }).map(el => {
                const s = getComputedStyle(el);
                const r = el.getBoundingClientRect();

                return {
                    tag: el.tagName,
                    id: el.id,
                    class: String(el.className),
                    width: Math.round(r.width),
                    right: Math.round(r.right),
                    minWidth: s.minWidth,
                    display: s.display,
                    position: s.position,
                    overflowX: s.overflowX
                };
            }).slice(0,30);
        });

        console.log(
            JSON.stringify(report.overflow, null, 2)
        );

        console.log('\n=== 3. AUTOMATIC CSS EXPERIMENTS ===');

        const experiments = [
            {
                name: 'Table wrapper containment',
                css: `
                    .ppws-responsive-table {
                        contain: inline-size !important;
                        min-width: 0 !important;
                        max-width: 100% !important;
                        overflow-x: auto !important;
                    }
                `
            },
            {
                name: 'Table parent width reset',
                css: `
                    .ppws-table-parent {
                        min-width: 0 !important;
                        max-width: 100% !important;
                        box-sizing: border-box !important;
                    }
                    .ppws-responsive-table {
                        contain: inline-size !important;
                        overflow-x: auto !important;
                    }
                `
            },
            {
                name: 'Table parent grid reset',
                css: `
                    .ppws-table-parent {
                        min-width: 0 !important;
                        max-width: 100% !important;
                        grid-template-columns:
                            minmax(0,1fr) !important;
                        box-sizing: border-box !important;
                    }
                    .ppws-responsive-table {
                        contain: inline-size !important;
                        overflow-x: auto !important;
                    }
                `
            },
            {
                name: 'Table isolation test',
                css: `
                    table {
                        display: none !important;
                    }
                `,
                diagnosticOnly: true
            }
        ];

        for (const experiment of experiments) {
            const sizes = [];

            for (const width of [430,390,360]) {
                await page.setViewportSize({
                    width,
                    height: 844
                });

                await page.goto(URL);
                await page.waitForTimeout(250);

                await page.addStyleTag({
                    content: experiment.css
                });

                const data = await page.evaluate(() => {
                    const wrapper = document.querySelector(
                        '.ppws-responsive-table'
                    );

                    return {
                        viewport: innerWidth,
                        document:
                            document.documentElement.scrollWidth,
                        body: document.body.scrollWidth,
                        tableVisible: !!document.querySelector(
                            'table'
                        )?.getClientRects().length,
                        wrapperWidth: wrapper?.clientWidth,
                        wrapperScroll: wrapper?.scrollWidth
                    };
                });

                const pass =
                    data.document <= width + 2 &&
                    data.body <= width + 2;

                sizes.push({ pass, ...data });

                console.log(
                    `[${pass ? 'PASS' : 'FAIL'}] ` +
                    `${experiment.name} ${width}px ` +
                    JSON.stringify(data)
                );
            }

            report.experiments.push({
                ...experiment,
                passed: sizes.every(x => x.pass),
                sizes
            });
        }

        console.log('\n=== 4. EXPERIMENT SUMMARY ===');

        for (const item of report.experiments) {
            console.log(
                `[${item.passed ? 'PASS' : 'FAIL'}] ` +
                item.name +
                (item.diagnosticOnly
                    ? ' - DIAGNOSTIC ONLY'
                    : '')
            );
        }

        const candidate = report.experiments.find(
            x => x.passed && !x.diagnosticOnly
        );

        if (candidate) {
            console.log(
                '\nRECOMMENDED FIX: ' + candidate.name
            );
            console.log(candidate.css);
        } else {
            console.log(
                '\nRECOMMENDED FIX: Further layout inspection'
            );
        }

    } finally {
        await browser.close();

        fs.writeFileSync(
            `docs/testing/FE16.7.1-${stamp}.json`,
            JSON.stringify(report,null,2)
        );
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});