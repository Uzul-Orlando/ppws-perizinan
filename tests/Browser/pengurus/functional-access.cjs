const { chromium } = require('playwright');
const fs = require('fs');

const stamp = process.argv[2];
const base = 'http://127.0.0.1:8000';
const key = 'ppws-settings-v1';

const results = [];
const errors = [];

function check(name, pass, details = {}) {
    results.push({name, pass:!!pass, details});

    console.log(
        `[${pass ? 'PASS' : 'FAIL'}]`,
        name,
        JSON.stringify(details)
    );
}

function fixture(role, modules, gender = 'Semua',
                 status = 'Aktif', extra = {}) {

    const permissions = {};

    for (const [module, actions] of Object.entries(modules)) {
        for (const action of actions) {
            permissions[`${module}|${action}`] = true;
        }
    }

    return {
        users: [{
            nama: 'Pengurus Pengujian',
            akun: 'ahmad',
            role,
            status
        }],
        permissions: {ahmad: permissions},
        scope: {
            ahmad: {
                gender,
                daerah:'Semua',
                asrama:'Semua',
                kamar:'Semua',
                pos:'Semua',
                shift:'Semua',
                ...extra
            }
        }
    };
}

(async () => {

    const browser = await chromium.launch({
        headless:true
    });

    const context = await browser.newContext({
        viewport:{width:1440,height:900}
    });

    const page = await context.newPage();

    page.on('pageerror', e => {
        errors.push(e.message);
        console.log('[JS ERROR]',e.message);
    });

    async function load(config) {

        await page.goto(base + '/login');

        await page.evaluate(({key,config}) => {
            localStorage.setItem(
                key,
                JSON.stringify(config)
            );
        },{key,config});

        await page.goto(
            base + '/pengurus/dashboard?demo_account=ahmad',
            {waitUntil:'load'}
        );

        await page.waitForTimeout(250);
    }

    async function menus() {
        return await page.locator('#nav button')
            .allTextContents();
    }

    async function expectMenus(name, expected) {
        const actual = (await menus()).map(
            s => s.trim()
        );

        const wanted = [
            'Dashboard',
            ...expected,
            'Akun Saya'
        ].sort();

        check(
            name,
            JSON.stringify([...actual].sort()) ===
            JSON.stringify(wanted),
            {actual,expected:wanted}
        );
    }

    async function openModule(name) {

        const button = page.locator('#nav button')
            .filter({hasText:name})
            .first();

        if (!(await button.count())) {
            return false;
        }

        await button.click();
        return true;
    }

    try {

        console.log('\n=== 1. ROLE & SIDEBAR ===');

        await load(fixture('Pengurus',{
            'Data Santri':['Lihat','Tambah'],
            'Surat Izin':['Lihat','Tambah']
        },'Putra'));

        await expectMenus('Petugas Perizinan',[
            'Data Santri','Surat Izin'
        ]);

        await page.screenshot({
            path:`docs/testing/screenshots/${stamp}/perizinan.png`
        });

        await load(fixture('Bendahara',{
            'Daftar Ulang':['Lihat','Tambah','Cetak'],
            'DOPP & Cicilan':['Lihat','Tambah'],
            'Shift & Setoran':['Lihat','Verifikasi'],
            'Laporan':['Lihat']
        }));

        await expectMenus('Bendahara',[
            'Daftar Ulang',
            'DOPP & Cicilan',
            'Shift & Setoran',
            'Laporan'
        ]);

        await page.screenshot({
            path:`docs/testing/screenshots/${stamp}/bendahara.png`
        });

        await load(fixture('Pengurus',{
            'Pulang & Kembali':['Lihat','Tambah'],
            'Live Monitoring':['Lihat']
        }));

        await expectMenus('Petugas Pulangan',[
            'Pulang & Kembali',
            'Live Monitoring'
        ]);

        console.log('\n=== 2. DATA SCOPE ===');

        for (const gender of ['Putra','Putri','Semua']) {

            await load(fixture('Pengurus',{
                'Data Santri':['Lihat']
            },gender));

            const opened = await openModule('Data Santri');

            const rows = opened
                ? await page.locator('#rows tr').evaluateAll(
                    elements => elements.map(row => ({
                        gender:row.cells[2]?.textContent.trim()
                    }))
                )
                : [];

            const expectedCount = gender === 'Semua'
                ? 18 : 9;

            const valid = rows.length === expectedCount &&
                rows.every(row =>
                    gender === 'Semua'
                    ? ['Putra','Putri'].includes(row.gender)
                    : row.gender === gender
                );

            check(
                `Scope ${gender}`,
                valid,
                {
                    rows:rows.length,
                    expected:expectedCount,
                    genders:[...new Set(rows.map(r=>r.gender))]
                }
            );
        }

        console.log('\n=== 3. ACTION PERMISSIONS ===');

        for (const allowAdd of [false,true]) {

            await load(fixture('Pengurus',{
                'Data Santri':allowAdd
                    ? ['Lihat','Tambah']
                    : ['Lihat']
            },'Putra'));

            const opened = await openModule('Data Santri');

            const count = await page.locator('#rows')
                .getByRole('button',{
                    name:'Tambah',
                    exact:true
                }).count();

            check(
                allowAdd ? 'Tambah tersedia' : 'Lihat saja',
                opened && (allowAdd ? count > 0 : count === 0),
                {buttons:count}
            );
        }

        console.log('\n=== 4. ACCOUNT STATUS ===');

        await load(fixture('Pengurus',{
            'Data Santri':['Lihat','Tambah']
        },'Semua','Nonaktif'));

        await expectMenus('Akun nonaktif',[]);

        await load(fixture('Pengurus',{},'Semua'));

        await expectMenus('Tanpa izin pelayanan',[]);

        await load(fixture('Pengurus',{
            'Data Santri':['Lihat']
        },'Putra','Aktif',{
            daerah:'Jawa Timur'
        }));

        await expectMenus(
    'Menu Data Santri sesuai cakupan',
    ['Data Santri']
);

{
    const opened = await openModule('Data Santri');

    const scopedRows = await page.locator('#rows tr')
        .evaluateAll(rows => rows.map(row => {
            const cells = [...row.querySelectorAll('td')];
            return {
                nis: cells[0]?.innerText.trim(),
                gender: cells[2]?.innerText.trim(),
                region: cells[3]?.innerText.trim()
            };
        }));

    const expectedNis = [
        '20270001',
        '20270007',
        '20270013'
    ];

    check(
        'Scope gabungan Putra dan Jawa Timur',
        opened &&
        scopedRows.length === expectedNis.length &&
        scopedRows.every(row =>
            row.gender === 'Putra' &&
            row.region === 'Jawa Timur'
        ) &&
        expectedNis.every(nis =>
            scopedRows.some(row => row.nis === nis)
        ),
        {
            expected: expectedNis,
            actual: scopedRows
        }
    );
}

        console.log('\n=== 5. CONFIGURATION UPDATE ===');

        await load(fixture('Pengurus',{
            'Data Santri':['Lihat']
        },'Putra'));

        const second = await context.newPage();

        await second.goto(base + '/login');

        await second.evaluate(({key,config}) => {
            localStorage.setItem(
                key,
                JSON.stringify(config)
            );
        },{
            key,
            config:fixture('Pengurus',{
                'Surat Izin':['Lihat']
            },'Putri')
        });

        await page.waitForTimeout(600);

        await expectMenus('Sinkronisasi perubahan izin',[
            'Surat Izin'
        ]);

        await second.close();

        console.log('\n=== 6. RESPONSIVE ===');

        await load(fixture('Bendahara',{
            'Daftar Ulang':['Lihat','Tambah'],
            'DOPP & Cicilan':['Lihat'],
            'Shift & Setoran':['Lihat'],
            'Laporan':['Lihat']
        }));

        for (const [width,height] of [
            [1920,1080],
            [1440,900],
            [1366,768],
            [768,1024],
            [430,932],
            [390,844],
            [360,800]
        ]) {

            await page.setViewportSize({width,height});
            await page.waitForTimeout(200);

            const size = await page.evaluate(()=>({
                viewport:innerWidth,
                document:document.documentElement.scrollWidth
            }));

            check(
                `Responsive ${width}x${height}`,
                size.document <= width + 2,
                size
            );

            await page.screenshot({
                path:`docs/testing/screenshots/${stamp}/pengurus-${width}.png`
            });
        }

        console.log('\n=== 7. FINAL VALIDATION ===');

        check(
            'JavaScript runtime errors',
            errors.length === 0,
            {errors}
        );

    } catch (error) {

        check('Test execution',false,{
            error:error.message
        });

    } finally {

        const report = {
            total:results.length,
            passed:results.filter(r=>r.pass).length,
            failed:results.filter(r=>!r.pass).length,
            errors,
            results
        };

        fs.writeFileSync(
            `docs/testing/FE17.4-${stamp}.json`,
            JSON.stringify(report,null,2)
        );

        console.log('\n================================');
        console.log(' PPWS FE17.4 FUNCTIONAL RESULT');
        console.log(' TOTAL :',report.total);
        console.log(' PASS  :',report.passed);
        console.log(' FAIL  :',report.failed);
        console.log(' ERRORS:',errors.length);
        console.log(' STATUS:',report.failed ? 'PARTIAL' : 'PASS');
        console.log('================================');

        await browser.close();

        if (report.failed) process.exitCode = 1;
    }

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});