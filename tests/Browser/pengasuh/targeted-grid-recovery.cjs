const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];

const widths = [
    1920,1440,1366,1024,1000,989,
    980,960,940,920,900,880,860,
    850,841,840,820,800,795,780,
    768,767,761,760,700,600,
    430,390,360
];

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage();

    const errors = [];
    const results = [];

    page.on('pageerror',e=>errors.push(e.message));

    try{

        const response = await page.goto(
            'http://127.0.0.1:8000/pengasuh/live-monitoring'
        );

        if(!response || !response.ok()){
            throw new Error('Monitoring HTTP failed');
        }

        for(const width of widths){

            await page.setViewportSize({
                width,
                height:1024
            });

            await page.waitForTimeout(150);

            const result = await page.evaluate(()=>{

                const cards = [
                    ...document.querySelectorAll(
                        '#app .split > .groupcard'
                    )
                ].filter(el=>
                    el.getBoundingClientRect().width>0 &&
                    el.getBoundingClientRect().height>0
                ).map(el=>{

                    const r = el.getBoundingClientRect();

                    return {
                        left:Math.round(r.left),
                        right:Math.round(r.right),
                        width:Math.round(r.width),
                        top:Math.round(r.top),
                        text:el.innerText.slice(0,60)
                    };
                });

                const grid =
                    document.querySelector('#app .split');

                return {

                    viewport:innerWidth,

                    document:
                        document.documentElement.scrollWidth,

                    gridColumns:grid
                        ? getComputedStyle(grid).gridTemplateColumns
                        : null,

                    cards,

                    cardsInside:cards.every(c=>
                        c.left>=-1 &&
                        c.right<=innerWidth+1
                    )
                };
            });

            const tablet =
                width>=761 && width<=1024;

            const stacked =
                result.cards.length===2 &&
                result.cards[1].top>
                    result.cards[0].top;

            const pass =
                result.document<=width &&
                result.cards.length===2 &&
                result.cardsInside &&
                (!tablet || stacked);

            results.push({
                width,
                pass,
                ...result
            });

            console.log(
                pass?'[PASS]':'[FAIL]',
                width,
                'Document:',result.document,
                'Cards:',result.cards.length,
                'Grid:',result.gridColumns
            );

            if(!pass || [1440,900,860,768,390].includes(width)){

                await page.screenshot({
                    path:`docs/testing/screenshots/${stamp}/grid-${width}.png`,
                    fullPage:true
                });
            }
        }

    }finally{
        await browser.close();
    }

    const passed = results.filter(r=>r.pass).length;
    const failed = results.length-passed;

    fs.writeFileSync(
        `docs/testing/FE18.4.3-${stamp}.json`,
        JSON.stringify({
            total:results.length,
            passed,
            failed,
            errors,
            results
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