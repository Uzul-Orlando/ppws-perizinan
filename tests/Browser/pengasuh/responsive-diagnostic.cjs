const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage({
        viewport:{
            width:768,
            height:1024
        }
    });

    const errors = [];
    const results = [];

    page.on('pageerror',e=>{
        errors.push(e.message);
    });

    try{

        await page.goto(
            'http://127.0.0.1:8000/pengasuh/live-monitoring',
            {waitUntil:'load'}
        );

        console.log('\n=== RESPONSIVE BREAKPOINT ANALYSIS ===');

        for(const width of [
            1366,1024,900,820,800,795,
            768,767,760,700,600,430,390,360
        ]){

            await page.setViewportSize({
                width,
                height:1024
            });

            await page.waitForTimeout(200);

            const result = await page.evaluate(()=>{

                const viewport = innerWidth;

                const elements = [
                    ...document.querySelectorAll('body *')
                ];

                const offenders = elements.map(el=>{

                    const rect = el.getBoundingClientRect();
                    const css = getComputedStyle(el);

                    return {
                        tag:el.tagName,
                        id:el.id,
                        className:el.getAttribute('class'),
                        text:(el.innerText||'').slice(0,80),
                        left:Math.round(rect.left),
                        right:Math.round(rect.right),
                        width:Math.round(rect.width),
                        clientWidth:el.clientWidth,
                        scrollWidth:el.scrollWidth,
                        display:css.display,
                        position:css.position,
                        minWidth:css.minWidth,
                        maxWidth:css.maxWidth,
                        whiteSpace:css.whiteSpace,
                        flexShrink:css.flexShrink,
                        gridColumns:css.gridTemplateColumns,
                        overflowX:css.overflowX,
                        visible:rect.width>0&&rect.height>0
                    };

                }).filter(el=>
                    el.visible &&
                    (
                        el.right>viewport+1 ||
                        el.scrollWidth>el.clientWidth+2
                    )
                );

                return {
                    viewport,
                    document:document.documentElement.scrollWidth,
                    body:document.body.scrollWidth,
                    offenders:offenders.slice(0,40)
                };
            });

            results.push(result);

            const overflow = result.document-width;

            console.log(
                overflow>0?'[OVERFLOW]':'[PASS]',
                width,
                'Document:',result.document,
                'Overflow:',overflow
            );

            if(width===768){

                console.log('\n=== TABLET OVERFLOW ELEMENTS ===');

                console.log(
                    JSON.stringify(
                        result.offenders,
                        null,
                        2
                    )
                );

                await page.screenshot({
                    path:`docs/testing/screenshots/${stamp}/tablet-768.png`,
                    fullPage:true
                });
            }
        }

        await page.setViewportSize({
            width:1440,
            height:900
        });

        const controls = await page.evaluate(()=>{

            return [
                ...document.querySelectorAll(
                    'button,a,select,input,summary'
                )
            ].map(el=>({

                tag:el.tagName,
                text:(el.innerText||
                      el.getAttribute('aria-label')||
                      '').trim(),

                id:el.id,
                className:el.getAttribute('class'),
                onclick:el.getAttribute('onclick'),
                href:el.getAttribute('href'),
                visible:!!(
                    el.offsetWidth||
                    el.offsetHeight
                )
            }));
        });

        console.log('\n=== MONITORING CONTROL INVENTORY ===');

        console.log(
            JSON.stringify(controls,null,2)
        );

        const report = {
            results,
            controls,
            errors
        };

        fs.writeFileSync(
            `docs/testing/FE18.4-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        console.log('\nJavaScript errors:',errors.length);

    }finally{
        await browser.close();
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});