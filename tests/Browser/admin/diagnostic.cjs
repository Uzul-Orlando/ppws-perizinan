const { chromium } = require('playwright');
const fs = require('fs');

const BASE = 'http://127.0.0.1:8000';
const stamp = process.argv[2] || 'latest';

const report = {
    monitoring: [],
    interactions: [],
    mobileOverflow: [],
    errors: []
};

const modes = [
    'Monitoring Putra',
    'Monitoring Putri',
    'Split-screen Putra & Putri',
    'Mode Proyektor / TV'
];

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
        report.errors.push(error.message);
    });

    try {
        console.log('\n=== 1. MONITORING MENU DISCOVERY ===');

        await page.goto(BASE + '/admin/live-monitoring');
        await page.waitForTimeout(600);

        const sidebar = page.locator(
            'aside, .sidebar, #sidebar'
        ).first();

        if (!await sidebar.count()) {
            throw new Error('Sidebar not found');
        }

        report.monitoring = await sidebar.evaluate(el =>
            [...el.querySelectorAll(
                'a,button,summary,[role="button"],[onclick],[data-page]'
            )].map(node => ({
                tag: node.tagName,
                text: node.textContent.trim()
                    .replace(/\s+/g, ' '),
                href: node.getAttribute('href'),
                onclick: node.getAttribute('onclick'),
                class: node.className,
                data: { ...node.dataset }
            })).filter(item =>
                /monitoring|proyektor|split.screen/i.test(
                    item.text
                )
            )
        );

        console.log(
            JSON.stringify(report.monitoring, null, 2)
        );

        console.log('\n=== 2. REAL MENU CLICK TEST ===');

        for (const mode of modes) {
            const result = {
                mode,
                found: false,
                clicked: false,
                expanded: false,
                minimized: false,
                maximized: false,
                escape: false
            };

            try {
                await page.goto(
                    BASE + '/admin/live-monitoring'
                );

                await page.waitForTimeout(500);

                const group = sidebar.locator(
                    'details'
                ).filter({
                    has: page.locator('summary')
                        .filter({
                            hasText: 'Live Monitoring'
                        })
                }).first();

                if (await group.count()) {
                    const open = await group.evaluate(
                        el => el.open
                    );

                    if (!open) {
                        await group.locator(
                            'summary'
                        ).first().click();
                    }
                }

                const menu = sidebar.getByText(
                    mode,
                    { exact: true }
                ).filter({
                    visible: true
                }).first();

                result.found = await menu.count() > 0;

                if (!result.found) {
                    throw new Error(
                        'Visible menu not found'
                    );
                }

                await menu.click();
                result.clicked = true;

                await page.waitForTimeout(900);

                result.url = page.url();

                const expanded = page.locator(
                    '.ppws-monitor-expanded,' +
                    '.ppws-unified-monitor.ppws-large,' +
                    ':fullscreen'
                ).filter({
                    visible: true
                }).first();

                result.expanded =
                    await expanded.count() > 0;

                result.controls = await page.locator(
                    'button'
                ).evaluateAll(elements =>
                    elements.filter(el =>
                        el.getClientRects().length &&
                        /perbesar|perkecil|fullscreen/i.test(
                            el.textContent
                        )
                    ).map(el => ({
                        text: el.textContent.trim(),
                        class: el.className
                    }))
                );

                const toggle = page.getByRole(
                    'button',
                    { name: /perkecil/i }
                ).filter({
                    visible: true
                }).first();

                if (await toggle.count()) {
                    await toggle.click();
                    await page.waitForTimeout(400);

                    result.minimized =
                        await expanded.count() === 0 &&
                        await sidebar.isVisible();

                    const maximize = page.getByRole(
                        'button',
                        { name: /perbesar/i }
                    ).filter({
                        visible: true
                    }).first();

                    if (await maximize.count()) {
                        await maximize.click();
                        await page.waitForTimeout(400);

                        result.maximized =
                            await expanded.count() > 0;

                        await page.keyboard.press('Escape');
                        await page.waitForTimeout(400);

                        result.escape =
                            await expanded.count() === 0;
                    }
                }

            } catch (error) {
                result.error = error.message;
            }

            report.interactions.push(result);

            console.log(
                JSON.stringify(result, null, 2)
            );
        }

        console.log('\n=== 3. MOBILE OVERFLOW ANALYSIS ===');

        await page.setViewportSize({
            width: 390,
            height: 844
        });

        await page.goto(BASE + '/admin/dashboard');
        await page.waitForTimeout(600);

        report.mobileOverflow = await page.evaluate(() =>
            [...document.querySelectorAll('body *')]
                .filter(el => {
                    const r = el.getBoundingClientRect();

                    return r.width > 0 &&
                        r.height > 0 &&
                        r.right > innerWidth + 2;
                })
                .map(el => {
                    const r = el.getBoundingClientRect();
                    const css = getComputedStyle(el);

                    return {
                        tag: el.tagName,
                        id: el.id,
                        class: String(el.className),
                        width: Math.round(r.width),
                        right: Math.round(r.right),
                        minWidth: css.minWidth,
                        display: css.display,
                        position: css.position,
                        overflowX: css.overflowX
                    };
                })
                .sort((a,b) => b.right - a.right)
                .slice(0,25)
        );

        console.log(
            JSON.stringify(report.mobileOverflow, null, 2)
        );

        console.log('\n=== 4. MOBILE DOCUMENT WIDTH ===');

        report.mobileSize = await page.evaluate(() => ({
            viewport: innerWidth,
            document: document.documentElement.scrollWidth,
            body: document.body.scrollWidth
        }));

        console.log(report.mobileSize);

    } finally {
        await browser.close();

        fs.writeFileSync(
            `docs/testing/FE16.4-${stamp}.json`,
            JSON.stringify(report, null, 2)
        );

        console.log('\n=== DIAGNOSTIC COMPLETE ===');
        console.log('Monitoring modes:', report.interactions.length);
        console.log('Overflow elements:', report.mobileOverflow.length);
        console.log('JavaScript errors:', report.errors.length);
        console.log('Application source: UNCHANGED');
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});