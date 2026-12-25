const { chromium } = require('playwright');
const fs = require('fs');
const assert = require('node:assert/strict');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

const widths = [
    1920,1440,1366,1024,1000,980,
    960,940,920,900,880,860,840,
    820,800,795,780,768,767,760,
    700,600,430,390,360
];

const headerFix = `
@media(min-width:761px) and (max-width:1024px){

    main > header{
        box-sizing:border-box;
        min-width:0!important;
        max-width:100%;
        height:auto!important;
        flex-wrap:wrap;
        gap:8px;
        padding:10px 16px!important;
    }

    main > header > *{
        min-width:0;
        max-width:100%;
    }

    main > header .headright{
        box-sizing:border-box;
        min-width:0!important;
        max-width:100%!important;
        flex:1 1 300px;
        flex-wrap:wrap;
        justify-content:flex-end;
        gap:8px!important;
    }

    main > header .headright .search{
        box-sizing:border-box;
        width:140px!important;
        min-width:0!important;
        max-width:100%;
        flex:1 1 100px;
    }

    main > header .headright .btn{
        flex:0 0 auto;
        white-space:nowrap;
    }
}
`;

const candidates = [

    {
        name:'Header recovery',
        css:headerFix
    },

    {
        name:'Header and main containment',
        css:headerFix+`
        @media(min-width:761px) and (max-width:1024px){

            main{
                min-width:0!important;
                box-sizing:border-box;
                max-width:calc(100% - 260px);
            }

            main > *{
                min-width:0;
                max-width:100%;
                box-sizing:border-box;
            }
        }`
    },

    {
        name:'Flexible content and grid',
        css:headerFix+`
        @media(min-width:761px) and (max-width:1024px){

            main,
            main section,
            main article,
            main .card,
            main .panel,
            main .grid,
            main .tablewrap{
                min-width:0!important;
                box-sizing:border-box;
            }

            main .grid > *,
            main .card > *,
            main .panel > *{
                min-width:0;
                max-width:100%;
            }

            main .card,
            main .panel{
                overflow-wrap:anywhere;
            }

            main .tablewrap{
                max-width:100%;
                overflow-x:auto;
            }
        }`
    },

    {
        name:'Compact tablet header and content',
        css:headerFix+`
        @media(min-width:761px) and (max-width:1024px){

            main > header .headright{
                flex:1 1 100%;
                justify-content:flex-start;
            }

            main > header .headright .search{
                flex:1 1 100px;
                width:100px!important;
            }

            main > header .headright > *{
                min-width:0;
                max-width:100%;
            }

            main .grid > *,
            main .card,
            main .panel{
                min-width:0!important;
                overflow-wrap:anywhere;
            }
        }`
    }
];

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const page = await browser.newPage({
        viewport:{width:900,height:1024}
    });

    const errors = [];
    const attempts = [];

    page.on('pageerror',e=>errors.push(e.message));

    let winner = null;
    let diagnostics = [];

    try{

        await page.goto(
            base+'/pengasuh/live-monitoring'
        );

        console.log('\n=== OVERFLOW DIAGNOSTIC 900PX ===');

        diagnostics = await page.evaluate(()=>{

            return [...document.querySelectorAll('body *')]
                .filter(el=>{

                    const r = el.getBoundingClientRect();

                    if(!r.width||!r.height) return false;

                    if(el.closest('.tablewrap')) return false;

                    return r.right>innerWidth+1 ||
                           el.scrollWidth>el.clientWidth+2;

                }).map(el=>{

                    const r = el.getBoundingClientRect();
                    const c = getComputedStyle(el);

                    return {
                        tag:el.tagName,
                        id:el.id,
                        className:el.getAttribute('class'),
                        right:Math.round(r.right),
                        width:Math.round(r.width),
                        scrollWidth:el.scrollWidth,
                        clientWidth:el.clientWidth,
                        display:c.display,
                        minWidth:c.minWidth,
                        grid:c.gridTemplateColumns,
                        text:(el.innerText||'').slice(0,80)
                    };

                }).slice(0,30);
        });

        console.log(JSON.stringify(diagnostics,null,2));

        for(const candidate of candidates){

            console.log('\n[CANDIDATE]',candidate.name);

            await page.goto(
                base+'/pengasuh/live-monitoring'
            );

            await page.addStyleTag({
                content:candidate.css
            });

            const results = [];

            for(const width of widths){

                await page.setViewportSize({
                    width,height:1024
                });

                await page.waitForTimeout(100);

                const result = await page.evaluate(()=>({

                    viewport:innerWidth,

                    document:
                        document.documentElement.scrollWidth,

                    tableVisible:
                        !!document.querySelector('.tablewrap')
                            ?.getBoundingClientRect().width,

                    logoutVisible:
                        [...document.querySelectorAll('button')]
                            .some(el=>
                                el.innerText.trim()==='Keluar' &&
                                el.getBoundingClientRect().width>0 &&
                                el.getBoundingClientRect().right<=innerWidth+1
                            )
                }));

                const pass =
                    result.document<=width &&
                    result.tableVisible;

                results.push({
                    width,
                    pass,
                    ...result
                });

                console.log(
                    pass?'[PASS]':'[FAIL]',
                    width,
                    'Document:',result.document
                );
            }

            attempts.push({
                name:candidate.name,
                results
            });

            if(
                results.every(r=>r.pass) &&
                errors.length===0
            ){

                winner=candidate;

                console.log(
                    '\n[WINNER]',
                    candidate.name
                );

                break;
            }
        }

        fs.writeFileSync(
            `docs/testing/FE18.4.2-${stamp}.json`,
            JSON.stringify({
                winner:winner?.name||null,
                diagnostics,
                attempts,
                errors
            },null,2)
        );

        assert.ok(
            winner,
            'No candidate passed all responsive checks'
        );

        fs.writeFileSync(
            `docs/testing/FE18.4.2-${stamp}-winner.css`,
            winner.css
        );

        console.log('\nSMART RECOVERY: PASS');

    }finally{
        await browser.close();
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});