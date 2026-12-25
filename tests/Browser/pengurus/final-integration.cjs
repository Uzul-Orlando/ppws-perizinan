const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';

const results = [];
const errors = [];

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

        console.log(
            '[FAIL]',name,e.message
        );
    }
}

function fixture(options={}){

    const permissions = {};

    for(const [module,actions] of Object.entries(
        options.modules || {
            'Data Santri':['Lihat']
        }
    )){
        for(const action of actions){
            permissions[module+'|'+action]=true;
        }
    }

    Object.assign(
        permissions,
        options.submenus || {}
    );

    return {
        users:[{
            nama:'Pengurus Pengujian',
            akun:'ahmad',
            role:options.role || 'Pengurus',
            status:options.status || 'Aktif'
        }],

        permissions:{
            ahmad:permissions
        },

        scope:{
            ahmad:{
                gender:'Semua',
                daerah:'Semua',
                asrama:'Semua',
                kamar:'Semua',
                pos:'Semua',
                shift:'Semua',
                ...options.scope
            }
        }
    };
}

(async()=>{

    const browser = await chromium.launch({
        headless:true
    });

    const context = await browser.newContext({
        viewport:{
            width:1440,
            height:900
        }
    });

    const page = await context.newPage();

    page.on(
        'pageerror',
        e=>errors.push(e.message)
    );

    async function load(options={}){

        await page.goto(base+'/login');

        await page.evaluate(config=>{

            localStorage.setItem(
                'ppws-settings-v1',
                JSON.stringify(config)
            );

        },fixture(options));

        await page.goto(
            base+'/pengurus/dashboard?demo_account=ahmad',
            {waitUntil:'load'}
        );

        await page.waitForTimeout(250);
    }

    async function menus(){

        return (
            await page.locator('#nav button')
                .allTextContents()
        ).map(x=>x.trim()).sort();
    }

    async function expectMenus(expected){

        const actual = await menus();

        assert.deepEqual(
            actual,
            [...expected].sort()
        );

        return actual;
    }

    async function openModule(name){

        await page.locator('#nav button')
            .filter({hasText:name})
            .first()
            .click();

        await page.waitForTimeout(150);
    }

    async function rows(){

        return page.locator('#rows tr').evaluateAll(
            elements=>elements
                .filter(el=>el.cells.length>=4)
                .map(el=>Array.from(
                    el.cells,
                    cell=>cell.innerText.trim()
                ))
        );
    }

    try{

        console.log('\n=== 1. DYNAMIC ROLE & SIDEBAR ===');

        await check('Petugas Perizinan',async()=>{

            await load({
                modules:{
                    'Data Santri':['Lihat'],
                    'Surat Izin':['Lihat','Tambah']
                }
            });

            return expectMenus([
                'Dashboard',
                'Data Santri',
                'Surat Izin',
                'Akun Saya'
            ]);
        });

        await check('Bendahara',async()=>{

            await load({
                role:'Bendahara',
                modules:{
                    'Daftar Ulang':['Lihat'],
                    'DOPP & Cicilan':['Lihat'],
                    'Shift & Setoran':['Lihat'],
                    'Laporan':['Lihat']
                }
            });

            return expectMenus([
                'Dashboard',
                'Daftar Ulang',
                'DOPP & Cicilan',
                'Shift & Setoran',
                'Laporan',
                'Akun Saya'
            ]);
        });

        await check('Petugas Pulangan',async()=>{

            await load({
                modules:{
                    'Pulang & Kembali':['Lihat'],
                    'Live Monitoring':['Lihat']
                }
            });

            return expectMenus([
                'Dashboard',
                'Pulang & Kembali',
                'Live Monitoring',
                'Akun Saya'
            ]);
        });

        console.log('\n=== 2. DATA SCOPE ===');

        for(const [gender,count] of [
            ['Putra',9],
            ['Putri',9],
            ['Semua',18]
        ]){

            await check('Scope '+gender,async()=>{

                await load({
                    scope:{gender}
                });

                await openModule('Data Santri');

                const data = await rows();

                assert.equal(data.length,count);

                if(gender!=='Semua'){
                    assert.ok(
                        data.every(r=>r[2]===gender)
                    );
                }

                return {
                    count:data.length,
                    gender
                };
            });
        }

        await check('Scope Daerah',async()=>{

            await load({
                scope:{
                    daerah:'Jawa Timur'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.ok(data.length>0);
            assert.ok(data.length<18);

            assert.ok(data.every(
                r=>r.includes('Jawa Timur')
            ));

            return {
                count:data.length,
                data
            };
        });

        await check('Scope Kamar',async()=>{

            await load({
                scope:{
                    kamar:'Kamar 1'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.ok(data.length>0);
            assert.ok(data.length<18);

            assert.ok(data.every(
                r=>r.includes('Kamar 1')
            ));

            return {
                count:data.length
            };
        });

        await check('Scope Asrama Putra',async()=>{

            await load({
                scope:{
                    gender:'Putra',
                    asrama:'Asrama A'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.equal(data.length,5);

            assert.ok(
                data.every(r=>r[2]==='Putra')
            );

            return {
                count:data.length
            };
        });

        await check('Scope Asrama Putri',async()=>{

            await load({
                scope:{
                    gender:'Putri',
                    asrama:'Asrama Putri A'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.equal(data.length,5);

            assert.ok(
                data.every(r=>r[2]==='Putri')
            );

            return {
                count:data.length
            };
        });

        await check('Combined Scope',async()=>{

            await load({
                scope:{
                    gender:'Putra',
                    daerah:'Jawa Timur',
                    kamar:'Kamar 1'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.ok(data.length>0);

            assert.ok(data.every(r=>
                r[2]==='Putra' &&
                r.includes('Jawa Timur') &&
                r.includes('Kamar 1')
            ));

            return {
                count:data.length,
                data
            };
        });

        await check('Unknown Region',async()=>{

            await load({
                scope:{
                    daerah:'DAERAH-TIDAK-ADA'
                }
            });

            await openModule('Data Santri');

            const data = await rows();

            assert.equal(data.length,0);

            return {
                count:data.length
            };
        });

        console.log('\n=== 3. SUBMENU VISIBILITY ===');

        await check('Allowed Submenu',async()=>{

            await load({
                submenus:{
                    'Data Santri / Daftar Santri|Lihat':true,
                    'Data Santri / Detail Santri|Lihat':false
                }
            });

            await openModule('Data Santri');

            const controls = await page.locator(
                '#content button'
            ).allTextContents();

            assert.ok(controls.some(
                x=>x.trim()==='Daftar Santri'
            ));

            assert.ok(!controls.some(
                x=>x.trim()==='Detail Santri'
            ));

            return controls;
        });

        await check('All Submenus Denied',async()=>{

            await load({
                submenus:{
                    'Data Santri / Daftar Santri|Lihat':false,
                    'Data Santri / Detail Santri|Lihat':false
                }
            });

            return expectMenus([
                'Dashboard',
                'Akun Saya'
            ]);
        });

        console.log('\n=== 4. ACTION VISIBILITY ===');

        await check('Read Only',async()=>{

            await load({
                modules:{
                    'Data Santri':['Lihat']
                }
            });

            await openModule('Data Santri');

            const count = await page.locator(
                '#content button'
            ).filter({
                hasText:/^Tambah$/
            }).count();

            assert.equal(count,0);

            return {
                buttons:count
            };
        });

        await check('Tambah Allowed',async()=>{

            await load({
                modules:{
                    'Data Santri':['Lihat','Tambah']
                }
            });

            await openModule('Data Santri');

            const count = await page.locator(
                '#content button'
            ).filter({
                hasText:/^Tambah$/
            }).count();

            assert.ok(count>0);

            return {
                buttons:count
            };
        });

        console.log('\n=== 5. ACCOUNT STATUS ===');

        await check('Inactive Account',async()=>{

            await load({
                status:'Nonaktif'
            });

            return expectMenus([
                'Dashboard',
                'Akun Saya'
            ]);
        });

        await check('No Module Permission',async()=>{

            await load({
                modules:{}
            });

            return expectMenus([
                'Dashboard',
                'Akun Saya'
            ]);
        });

        console.log('\n=== 6. RESPONSIVE ===');

        await load({
            role:'Bendahara',
            modules:{
                'Daftar Ulang':['Lihat','Tambah'],
                'DOPP & Cicilan':['Lihat'],
                'Shift & Setoran':['Lihat'],
                'Laporan':['Lihat']
            }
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
                `Responsive ${width}x${height}`,
                async()=>{

                    await page.setViewportSize({
                        width,height
                    });

                    await page.waitForTimeout(150);

                    const actual = await page.evaluate(
                        ()=>document.documentElement.scrollWidth
                    );

                    assert.ok(
                        actual<=width,
                        `Overflow: ${actual-width}px`
                    );

                    await page.screenshot({
                        path:`docs/testing/screenshots/${stamp}/pengurus-${width}.png`,
                        fullPage:true
                    });

                    return {
                        viewport:width,
                        document:actual
                    };
                }
            );
        }

        await check('JavaScript Runtime',async()=>{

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
        results
    };

    fs.writeFileSync(
        `docs/testing/FE17.6-${stamp}.json`,
        JSON.stringify(report,null,2)
    );

    console.log('\n================================');
    console.log(' PPWS FE17.6 FUNCTIONAL RESULT');
    console.log(' TOTAL :',results.length);
    console.log(' PASS  :',passed);
    console.log(' FAIL  :',failed);
    console.log(' ERRORS:',errors.length);
    console.log(
        ' STATUS:',
        failed?'PARTIAL':'PASS'
    );
    console.log('================================');

    if(failed || errors.length){
        process.exitCode=1;
    }

})().catch(e=>{
    console.error(e);
    process.exitCode=1;
});