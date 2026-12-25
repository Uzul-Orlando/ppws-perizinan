const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const phase = process.argv[3] || 'discover';
const URL = 'http://127.0.0.1:8000/admin/dashboard';

const sizes = [
    [1920,1080],
    [1440,900],
    [1366,768],
    [768,1024],
    [430,932],
    [390,844],
    [360,800]
];

const candidates = [18,14,12,10,8,6].map(width => ({
    name: `Chart bars ${width}px`,
    css: `
@media (max-width: 600px) {
    .barpair {
        min-width: 0 !important;
        gap: 3px !important;
    }

    .barpair .bar {
        width: ${width}px !important;
        max-width: ${width}px !important;
        min-width: 0 !important;
        flex-shrink: 1 !important;
    }
}
`
}));

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage();
    const errors = [];
    const report = {
        phase,
        experiments: [],
        results: [],
        errors
    };

    page.on('pageerror', e => errors.push(e.message));

    async function measure(width,height,css) {
        await page.setViewportSize({
            width,height
        });

        const response = await page.goto(
            URL,
            {waitUntil: 'load'}
        );

        await page.waitForTimeout(300);

        if (css) {
            await page.addStyleTag({
                content: css
            });
        }

        const data = await page.evaluate(() => {
            const bars = [
                ...document.querySelectorAll('.barpair .bar')
            ];

            const pairs = [
                ...document.querySelectorAll('.barpair')
            ];

            const wrapper = document.querySelector(
                '.ppws-responsive-table'
            );

            return {
                viewport: innerWidth,
                document:
                    document.documentElement.scrollWidth,
                body: document.body.scrollWidth,
                bars: bars.length,
                visibleBars: bars.filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.width > 0 && r.height > 0;
                }).length,
                outsidePairs: pairs.filter(el =>
                    el.getBoundingClientRect().right >
                    innerWidth + 2
                ).length,
                tableVisible: !!document.querySelector(
                    'table'
                )?.getClientRects().length,
                tableScrollable: !!wrapper &&
                    wrapper.scrollWidth > wrapper.clientWidth &&
                    getComputedStyle(wrapper).overflowX === 'auto'
            };
        });

        const pass =
            response?.status() === 200 &&
            data.document <= width + 2 &&
            data.body <= width + 2 &&
            data.bars > 0 &&
            data.visibleBars > 0 &&
            data.outsidePairs === 0 &&
            data.tableVisible &&
            (width > 600 || data.tableScrollable);

        return {
            width,height,pass,...data
        };
    }

    try {
        if (phase === 'discover') {
            console.log('\n=== CHART STRUCTURE ===');

            await page.setViewportSize({
                width:390,height:844
            });

            await page.goto(URL);

            const structure = await page.evaluate(() => {
                let el = document.querySelector('.barpair');
                const result = [];

                while (el && el !== document.body) {
                    const s = getComputedStyle(el);
                    const r = el.getBoundingClientRect();

                    result.push({
                        tag:el.tagName,
                        class:String(el.className),
                        width:Math.round(r.width),
                        right:Math.round(r.right),
                        display:s.display,
                        gap:s.gap,
                        grid:s.gridTemplateColumns,
                        minWidth:s.minWidth,
                        justifyContent:s.justifyContent,
                        flex:s.flex
                    });

                    el = el.parentElement;
                }

                return result;
            });

            report.structure = structure;

            console.log(
                JSON.stringify(structure,null,2)
            );

            console.log('\n=== SMART CHART EXPERIMENTS ===');

            for (const candidate of candidates) {
                const results = [];

                for (const width of [430,390,360]) {
                    const result = await measure(
                        width,844,candidate.css
                    );

                    results.push(result);

                    console.log(
                        `[${result.pass?'PASS':'FAIL'}] ` +
                        `${candidate.name} ${width}px ` +
                        JSON.stringify(result)
                    );
                }

                const passed = results.every(x => x.pass);

                report.experiments.push({
                    name:candidate.name,
                    passed,
                    results
                });

                if (passed && !errors.length) {
                    report.selected = candidate.name;

                    fs.writeFileSync(
                        `docs/testing/FE16.7.2-${stamp}.css`,
                        candidate.css
                    );

                    console.log(
                        '\n[SELECTED] ' + candidate.name
                    );

                    break;
                }
            }

            if (!report.selected) {
                console.log(
                    '\n[PARTIAL] No verified CSS candidate'
                );

                process.exitCode = 1;
            }
        }

        if (phase === 'verify') {
            console.log('\n=== FINAL RESPONSIVE VERIFICATION ===');

            for (const [width,height] of sizes) {
                const result = await measure(
                    width,height,null
                );

                report.results.push(result);

                console.log(
                    `[${result.pass?'PASS':'FAIL'}] ` +
                    `${width}x${height} ` +
                    JSON.stringify(result)
                );

                await page.screenshot({
                    path:
                        `docs/testing/screenshots/${stamp}` +
                        `/dashboard-${width}.png`
                });
            }

            const passed = report.results.filter(
                x => x.pass
            ).length;

            console.log('\nPASS:',passed);
            console.log('FAIL:',sizes.length-passed);
            console.log('ERRORS:',errors.length);

            if (passed !== sizes.length || errors.length) {
                process.exitCode = 1;
            }
        }

    } finally {
        await browser.close();

        fs.writeFileSync(
            `docs/testing/FE16.7.2-${stamp}-${phase}.json`,
            JSON.stringify(report,null,2)
        );
    }

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});