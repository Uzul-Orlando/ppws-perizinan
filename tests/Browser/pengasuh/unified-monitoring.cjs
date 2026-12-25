const {chromium} = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';
const url = base + '/pengasuh/live-monitoring';

const results = [];
const errors = [];

function record(name, pass, detail='') {
    results.push({name,pass,detail});
    console.log(
        pass?'[PASS]':'[FAIL]',
        name,
        detail
    );
}

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage({
        viewport:{width:1440,height:900}
    });

    page.on('pageerror',e=>errors.push(e.message));

    const modes = [
        [1,'Putra',1],
        [2,'Putri',1],
        [3,'Split-screen',2],
        [7,'Proyektor TV',2]
    ];

    try {

        for(const [index,name,count] of modes) {

            console.log('\n--- '+name+' ---');

            await page.goto(url);

            const menu = page.locator(
                `button[data-live="${index}"]`
            );

            record(
                name+' menu',
                await menu.isVisible()
            );

            await menu.click();

            await page.waitForTimeout(250);

            const panel = page.locator(
                '#screen.ppws-pg-expanded'
            );

            record(
                name+' auto expand',
                await panel.isVisible()
            );

            record(
                name+' correct card count',
                await panel.locator('.tvcard').count()===count
            );

            record(
                name+' identity',
                await panel.locator('.tvname').count()===count
            );

            record(
                name+' eight statistics',
                await panel.locator('.tvstat').count()===count*8
            );

            record(
                name+' portrait',
                await panel.locator('.portrait').count()===count
            );

            if(index===1 || index===2) {

                const text = await panel.innerText();

                record(
                    name+' gender separation',
                    text.includes(
                        'SANTRI '+name.toUpperCase()
                    ) &&
                    !text.includes(
                        index===1?'SANTRI PUTRI':'SANTRI PUTRA'
                    )
                );
            }

            const rect = await panel.boundingBox();

            record(
                name+' fullscreen dimensions',
                !!rect &&
                Math.abs(rect.width-1440)<=3 &&
                Math.abs(rect.height-900)<=3
            );

            await page.screenshot({
                path:`docs/testing/screenshots/${stamp}/pengasuh-${index}-expanded.png`
            });

            const toggle = page.locator('.ppws-pg-toggle');

            await toggle.click();

            record(
                name+' minimize',
                await page.locator(
                    '.ppws-pg-expanded'
                ).count()===0
            );

            record(
                name+' sidebar restored',
                await page.locator('#sidebar').isVisible()
            );

            await toggle.click();

            record(
                name+' maximize',
                await panel.isVisible()
            );

            await page.keyboard.press('Escape');

            record(
                name+' Escape',
                await page.locator(
                    '.ppws-pg-expanded'
                ).count()===0
            );

            record(
                name+' document unlocked',
                await page.locator(
                    'html.ppws-pg-lock,body.ppws-pg-lock'
                ).count()===0
            );

            await page.locator(
                'button[data-live="0"]'
            ).click();

            record(
                name+' navigation cleanup',
                await page.locator(
                    '.ppws-pg-toggle,.ppws-pg-expanded'
                ).count()===0
            );
        }

        console.log('\n=== SIDEBAR ===');

        await page.goto(url);

        record(
            'Logout in sidebar',
            await page.locator(
                '#sidebar .ppws-pg-logout'
            ).count()===1
        );

        record(
            'Logout not duplicated',
            await page.locator(
                'header button'
            ).filter({hasText:/^Keluar$/}).count()===0
        );

        const details = page.locator('#sidebar details');
        const summary = details.locator('summary');

        await summary.click();

        record(
            'Dropdown closed',
            await details.getAttribute('open')===null
        );

        await summary.click();

        record(
            'Dropdown opened',
            await details.getAttribute('open')!==null
        );

        record(
            'Chevron available',
            await summary.locator(
                '.ppws-pg-chevron'
            ).count()===1
        );

        console.log('\n=== RESPONSIVE ===');

        for(const width of [
            1920,1440,1366,1024,900,
            768,430,390,360
        ]) {

            await page.setViewportSize({
                width,height:900
            });

            await page.goto(url);

            const size = await page.evaluate(()=>({
                viewport:innerWidth,
                document:document.documentElement.scrollWidth
            }));

            record(
                'Responsive '+width,
                size.document<=width,
                JSON.stringify(size)
            );
        }

        console.log('\n=== READ ONLY PREVIEW ===');

        await page.goto(url);

        record(
            'No configuration menu',
            await page.locator(
                'button[data-live="8"]'
            ).count()===0
        );

        record(
            'No scan simulation button',
            await page.getByRole('button',{
                name:'Simulasikan scan',
                exact:true
            }).count()===0
        );

        record(
            'JavaScript runtime',
            errors.length===0,
            JSON.stringify(errors)
        );

    } finally {
        await browser.close();
    }

    const passed = results.filter(r=>r.pass).length;
    const failed = results.length-passed;

    fs.writeFileSync(
        `docs/testing/FE18.6-${stamp}.json`,
        JSON.stringify({
            total:results.length,
            passed,
            failed,
            errors,
            results
        },null,2)
    );

    console.log('\n================================');
    console.log('FE18.6 FUNCTIONAL RESULT');
    console.log('TOTAL:',results.length);
    console.log('PASS:',passed);
    console.log('FAIL:',failed);
    console.log('ERRORS:',errors.length);
    console.log('================================');

    if(failed || errors.length) {
        process.exitCode=1;
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});