const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

(async () => {

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage({
        viewport:{width:430,height:932}
    });

    try {

        await page.goto(base + '/login');

        await page.evaluate(() => {

            const permissions = {};

            for (const module of [
                'Daftar Ulang',
                'DOPP & Cicilan',
                'Shift & Setoran',
                'Laporan'
            ]) {
                permissions[module + '|Lihat'] = true;
            }

            permissions['Daftar Ulang|Tambah'] = true;

            localStorage.setItem(
                'ppws-settings-v1',
                JSON.stringify({
                    users:[{
                        nama:'Pengurus Pengujian',
                        akun:'ahmad',
                        role:'Bendahara',
                        status:'Aktif'
                    }],
                    permissions:{ahmad:permissions},
                    scope:{
                        ahmad:{
                            gender:'Semua',
                            daerah:'Semua',
                            asrama:'Semua',
                            kamar:'Semua',
                            pos:'Semua',
                            shift:'Semua'
                        }
                    }
                })
            );
        });

        await page.goto(
            base + '/pengurus/dashboard?demo_account=ahmad',
            {waitUntil:'load'}
        );

        await page.waitForTimeout(400);

        const offenders = await page.evaluate(() => {

            return [...document.body.querySelectorAll('*')]
                .filter(el => {
                    const r = el.getBoundingClientRect();
                    const s = getComputedStyle(el);

                    return r.width > 0 &&
                        r.height > 0 &&
                        r.right > innerWidth + 1 &&
                        s.visibility !== 'hidden' &&
                        s.display !== 'none';
                })
                .map(el => {

                    const r = el.getBoundingClientRect();
                    const s = getComputedStyle(el);

                    return {
                        tag:el.tagName,
                        id:el.id,
                        classes:typeof el.className === 'string'
                            ? el.className : '',
                        right:Math.round(r.right),
                        width:Math.round(r.width),
                        display:s.display,
                        minWidth:s.minWidth,
                        whiteSpace:s.whiteSpace,
                        parentClass:el.parentElement?.className
                    };
                });
        });

        console.log(
            JSON.stringify(offenders,null,2)
        );

        const candidates = [];

        for (const el of offenders) {

            const cls = el.classes
                .split(/\s+/)
                .filter(x => /^[a-zA-Z_][\w-]*$/.test(x));

            const selector = el.id &&
                /^[a-zA-Z_][\w-]*$/.test(el.id)
                ? '#' + el.id
                : cls.length
                    ? '.' + cls.join('.')
                    : null;

            if (selector) {

                candidates.push(
                    `${selector}{min-width:0!important;` +
                    `max-width:100%!important;` +
                    `box-sizing:border-box!important;` +
                    `flex-shrink:1!important;}`
                );

                candidates.push(
                    `${selector}{min-width:0!important;` +
                    `max-width:100%!important;` +
                    `white-space:normal!important;` +
                    `overflow-wrap:anywhere!important;` +
                    `box-sizing:border-box!important;}`
                );
            }

            if (typeof el.parentClass === 'string') {

                const parent = el.parentClass
                    .split(/\s+/)
                    .filter(x => /^[a-zA-Z_][\w-]*$/.test(x));

                if (parent.length) {

                    candidates.push(
                        `.${parent.join('.')}{` +
                        `min-width:0!important;` +
                        `max-width:100%!important;` +
                        `flex-wrap:wrap!important;}`
                    );
                }
            }
        }

        let selected = null;

        const baseline = await page.evaluate(
            () => document.documentElement.scrollWidth
        );

        console.log('BASELINE:',baseline);

        for (const candidate of [...new Set(candidates)]) {

            const css =
                `@media(max-width:600px){${candidate}}`;

            const style = await page.addStyleTag({
                content:css
            });

            let valid = true;

            for (const width of [430,390,360]) {

                await page.setViewportSize({
                    width,height:932
                });

                const actual = await page.evaluate(
                    () => document.documentElement.scrollWidth
                );

                if (actual > width + 2) {
                    valid = false;
                    break;
                }
            }

            await style.evaluate(el => el.remove());

            if (valid) {
                selected = css;
                break;
            }
        }

        const report = {
            baseline,
            offenders,
            candidates:candidates.length,
            selected
        };

        fs.writeFileSync(
            `docs/testing/FE17.4.1-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        if (!selected) {
            console.log('[REVIEW] No targeted fix found.');
            process.exitCode = 1;
            return;
        }

        console.log('[PASS] Targeted CSS:',selected);

    } finally {
        await browser.close();
    }

})().catch(e => {
    console.error(e);
    process.exitCode = 1;
});