const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

(async () => {
    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage({
        viewport:{
            width:1440,
            height:900
        }
    });

    const results = [];
    const errors = [];

    page.on('pageerror', e => {
        errors.push(e.message);
    });

    async function inventory() {
        return await page.evaluate(() => {

            function visible(el) {
                const r = el.getBoundingClientRect();
                const s = getComputedStyle(el);

                return r.width > 0 &&
                    r.height > 0 &&
                    s.visibility !== 'hidden';
            }

            return {
                title:document.title,
                headings:[
                    ...document.querySelectorAll(
                        'h1,h2,h3,h4'
                    )
                ].filter(visible).map(
                    e => e.innerText.trim()
                ),
                controls:[
                    ...document.querySelectorAll(
                        'button,a,input,select,summary'
                    )
                ].filter(visible).map(e => ({
                    tag:e.tagName,
                    text:e.innerText.trim().slice(0,160),
                    id:e.id,
                    name:e.getAttribute('name'),
                    type:e.getAttribute('type'),
                    onclick:e.getAttribute('onclick'),
                    href:e.getAttribute('href'),
                    value:e.value ?? null,
                    checked:e.checked ?? null,
                    options:e.tagName === 'SELECT'
                        ? [...e.options].map(o => ({
                            text:o.text,
                            value:o.value
                        }))
                        : null
                })),
                documentWidth:
                    document.documentElement.scrollWidth,
                viewport:innerWidth
            };
        });
    }

    try {
        const menus = [
            'Dashboard',
            'Data Santri',
            'Surat Izin',
            'Akun Saya',
            'Simulasi Administrator'
        ];

        for (const [index,menu] of menus.entries()) {

            await page.goto(
                base + '/pengurus/dashboard',
                {waitUntil:'load'}
            );

            const button = page.getByRole(
                'button',
                {name:menu,exact:true}
            ).first();

            const exists = await button.count() > 0;

            if (!exists || !(await button.isVisible())) {
                results.push({
                    menu,
                    pass:false,
                    reason:'Menu unavailable'
                });

                console.log('[FAIL]',menu);
                continue;
            }

            await button.click();
            await page.waitForTimeout(350);

            const structure = await inventory();

            results.push({
                menu,
                pass:true,
                structure
            });

            console.log('\n[CLICK PASS]',menu);
            console.log(
                JSON.stringify(structure,null,2)
            );

            await page.screenshot({
                path:
                    `docs/testing/screenshots/${stamp}` +
                    `/pengurus-menu-${index}.png`,
                fullPage:true
            });
        }

        const report = {
            total:results.length,
            passed:results.filter(r => r.pass).length,
            failed:results.filter(r => !r.pass).length,
            errors,
            results
        };

        fs.writeFileSync(
            `docs/testing/FE17.2-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        console.log('\n=== FE17.2 DISCOVERY RESULT ===');
        console.log('TOTAL:',report.total);
        console.log('PASS:',report.passed);
        console.log('FAIL:',report.failed);
        console.log('ERRORS:',errors.length);

        if (report.failed || errors.length) {
            process.exitCode = 1;
        }

    } finally {
        await browser.close();
    }

})().catch(e => {
    console.error(e);
    process.exitCode = 1;
});