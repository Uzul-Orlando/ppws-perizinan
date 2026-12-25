const { chromium } = require('playwright');
const fs = require('fs');

const BASE = 'http://127.0.0.1:8000';
const stamp = process.argv[2];

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage();
    const results = [];
    const errors = [];

    page.on('pageerror', e => errors.push(e.message));

    try {
        for (const [width,height] of [
            [1920,1080],
            [1440,900],
            [1366,768],
            [768,1024],
            [430,932],
            [390,844],
            [360,800]
        ]) {
            await page.setViewportSize({
                width, height
            });

            const response = await page.goto(
                BASE + '/admin/dashboard',
                { waitUntil: 'load' }
            );

            await page.waitForTimeout(500);

            const data = await page.evaluate(() => {
                const wrappers = [
                    ...document.querySelectorAll(
                        '.ppws-responsive-table'
                    )
                ];

                return {
                    viewport: innerWidth,
                    document:
                        document.documentElement.scrollWidth,
                    body: document.body.scrollWidth,
                    wrappers: wrappers.length,
                    initialized: document.body.classList.contains(
                        'ppws-dashboard-mobile'
                    ),
                    scrollable: wrappers.filter(el =>
                        el.scrollWidth > el.clientWidth &&
                        getComputedStyle(el).overflowX === 'auto'
                    ).length
                };
            });

            const pass =
                response?.status() === 200 &&
                data.initialized &&
                data.wrappers > 0 &&
                data.document <= width + 2 &&
                data.body <= width + 2;

            results.push({
                width,height,pass,...data
            });

            console.log(
                `[${pass ? 'PASS' : 'FAIL'}] ` +
                `${width}x${height} ` +
                JSON.stringify(data)
            );

            await page.screenshot({
                path:
                    `docs/testing/screenshots/${stamp}` +
                    `/dashboard-${width}.png`
            });
        }
    } finally {
        await browser.close();
    }

    const passed = results.filter(x => x.pass).length;

    const report = {
        total: results.length,
        passed,
        failed: results.length - passed,
        errors,
        results
    };

    fs.writeFileSync(
        `docs/testing/FE16.7-${stamp}.json`,
        JSON.stringify(report,null,2)
    );

    console.log('\n=== MOBILE FINAL RESULT ===');
    console.log('PASS:', passed);
    console.log('FAIL:', report.failed);
    console.log('ERRORS:', errors.length);

    if (passed !== 7 || errors.length) {
        process.exitCode = 1;
    }

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});