const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8000';
const stamp = process.argv[2] || 'latest';
const output = path.resolve(
    'docs/testing/screenshots', stamp
);

fs.mkdirSync(output, { recursive: true });

const results = [];
const errors = [];
const links = new Set();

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

function record(name, pass, detail = '') {
    results.push({
        name,
        status: pass ? 'PASS' : 'FAIL',
        detail
    });

    console.log(
        `[${pass ? 'PASS' : 'FAIL'}] ${name} ${detail}`
    );
}

async function check(name, callback) {
    try {
        const result = await callback();
        record(name, result === true, '');
    } catch (error) {
        record(name, false, error.message);
    }
}

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const context = await browser.newContext({
        viewport: {
            width: 1440,
            height: 900
        }
    });

    const page = await context.newPage();

    page.setDefaultTimeout(7000);

    page.on('pageerror', error => {
        errors.push({
            url: page.url(),
            type: 'JavaScript',
            message: error.message
        });
    });

    page.on('response', response => {
        if (
            response.status() >= 400 &&
            response.url().startsWith(BASE + '/')
        ) {
            errors.push({
                url: response.url(),
                type: 'HTTP',
                message: String(response.status())
            });
        }
    });

    try {
        console.log('\n=== 1. ALL ADMIN PAGES ===');

        for (const route of routes) {
            await check(route, async () => {
                const response = await page.goto(
                    BASE + route,
                    { waitUntil: 'domcontentloaded' }
                );

                await page.waitForTimeout(350);

                const valid =
                    response &&
                    response.status() === 200;

                if (!valid) return false;

                const name = route.replace(
                    /[^a-z0-9]+/gi, '-'
                ).replace(/^-/, '');

                await page.screenshot({
                    path: path.join(output, name + '.png')
                });

                if (route.startsWith('/admin/')) {
                    const found = await page.locator(
                        'aside a[href], .sidebar a[href]'
                    ).evaluateAll(elements =>
                        elements.map(el => el.href)
                    );

                    found.forEach(link => {
                        if (
                            link.startsWith(BASE + '/admin/')
                        ) {
                            links.add(link);
                        }
                    });
                }

                return true;
            });
        }

        console.log('\n=== 2. SIDEBAR ROUTES ===');

        for (const link of links) {
            await check(link.replace(BASE, ''), async () => {
                const response = await page.goto(link, {
                    waitUntil: 'domcontentloaded'
                });

                return response &&
                    response.status() === 200;
            });
        }

        console.log('\n=== 3. GLOBAL SIDEBAR ===');

        await page.goto(BASE + '/admin/dashboard');
        await page.waitForTimeout(500);

        await check('Sidebar visible', async () => {
            return await page.locator(
                'aside, .sidebar, #sidebar'
            ).first().isVisible();
        });

        await check('Logout in sidebar', async () => {
            return await page.locator(
                '.ppws-sidebar-logout'
            ).first().isVisible();
        });

        await check('Logout outside sidebar removed', async () => {
            return await page.evaluate(() => {
                const sidebar = document.querySelector(
                    'aside, .sidebar, #sidebar'
                );

                return !!sidebar &&
                    ![...document.querySelectorAll('button,a')]
                        .some(el =>
                            !sidebar.contains(el) &&
                            /^(keluar|logout)$/i.test(
                                el.textContent.trim()
                            ) &&
                            el.getClientRects().length > 0
                        );
            });
        });

        console.log('\n=== 4. CHEVRON INTERACTION ===');

        const dropdown = page.locator(
            'aside details > summary, .sidebar details > summary'
        ).filter({
            hasText: 'Data Santri'
        }).first();

        await check('Data Santri dropdown exists', async () => {
            return await dropdown.count() === 1;
        });

        if (await dropdown.count()) {
            const getState = () => dropdown.evaluate(el => ({
                open: el.parentElement.open,
                transform: getComputedStyle(
                    el.querySelector('.ppws-chevron') || el
                ).transform
            }));

            await check('Chevron rotates on toggle', async () => {
                const before = await getState();

                await dropdown.click();
                await page.waitForTimeout(300);

                const after = await getState();

                return before.open !== after.open &&
                    before.transform !== after.transform;
            });

            await check('Chevron restores on second toggle', async () => {
                const before = await getState();

                await dropdown.click();
                await page.waitForTimeout(300);

                const after = await getState();

                return before.open !== after.open &&
                    before.transform !== after.transform;
            });
        }

        console.log('\n=== 5. LIVE MONITORING MODES ===');

        await page.goto(BASE + '/admin/live-monitoring');
        await page.waitForTimeout(500);

        const modes = await page.locator(
            'aside a[href], .sidebar a[href]'
        ).evaluateAll(elements => {
            const names = [
                'Monitoring Putra',
                'Monitoring Putri',
                'Split-screen Putra & Putri',
                'Mode Proyektor / TV'
            ];

            return elements.map(el => ({
                label: el.textContent.trim()
                    .replace(/[•·]+$/, '').trim(),
                href: el.href
            })).filter(item =>
                names.includes(item.label)
            );
        });

        const expectedModes = [
            'Monitoring Putra',
            'Monitoring Putri',
            'Split-screen Putra & Putri',
            'Mode Proyektor / TV'
        ];

        for (const label of expectedModes) {
            record(
                'Menu ' + label,
                modes.some(mode => mode.label === label)
            );
        }

        for (const mode of modes) {
            console.log('\n--- ' + mode.label + ' ---');

            await page.goto(BASE + '/admin/dashboard');
            await page.goto(mode.href);
            await page.waitForTimeout(700);

            const expanded = page.locator(
                '.ppws-monitor-expanded, ' +
                '.ppws-unified-monitor.ppws-large'
            ).first();

            await check(
                mode.label + ' auto expand',
                async () => await expanded.isVisible()
            );

            const file = mode.label.replace(
                /[^a-z0-9]+/gi, '-'
            );

            await page.screenshot({
                path: path.join(
                    output, file + '-expanded.png'
                )
            });

            const toggle = page.locator(
                '.ppws-monitor-toggle, .ppws-unified-button'
            ).filter({
                hasText: 'Perkecil'
            }).filter({
                visible: true
            }).first();

            await check(
                mode.label + ' minimize',
                async () => {
                    await toggle.click();
                    await page.waitForTimeout(350);

                    return await expanded.count() === 0 &&
                        await page.locator(
                            'aside, .sidebar, #sidebar'
                        ).first().isVisible();
                }
            );

            await page.screenshot({
                path: path.join(
                    output, file + '-minimized.png'
                )
            });

            await check(
                mode.label + ' maximize',
                async () => {
                    await page.locator(
                        '.ppws-monitor-toggle, .ppws-unified-button'
                    ).filter({
                        hasText: 'Perbesar'
                    }).filter({
                        visible: true
                    }).first().click();

                    await page.waitForTimeout(350);

                    return await expanded.isVisible();
                }
            );

            await check(
                mode.label + ' Escape',
                async () => {
                    await page.keyboard.press('Escape');
                    await page.waitForTimeout(300);

                    return await expanded.count() === 0;
                }
            );
        }

        console.log('\n=== 6. RESPONSIVE LAYOUT ===');

        const sizes = [
            { width: 1920, height: 1080 },
            { width: 1440, height: 900 },
            { width: 1366, height: 768 },
            { width: 768, height: 1024 },
            { width: 390, height: 844 }
        ];

        for (const size of sizes) {
            await page.setViewportSize(size);

            for (const route of [
                '/admin/dashboard',
                '/admin/data-santri',
                '/admin/live-monitoring'
            ]) {
                await check(
                    `${route} ${size.width}x${size.height}`,
                    async () => {
                        await page.goto(BASE + route);
                        await page.waitForTimeout(300);

                        const overflow = await page.evaluate(
                            () => document.documentElement.scrollWidth >
                                innerWidth + 2
                        );

                        await page.screenshot({
                            path: path.join(
                                output,
                                route.split('/').pop() +
                                `-${size.width}.png`
                            )
                        });

                        return !overflow;
                    }
                );
            }
        }

        console.log('\n=== 7. JAVASCRIPT & HTTP ERRORS ===');

        record(
            'No captured browser errors',
            errors.length === 0,
            `${errors.length} errors`
        );

    } finally {
        await browser.close();

        const passed = results.filter(
            item => item.status === 'PASS'
        ).length;

        const failed = results.length - passed;

        const report = {
            date: new Date().toISOString(),
            total: results.length,
            passed,
            failed,
            errors,
            results
        };

        fs.writeFileSync(
            `docs/testing/FE16.3-${stamp}.json`,
            JSON.stringify(report, null, 2)
        );

        console.log('\n================================');
        console.log(' PPWS FE16.3 BROWSER RESULT');
        console.log(' TOTAL : ' + results.length);
        console.log(' PASS  : ' + passed);
        console.log(' FAIL  : ' + failed);
        console.log(' ERRORS: ' + errors.length);
        console.log(
            ' STATUS: ' + (failed ? 'PARTIAL' : 'PASS')
        );
        console.log(' SCREENSHOTS: ' + output);
        console.log('================================');

        if (failed) process.exitCode = 1;
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});