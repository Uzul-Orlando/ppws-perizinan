const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage();
    const results = [];
    const errors = [];

    page.on('pageerror', e => errors.push(e.message));

    function check(name, pass, data = {}) {
        results.push({name, pass, ...data});

        console.log(
            `[${pass ? 'PASS' : 'FAIL'}] ` +
            name + ' ' + JSON.stringify(data)
        );
    }

    try {
        for (const path of [
            '/login',
            '/admin/dashboard',
            '/admin/live-monitoring',
            '/pengurus/dashboard',
            '/assets/css/pengurus/portal.css',
            '/assets/js/pengurus/portal.js'
        ]) {
            const response = await page.request.get(
                base + path
            );

            check(
                path,
                response.status() === 200,
                {status:response.status()}
            );
        }

        await page.setViewportSize({
            width:1440,
            height:900
        });

        await page.goto(
            base + '/pengurus/dashboard',
            {waitUntil:'load'}
        );

        await page.waitForTimeout(500);

        const structure = await page.evaluate(() => {
            const visible = el => {
                const r = el.getBoundingClientRect();
                const s = getComputedStyle(el);

                return r.width > 0 &&
                    r.height > 0 &&
                    s.visibility !== 'hidden';
            };

            return {
                title:document.title,
                textLength:document.body.innerText.length,
                controls:[
                    ...document.querySelectorAll(
                        'button,a,summary,select'
                    )
                ].filter(visible).map(el => ({
                    tag:el.tagName,
                    text:el.innerText.trim().slice(0,120),
                    href:el.getAttribute('href'),
                    onclick:el.getAttribute('onclick')
                })).slice(0,100)
            };
        });

        check(
            'Pengurus rendered content',
            structure.textLength > 100
        );

        check(
            'Pengurus visible controls',
            structure.controls.length > 0,
            {count:structure.controls.length}
        );

        console.log('\n=== PENGURUS CONTROL INVENTORY ===');

        console.log(
            JSON.stringify(structure.controls,null,2)
        );

        for (const [width,height] of [
            [1920,1080],
            [1440,900],
            [1366,768],
            [768,1024],
            [390,844]
        ]) {
            await page.setViewportSize({
                width,height
            });

            await page.waitForTimeout(300);

            const data = await page.evaluate(() => ({
                viewport:innerWidth,
                document:document.documentElement.scrollWidth
            }));

            check(
                `Pengurus ${width}x${height}`,
                data.document <= width + 2,
                data
            );

            await page.screenshot({
                path:
                    `docs/testing/screenshots/${stamp}` +
                    `/pengurus-${width}.png`
            });
        }

        check(
            'JavaScript runtime errors',
            errors.length === 0,
            {errors}
        );

        const report = {
            total:results.length,
            passed:results.filter(x => x.pass).length,
            failed:results.filter(x => !x.pass).length,
            errors,
            structure,
            results
        };

        fs.writeFileSync(
            `docs/testing/FE17.1-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        console.log('\n=== FE17.1 BROWSER RESULT ===');
        console.log('TOTAL:',report.total);
        console.log('PASS:',report.passed);
        console.log('FAIL:',report.failed);
        console.log('ERRORS:',errors.length);

        const critical = results.filter(
            x => !x.name.startsWith('Pengurus ') ||
                 x.name === 'Pengurus rendered content' ||
                 x.name === 'Pengurus visible controls'
        );

        if (critical.some(x => !x.pass)) {
            process.exitCode = 1;
        }

    } finally {
        await browser.close();
    }

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});