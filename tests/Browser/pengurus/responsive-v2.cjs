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

    const errors = [];

    page.on('pageerror',e=>errors.push(e.message));

    try {

        await page.goto(base+'/login');

        await page.evaluate(()=>{

            const permissions = {};

            for(const m of [
                'Daftar Ulang',
                'DOPP & Cicilan',
                'Shift & Setoran',
                'Laporan'
            ]) {
                permissions[m+'|Lihat'] = true;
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
                    scope:{ahmad:{
                        gender:'Semua',
                        daerah:'Semua',
                        asrama:'Semua',
                        kamar:'Semua',
                        pos:'Semua',
                        shift:'Semua'
                    }}
                })
            );
        });

        await page.goto(
            base+'/pengurus/dashboard?demo_account=ahmad',
            {waitUntil:'load'}
        );

        await page.waitForTimeout(400);

        const baseline = await page.evaluate(()=>({
            viewport:innerWidth,
            document:document.documentElement.scrollWidth,
            body:document.body.scrollWidth
        }));

        console.log('BASELINE:',baseline);

        const inventory = await page.evaluate(()=>{

            return [...document.querySelectorAll(
                'html,body,main,header,article,.grid,.card,.hero,.toolbar'
            )].map(el=>{

                const s = getComputedStyle(el);
                const r = el.getBoundingClientRect();

                return {
                    tag:el.tagName,
                    class:el.className,
                    width:Math.round(r.width),
                    client:el.clientWidth,
                    scroll:el.scrollWidth,
                    minWidth:s.minWidth,
                    columns:s.gridTemplateColumns,
                    padding:s.padding
                };
            });
        });

        console.log(
            JSON.stringify(inventory,null,2)
        );

        const candidates = [

            {
                name:'Grid minimum width',
                css:'.grid{grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))}'
            },

            {
                name:'Grid child containment',
                css:'.grid>*{min-width:0;max-width:100%}'
            },

            {
                name:'Main content containment',
                css:'main,article,#content{min-width:0;max-width:100%}'
            },

            {
                name:'Header flex containment',
                css:'header>*{min-width:0;max-width:100%;overflow-wrap:anywhere}'
            },

            {
                name:'Card text wrapping',
                css:'.card,.hero{min-width:0;max-width:100%;overflow-wrap:anywhere}'
            },

            {
                name:'Responsive two-column grid',
                css:'.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.grid>*{min-width:0;overflow-wrap:anywhere}'
            },

            {
                name:'Mobile single-column grid',
                css:'.grid{grid-template-columns:minmax(0,1fr)}.grid>*{min-width:0;overflow-wrap:anywhere}'
            },

            {
                name:'Combined mobile containment',
                css:`
                    main,article,#content{
                        min-width:0;
                        max-width:100%;
                    }
                    .grid{
                        grid-template-columns:
                            minmax(0,1fr);
                    }
                    .grid>*,.card,.hero,header>*{
                        min-width:0;
                        max-width:100%;
                        overflow-wrap:anywhere;
                    }
                    .toolbar input,
                    .toolbar select{
                        min-width:0;
                        max-width:100%;
                    }
                    .scroll{
                        min-width:0;
                        max-width:100%;
                        overflow-x:auto;
                    }
                `
            }
        ];

        const experiments = [];
        let selected = null;

        for(const candidate of candidates){

            const css =
                '@media(max-width:600px){'+
                candidate.css+'}';

            const style = await page.addStyleTag({
                content:css
            });

            const sizes = [];

            for(const width of [430,390,360]){

                await page.setViewportSize({
                    width,height:932
                });

                await page.waitForTimeout(150);

                const result = await page.evaluate(()=>({
                    viewport:innerWidth,
                    document:document.documentElement.scrollWidth,
                    body:document.body.scrollWidth,
                    cards:[...document.querySelectorAll(
                        '#content .card'
                    )].filter(el=>{
                        const r=el.getBoundingClientRect();
                        return r.width>0&&r.height>0;
                    }).length
                }));

                sizes.push(result);
            }

            const pass = sizes.every(s=>
                s.document<=s.viewport &&
                s.body<=s.viewport &&
                s.cards>0
            );

            experiments.push({
                name:candidate.name,
                pass,
                sizes
            });

            console.log(
                pass?'[PASS]':'[FAIL]',
                candidate.name,
                JSON.stringify(sizes)
            );

            if(pass){

                selected = {
                    name:candidate.name,
                    css
                };

                await page.setViewportSize({
                    width:430,height:932
                });

                await page.screenshot({
                    path:`docs/testing/screenshots/${stamp}/recovery-430.png`,
                    fullPage:true
                });

                await style.evaluate(el=>el.remove());

                break;
            }

            await style.evaluate(el=>el.remove());
        }

        fs.writeFileSync(
            `docs/testing/FE17.4.2-${stamp}.json`,
            JSON.stringify({
                baseline,
                inventory,
                experiments,
                selected,
                errors
            },null,2)
        );

        if(!selected || errors.length){

            console.log('[REVIEW] Recovery not validated');
            process.exitCode=1;
            return;
        }

        console.log(
            '[PASS] SELECTED:',
            selected.name
        );

    }finally{
        await browser.close();
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});