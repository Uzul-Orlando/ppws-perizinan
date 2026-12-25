const { chromium } = require('playwright');
const fs = require('fs');
const assert = require('node:assert/strict');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

const results = [];
const errors = [];
const controls = {};

async function check(name,fn){

    try{

        const detail = await fn();

        results.push({
            name,
            status:'PASS',
            detail
        });

        console.log(
            '[PASS]',name,
            JSON.stringify(detail ?? {})
        );

    }catch(e){

        results.push({
            name,
            status:'FAIL',
            error:e.message
        });

        console.log('[FAIL]',name,e.message);
    }
}

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const context = await browser.newContext();

    const page = await context.newPage();

    page.on(
        'pageerror',
        e=>errors.push(e.message)
    );

    try{

        for(const module of [
            'dashboard',
            'live-monitoring'
        ]){

            await page.setViewportSize({
                width:1440,
                height:900
            });

            await check(module+' rendered',async()=>{

                const response = await page.goto(
                    base+'/pengasuh/'+module,
                    {waitUntil:'load'}
                );

                assert.equal(response.status(),200);

                const text = await page.locator(
                    'body'
                ).innerText();

                assert.ok(text.trim().length>50);

                return {
                    characters:text.length
                };
            });

            await check(module+' controls',async()=>{

                const items = await page.evaluate(()=>{

                    return [...document.querySelectorAll(
                        'button,a,input,select'
                    )].map(el=>({

                        tag:el.tagName,
                        text:(el.innerText||
                              el.getAttribute('aria-label')||
                              '').trim(),

                        href:el.getAttribute('href'),
                        onclick:el.getAttribute('onclick'),

                        visible:!!(
                            el.offsetWidth||
                            el.offsetHeight
                        )
                    }));
                });

                controls[module] = items;

                assert.ok(items.length>0);

                return {
                    total:items.length,
                    visible:items.filter(
                        x=>x.visible
                    ).length
                };
            });

            for(const [width,height] of [
                [1920,1080],
                [1440,900],
                [1366,768],
                [768,1024],
                [430,932],
                [390,844],
                [360,800]
            ]){

                await check(
                    `${module} ${width}x${height}`,
                    async()=>{

                        await page.setViewportSize({
                            width,height
                        });

                        await page.waitForTimeout(200);

                        const dimensions =
                            await page.evaluate(()=>({

                                viewport:innerWidth,

                                document:
                                    document.documentElement
                                        .scrollWidth
                            }));

                        await page.screenshot({

                            path:
                                `docs/testing/screenshots/${stamp}/pengasuh-${module}-${width}.png`,

                            fullPage:true
                        });

                        assert.ok(
                            dimensions.document<=width,
                            `Overflow: ${dimensions.document-width}px`
                        );

                        return dimensions;
                    }
                );
            }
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

    const report = {
        total:results.length,
        passed,
        failed,
        errors,
        controls,
        results
    };

    fs.writeFileSync(
        `docs/testing/FE18-${stamp}.json`,
        JSON.stringify(report,null,2)
    );

    console.log('\n================================');
    console.log(' PPWS FE18 PENGASUH RESULT');
    console.log(' TOTAL :',results.length);
    console.log(' PASS  :',passed);
    console.log(' FAIL  :',failed);
    console.log(' ERRORS:',errors.length);
    console.log('================================');

    if(failed||errors.length){
        process.exitCode=1;
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});