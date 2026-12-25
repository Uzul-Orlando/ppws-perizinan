const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';
const results = [];
const errors = [];
const inventory = [];

async function check(name,fn){
    try{
        const detail = await fn();
        results.push({name,status:'PASS',detail});
        console.log('[PASS]',name,JSON.stringify(detail||{}));
    }catch(e){
        results.push({name,status:'FAIL',error:e.message});
        console.log('[FAIL]',name,e.message);
    }
}

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage();

    page.on('pageerror',e=>errors.push(e.message));

    try{

        await page.goto(
            base+'/pengasuh/live-monitoring'
        );

        for(const width of [
            1366,1024,900,820,800,795,
            768,767,760,700,600,430,390,360
        ]){

            await check('Responsive '+width,async()=>{

                await page.setViewportSize({
                    width,height:1024
                });

                await page.waitForTimeout(250);

                const result = await page.evaluate(()=>({
                    viewport:innerWidth,
                    document:document.documentElement.scrollWidth
                }));

                assert.ok(
                    result.document<=width,
                    'Overflow: '+(result.document-width)+'px'
                );

                return result;
            });
        }

        await page.setViewportSize({
            width:1440,height:900
        });

        const modes = [
            'Monitoring Keseluruhan',
            'Monitoring Putra',
            'Monitoring Putri',
            'Split-screen Putra & Putri',
            'Monitoring Daerah & Kamar',
            'Monitoring Pos Pelayanan',
            'Aktivitas Real-time',
            'Mode Proyektor / TV'
        ];

        for(let i=0;i<modes.length;i++){

            await check(modes[i],async()=>{

                await page.goto(
                    base+'/pengasuh/live-monitoring'
                );

                const menu = page.locator(
                    `button.sub[onclick="go(${i})"]`
                );

                assert.equal(await menu.count(),1);

                await menu.evaluate(el=>{
                    const parent = el.closest('details');
                    if(parent) parent.open=true;
                });

                await menu.click();
                await page.waitForTimeout(350);

                assert.ok(await menu.evaluate(el=>
                    el.classList.contains('selected')
                ));

                const detail = await page.evaluate(()=>({

                    headings:[
                        ...document.querySelectorAll(
                            'main h1,main h2,main h3'
                        )
                    ].filter(el=>el.offsetWidth>0)
                     .map(el=>el.innerText),

                    controls:[
                        ...document.querySelectorAll(
                            'button,a,select,input'
                        )
                    ].filter(el=>el.offsetWidth>0)
                     .map(el=>({
                        text:el.innerText||'',
                        className:el.getAttribute('class'),
                        onclick:el.getAttribute('onclick'),
                        id:el.id
                     }))
                }));

                inventory.push({
                    mode:modes[i],
                    ...detail
                });

                await page.screenshot({
                    path:`docs/testing/screenshots/${stamp}/mode-${i}.png`,
                    fullPage:true
                });

                return {
                    selected:true,
                    headings:detail.headings
                };
            });
        }

        await check('JavaScript runtime',async()=>{
            assert.equal(errors.length,0);
            return {errors};
        });

    }finally{
        await browser.close();
    }

    const passed = results.filter(
        r=>r.status==='PASS'
    ).length;

    const failed = results.length-passed;

    fs.writeFileSync(
        `docs/testing/FE18.4.1-${stamp}.json`,
        JSON.stringify({
            total:results.length,
            passed,failed,errors,
            results,inventory
        },null,2)
    );

    console.log('\nTOTAL:',results.length);
    console.log('PASS:',passed);
    console.log('FAIL:',failed);
    console.log('ERRORS:',errors.length);

    if(failed||errors.length){
        process.exitCode=1;
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});