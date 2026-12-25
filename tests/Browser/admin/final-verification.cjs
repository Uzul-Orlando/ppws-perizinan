const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8000';
const stamp = process.argv[2];
const output = `docs/testing/screenshots/${stamp}`;

const results = [];
const errors = [];

const modes = [
    [1, 'Monitoring Putra'],
    [2, 'Monitoring Putri'],
    [3, 'Split-screen'],
    [7, 'Proyektor TV']
];

function record(name, pass, detail = '') {
    results.push({ name, pass, detail });
    console.log(
        `[${pass ? 'PASS' : 'FAIL'}] ${name} ${detail}`
    );
}

async function check(name, callback) {
    try {
        record(name, !!(await callback()));
    } catch (error) {
        record(name, false, error.message);
    }
}

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage({
        viewport: {
            width: 1440,
            height: 900
        }
    });

    page.setDefaultTimeout(5000);

    page.on('pageerror', error => {
        errors.push({
            url: page.url(),
            message: error.message
        });
    });

    try {
        console.log('\n=== 1. LIVE MONITORING V5 ===');

        for (const [index, name] of modes) {
            console.log('\n--- ' + name + ' ---');

            await page.goto(
                BASE + '/admin/live-monitoring'
            );

            await page.waitForTimeout(500);

            const menu = page.locator(
                `button[data-ppws-index="${index}"]`
            ).first();

            const group = menu.locator(
                'xpath=ancestor::details[1]'
            );

            if (await group.count()) {
                const open = await group.evaluate(
                    el => el.open
                );

                if (!open) {
                    await group.locator('summary')
                        .first().click();
                }
            }

            await check(name + ' menu', async () => {
                return await menu.isVisible();
            });

            await check(name + ' click', async () => {
                await menu.click();
                return true;
            });

            await page.waitForTimeout(900);

            const expanded = page.locator(
                '.ppws-v5-expanded'
            );

            const toggle = page.locator(
                '.ppws-v5-toggle'
            );

            await check(name + ' auto expand', async () => {
                return await expanded.count() === 1 &&
                    await expanded.isVisible();
            });

            await check(name + ' fullscreen size', async () => {
                if (!await expanded.count()) return false;

                return await expanded.evaluate(el => {
                    const r = el.getBoundingClientRect();

                    return Math.abs(r.width - innerWidth) < 3 &&
                        Math.abs(r.height - innerHeight) < 3;
                });
            });

            await page.screenshot({
                path: `${output}/monitor-${index}-expanded.png`
            });

            await check(name + ' minimize', async () => {
                await toggle.filter({
                    hasText: 'Perkecil'
                }).click();

                await page.waitForTimeout(350);

                return await expanded.count() === 0;
            });

            await page.screenshot({
                path: `${output}/monitor-${index}-minimized.png`
            });

            await check(name + ' maximize', async () => {
                await toggle.filter({
                    hasText: 'Perbesar'
                }).click();

                await page.waitForTimeout(350);

                return await expanded.count() === 1 &&
                    await expanded.isVisible();
            });

            await check(name + ' Escape', async () => {
                await page.keyboard.press('Escape');
                await page.waitForTimeout(350);

                return await expanded.count() === 0;
            });

            await check(name + ' document unlocked', async () => {
                return await page.evaluate(() =>
                    !document.body.classList.contains(
                        'ppws-v5-lock'
                    ) &&
                    !document.documentElement.classList.contains(
                        'ppws-v5-lock'
                    )
                );
            });
        }

        console.log('\n=== 2. DASHBOARD RESPONSIVE ===');

        const sizes = [
            [1920,1080],
            [1440,900],
            [1366,768],
            [768,1024],
            [430,932],
            [390,844],
            [360,800]
        ];

        for (const [width,height] of sizes) {
            await page.setViewportSize({width,height});

            await page.goto(BASE + '/admin/dashboard');
            await page.waitForTimeout(500);

            const size = await page.evaluate(() => ({
                viewport: innerWidth,
                document: document.documentElement.scrollWidth
            }));

            record(
                `Dashboard ${width}x${height}`,
                size.document <= size.viewport + 2,
                JSON.stringify(size)
            );

            await page.screenshot({
                path: `${output}/dashboard-${width}.png`
            });
        }

        console.log('\n=== 3. ADMIN REGRESSION ===');

        await page.setViewportSize({
            width: 1440,
            height: 900
        });

        const routes = [
            '/login',
            '/admin/dashboard',
            '/admin/data-santri',
            '/admin/data-santri/import',
            '/admin/data-santri/import-foto',
            '/admin/master-data',
            '/admin/surat-izin',
            '/admin/surat-hilang',
            '/admin/pulang-kembali',
            '/admin/daful',
            '/admin/dopp-cicilan',
            '/admin/shift-setoran',
            '/admin/live-monitoring',
            '/admin/laporan',
            '/admin/google-spreadsheet',
            '/admin/pengaturan-sistem',
            '/admin/smart-scanner',
            '/admin/smart-printer',
            '/admin/smart-struk',
            '/admin/system-health'
        ];

        for (const route of routes) {
            await check(route, async () => {
                const response = await page.goto(
                    BASE + route,
                    {waitUntil: 'domcontentloaded'}
                );

                await page.waitForTimeout(250);

                return response?.status() === 200;
            });
        }

        record(
            'JavaScript errors',
            errors.length === 0,
            String(errors.length)
        );

    } catch (error) {
        record('Test execution', false, error.message);
    } finally {
        await browser.close();

        const passed = results.filter(x => x.pass).length;
        const failed = results.length - passed;

        const report = {
            total: results.length,
            passed,
            failed,
            errors,
            results
        };

        fs.writeFileSync(
            `docs/testing/FE16.6-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        console.log('\n================================');
        console.log(' PPWS FE16.6 FINAL RESULT');
        console.log(' TOTAL : ' + results.length);
        console.log(' PASS  : ' + passed);
        console.log(' FAIL  : ' + failed);
        console.log(' ERRORS: ' + errors.length);
        console.log(
            ' STATUS: ' + (failed ? 'PARTIAL' : 'PASS')
        );
        console.log('================================');

        if (failed) process.exitCode = 1;
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});