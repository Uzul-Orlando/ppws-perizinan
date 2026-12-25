
const mods={'Data Santri':['Daftar Santri','Detail Santri'],'Surat Izin':['Pembuatan Surat','Riwayat Surat'],'Surat Hilang':['Penggantian Surat','Riwayat Penggantian'],'Pulang & Kembali':['Scan Pulang','Scan Kembali','Input Manual'],'Daftar Ulang':['Registrasi Daful','Rekap Daful','Pembayaran Daful','Riwayat Daful'],'DOPP & Cicilan':['Tagihan DOPP','Pembayaran DOPP','Riwayat Cicilan'],'Shift & Setoran':['Shift & Kas Pribadi','Pengajuan Setoran','Setoran Menunggu','Riwayat Setoran'],'Live Monitoring':['Monitoring Putra','Monitoring Putri'],'Laporan':['Rekap Pelayanan','Rekap Keuangan','Rekap Tunggakan']};const actions=['Lihat','Tambah','Edit','Verifikasi','Cetak','Ekspor'];const students=Array.from({length:18},(_,i)=>({nis:'2027'+String(i+1).padStart(4,'0'),name:(i%2?['Siti Aisyah','Nur Azizah','Fatimah Zahra']:['Ahmad Fauzan','Muhammad Rizki','Abdul Hakim'])[Math.floor(i/2)%3]+' '+(Math.floor(i/6)+1),gender:i%2?'Putri':'Putra',region:['Jawa Timur','Jawa Tengah','Jawa Barat'][i%3],room:'Kamar '+(i%4+1)}));let scope='Putra',permissions=Object.fromEntries(Object.keys(mods).map((m,i)=>[m,i<2?['Lihat','Tambah']:[]])),sub=Object.fromEntries(Object.entries(mods).map(([m,a])=>[m,[...a]])),page='Dashboard',tab='',query='',records=[];const $=id=>document.getElementById(id);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const allowed=m=>permissions[m]?.includes('Lihat')&&sub[m].length;const data=()=>students.filter(s=>
    ppwsScopeMatch(s) &&
    (!query || Object.values(s).join(' ')
        .toLowerCase().includes(query.toLowerCase()))
);function go(m,t=''){page=m;tab=t;query='';$('side').classList.remove('open');render()}function render(){if(!['Dashboard','Akun Saya','config'].includes(page)&&!allowed(page))page='Dashboard';$('nav').innerHTML=['Dashboard',...Object.keys(mods).filter(allowed),'Akun Saya'].map(m=>`<button class="${page===m?'active':''}" onclick="go('${m}')">${m}</button>`).join('');let c=$('content');if(page==='config'){c.innerHTML=`<small>Administrator / Simulasi izin</small><h1>Smart Dynamic Access</h1><p>Ubah izin akun Pengurus 01 dan lihat hasilnya langsung.</p><div class="card"><b>Preset penugasan</b> <select onchange="preset(this.value)"><option value="">Pilih preset</option><option>Perizinan</option><option>Bendahara</option><option>Gabungan</option><option>Kasir</option></select><hr><b>Cakupan data</b> <select onchange="scope=this.value;render()">${['Putra','Putri','Semua'].map(s=>`<option ${s===scope?'selected':''}>${s}</option>`).join('')}</select></div><div class="config grid">${Object.entries(mods).map(([m,ss])=>`<div class="card"><h2>${m}</h2>${actions.map(a=>`<label><input type="checkbox" ${permissions[m].includes(a)?'checked':''} onchange="toggle('${m}','${a}',this.checked)"> ${a}</label>`).join('')}<hr>${ss.map(a=>`<label><input type="checkbox" ${sub[m].includes(a)?'checked':''} onchange="toggleSub('${m}','${a}',this.checked)"> ${a}</label>`).join('')}</div>`).join('')}</div><button class="primary" onclick="go('Dashboard')">Terapkan & lihat Portal Pengurus</button>`;return}if(page==='Dashboard'){c.innerHTML=`<small>Beranda / Dashboard</small><h1>Dashboard Pengurus</h1><div class="hero"><small>Selamat datang</small><h1>Pengurus 01</h1>Penugasan: ${scope} • PPWS 2027</div><div class="grid"><div class="card">Modul tersedia<div class="num">${Object.keys(mods).filter(allowed).length}</div></div><div class="card">Aktivitas pribadi<div class="num">${records.length}</div></div>${allowed('Data Santri')?`<div class="card">Santri dalam cakupan<div class="num">${data().length}</div></div>`:''}</div>${financeMetrics()}<h2>Akses cepat</h2><div class="grid">${Object.keys(mods).filter(allowed).map(m=>`<div class="card"><h2>${m}</h2><p class="muted">${sub[m].join(' · ')}</p><button class="primary" onclick="go('${m}')">Buka pelayanan</button></div>`).join('')||'<p>Belum ada penugasan.</p>'}</div><div class="card"><h2>Aktivitas terbaru</h2>${records.slice(-5).reverse().map(r=>`<p>${esc(r)}</p>`).join('')||'Belum ada aktivitas.'}</div>`;return}if(page==='Akun Saya'){c.innerHTML='<h1>Akun Saya</h1><div class="card"><h2>Pengurus 01</h2><p>Penugasan: '+scope+'</p><p>Status sesi: simulasi</p></div>';return}if(!sub[page].includes(tab))tab=sub[page][0];if(isFinance()){financePage(c);return}c.innerHTML=`<small>Pelayanan / ${page} / ${tab}</small><h1>${tab}</h1><p class="muted">Cakupan: ${scope} · ${permissions[page].join(', ')}</p><div class="toolbar">${sub[page].map(t=>`<button class="${t===tab?'primary':''}" onclick="go('${page}','${t}')">${t}</button>`).join('')}</div><div class="card"><div class="toolbar"><input id="search" placeholder="Cari nama atau NIS" value="${esc(query)}" oninput="query=this.value;rows()">${permissions[page].includes('Ekspor')?'<button onclick="exportCSV()">Ekspor CSV</button>':''}${permissions[page].includes('Cetak')?'<button onclick="print()">Cetak</button>':''}</div><div class="scroll"><table><thead><tr><th>NIS</th><th>Nama santri</th><th>Jenis</th><th>Daerah</th><th>Kamar</th><th>Tindakan</th></tr></thead><tbody id="rows"></tbody></table></div><p class="muted">Data contoh terpusat. Tindakan pelayanan di halaman ini hanya simulasi pencatatan aktivitas.</p></div>`;rows()}function rows(){if(isFinance()){financeRows();return;}if(!$('rows'))return;$('rows').innerHTML=data().map(s=>`<tr><td>${s.nis}</td><td>${s.name}</td><td>${s.gender}</td><td>${s.region}</td><td>${s.room}</td><td>${permissions[page].filter(a=>['Tambah','Edit','Verifikasi'].includes(a)).map(a=>`<button onclick="act('${s.nis}','${a}')">${a}</button>`).join(' ')||'Lihat saja'}</td></tr>`).join('')}function act(n,a){if(!allowed(page)||!permissions[page].includes(a)||!data().some(s=>s.nis===n))return;records.push(new Date().toLocaleTimeString('id-ID')+' • '+page+' • '+a+' • '+n);alert('Aktivitas simulasi tercatat. Tidak ada transaksi nyata.')}function toggle(m,a,v){permissions[m]=v?[...new Set([...permissions[m],a])]:permissions[m].filter(x=>x!==a);render()}function toggleSub(m,a,v){sub[m]=v?[...new Set([...sub[m],a])]:sub[m].filter(x=>x!==a);render()}function exportCSV(){if(isFinance()){financeExport();return;}if(!allowed(page)||!permissions[page].includes('Ekspor'))return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['NIS,Nama,Jenis,Daerah,Kamar\n'+data().map(s=>Object.values(s).join(',')).join('\n')],{type:'text/csv'}));a.download='ppws-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}const months=['Mei','Juni','Juli','Agustus','September','Oktober','November','Desember','Januari','Februari'];let month='Mei';const log=records;const rp=n=>'Rp'+n.toLocaleString('id-ID');const scoped=a=>a.filter(s=>ppwsScopeMatch(s));const sum=(a,f)=>a.reduce((n,s)=>n+f(s),0);students.forEach((s,i)=>{s.daful=i%3?500000:250000;s.paid=Object.fromEntries(months.map(m=>[m,i%3*100000]));});const deposits=Array.from({length:6},(_,i)=>({id:'ST-'+(101+i),name:'Petugas '+(i+1),gender:i%2?'Putri':'Putra',amount:750000+i*250000,status:i<3?'Menunggu':'Terverifikasi'}));const ds=()=>scoped(deposits).filter(s=>(s.name+' '+s.id).toLowerCase().includes(query.toLowerCase()));function isFinance(){return ['Rekap Daful','Pembayaran Daful','Tagihan DOPP','Pembayaran DOPP','Riwayat Cicilan','Setoran Menunggu','Riwayat Setoran','Rekap Keuangan','Rekap Tunggakan'].includes(tab)&&allowed(page)}function preset(v){if(!v)return;let f=['Daftar Ulang','DOPP & Cicilan','Shift & Setoran','Laporan'],o=['Data Santri','Surat Izin','Surat Hilang','Pulang & Kembali'];for(let m of Object.keys(mods)){permissions[m]=(v==='Gabungan'||(v==='Bendahara'&&f.includes(m))||(v==='Perizinan'&&o.includes(m))||(v==='Kasir'&&['Daftar Ulang','Shift & Setoran'].includes(m)))?['Lihat','Tambah','Cetak','Ekspor',...(v==='Bendahara'||v==='Gabungan'?['Verifikasi']:[])]:[];sub[m]=v==='Kasir'?mods[m].filter(t=>['Pembayaran Daful','Shift & Kas Pribadi','Pengajuan Setoran'].includes(t)):v==='Bendahara'?mods[m].filter(t=>!['Registrasi Daful','Shift & Kas Pribadi','Pengajuan Setoran','Rekap Pelayanan'].includes(t)):[...mods[m]];}render()}function financeMetrics(){let a=scoped(students);return '<div class="grid">'+(allowed('Daftar Ulang')&&sub['Daftar Ulang'].includes('Rekap Daful')?metric('Penerimaan Daful',rp(sum(a,s=>s.daful))):'')+(allowed('DOPP & Cicilan')&&sub['DOPP & Cicilan'].includes('Tagihan DOPP')?metric('Sisa DOPP',rp(sum(a,s=>sum(months,m=>200000-s.paid[m])))):'')+(allowed('Shift & Setoran')&&sub['Shift & Setoran'].includes('Setoran Menunggu')?metric('Setoran menunggu',rp(sum(scoped(deposits).filter(s=>s.status==='Menunggu'),s=>s.amount))):'')+'</div>'}function financePage(c){c.innerHTML=`<small>Pelayanan / ${page} / ${tab}</small><h1>${tab}</h1><p>Cakupan ${scope} · Nominal simulasi</p><div class="toolbar">${sub[page].map(t=>`<button class="${t===tab?'primary':''}" onclick="go('${page}','${t}')">${t}</button>`).join('')}</div><div class="card"><div class="toolbar"><input placeholder="Cari nama atau nomor" oninput="query=this.value;rows()">${page==='DOPP & Cicilan'?`<select onchange="month=this.value;rows()">${months.map(m=>`<option ${m===month?'selected':''}>${m}</option>`).join('')}</select>`:''}${permissions[page].includes('Cetak')?'<button onclick="print()">Cetak</button>':''}${permissions[page].includes('Ekspor')?'<button onclick="exportCSV()">Ekspor CSV</button>':''}</div><div class="scroll" id="rows"></div><p>April termasuk Daful. Maret tidak ditagihkan. Setoran bukan pendapatan baru.</p></div>`;rows()}function financeExport(){if(!allowed(page)||!permissions[page].includes('Ekspor'))return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[...document.querySelectorAll('#rows tr')].map(r=>[...r.cells].slice(0,-1).map(c=>JSON.stringify(c.innerText)).join(',')).join('\n')],{type:'text/csv'}));a.download='ppws-keuangan-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function metric(n,v){return `<div class="card">${n}<div class="num">${v}</div></div>`}function financeRows(){let el=$('rows');if(!el)return;if(page==='Shift & Setoran'){let a=ds().filter(s=>tab!=='Setoran Menunggu'||s.status==='Menunggu');el.innerHTML=`<table><thead><tr><th>No. setoran</th><th>Petugas</th><th>Cakupan</th><th>Nominal</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>${a.map(s=>`<tr><td>${s.id}</td><td>${s.name}</td><td>${s.gender}</td><td>${rp(s.amount)}</td><td>${s.status}</td><td>${s.status==='Menunggu'&&s.name!=='Petugas 1'&&tab==='Setoran Menunggu'&&permissions[page].includes('Verifikasi')?`<button class="primary" onclick="verify('${s.id}')">Verifikasi</button>`:'—'}</td></tr>`).join('')}</tbody></table>`;return}let a=data(),d=page==='Daftar Ulang',l=page==='Laporan';el.innerHTML=`<table><thead><tr><th>NIS</th><th>Nama</th><th>Jenis</th><th>${d?'Daful':l?'Total penerimaan':'Tagihan '+month}</th><th>${l?'Sisa DOPP':'Terbayar'}</th><th>${l?'Status':'Sisa'}</th><th>Tindakan</th></tr></thead><tbody>${a.map(s=>{let paid=d?s.daful:s.paid[month],bill=d?500000:200000,rest=sum(months,m=>200000-s.paid[m]);return `<tr><td>${s.nis}</td><td>${s.name}</td><td>${s.gender}</td><td>${rp(l?s.daful+sum(months,m=>s.paid[m]):bill)}</td><td>${rp(l?rest:paid)}</td><td>${l?(rest?'Belum lunas':'Lunas'):rp(bill-paid)}</td><td>${!l&&paid<bill&&permissions[page].includes('Tambah')&&tab.includes('Pembayaran')?`<button onclick="pay('${s.nis}')">Bayar</button>`:'—'}</td></tr>`}).join('')}</tbody></table>`}function pay(n){if(!allowed(page)||!permissions[page].includes('Tambah')||!tab.includes('Pembayaran'))return;let s=data().find(x=>x.nis===n);if(!s)return;let d=page==='Daftar Ulang',remaining=d?500000-s.daful:200000-s.paid[month];let v=Number(prompt('Nominal simulasi (maksimum '+remaining+')',remaining));if(!Number.isInteger(v)||v<=0||v>remaining)return;if(d)s.daful+=v;else s.paid[month]+=v;log.push('Pembayaran '+n+' '+rp(v));render();if(d&&permissions[page].includes('Cetak')){let box=document.createElement('section');box.className='card';let title=document.createElement('h2');title.textContent='Pembayaran Daful berhasil (simulasi)';box.append(title);let receipt=document.createElement('pre');receipt.textContent='PPWS 2027 — BUKTI DEMO\n'+s.name+' / '+s.nis+'\nDibayar: '+rp(v)+'\nSisa: '+rp(500000-s.daful)+'\n'+new Date().toLocaleString('id-ID');box.append(receipt);let b=document.createElement('button');b.textContent='Cetak struk';b.onclick=()=>{let w=window.open('','_blank');if(!w)return;let pre=w.document.createElement('pre');pre.textContent=receipt.textContent;w.document.body.append(pre);w.print()};box.append(b);document.querySelector('main')?.prepend(box)}}function verify(id){if(!allowed(page)||!permissions[page].includes('Verifikasi')||tab!=='Setoran Menunggu')return;let s=ds().find(x=>x.id===id&&x.status==='Menunggu'&&x.name!=='Petugas 1');if(s&&confirm('Verifikasi setoran simulasi '+rp(s.amount)+'?')){s.status='Terverifikasi';log.push('Verifikasi '+id);render()}}setInterval(()=>$('clock').textContent=new Date().toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB',1000);render();

/* PPWS-FE17.3: LOCAL DEMONSTRATION ONLY */

const ppwsDemoKey = 'ppws-settings-v1';

function ppwsDemoAccount() {
    try {
        const config = JSON.parse(
            localStorage.getItem(ppwsDemoKey) || '{}'
        );

        const account = new URLSearchParams(
            location.search
        ).get('demo_account') || 'ahmad';

        const user = (config.users || []).find(
            u => u.akun === account &&
                 u.status === 'Aktif' &&
                 ['Pengurus','Bendahara'].includes(u.role)
        );

        return {
            user,
            permissions: user
                ? config.permissions?.[account] || {}
                : {},
            scope: user
                ? config.scope?.[account] || {}
                : {}
        };
    } catch {
        return {
            user:null,
            permissions:{},
            scope:{}
        };
    }
}

function ppwsApplyDemoConfig() {

    const config = ppwsDemoAccount();
    const p = config.permissions || {};

    for (const module of Object.keys(mods)) {

        const moduleView =
            config.user &&
            p[module + '|Lihat'] === true;

        permissions[module] = moduleView
            ? actions.filter(a=>p[module+'|'+a]===true)
            : [];

        const explicit = mods[module].some(t=>
            Object.prototype.hasOwnProperty.call(
                p,module+' / '+t+'|Lihat'
            )
        );

        sub[module] = moduleView
            ? mods[module].filter(t=>
                !explicit ||
                p[module+' / '+t+'|Lihat']===true
              )
            : [];
    }

    scope = ['Putra','Putri','Semua'].includes(
        config.scope.gender
    ) ? config.scope.gender : 'Tidak ditetapkan';

    if (scope === 'Tidak ditetapkan') {
        for (const module of Object.keys(mods)) {
            permissions[module] = [];
            sub[module] = [];
        }
    }

    page = 'Dashboard';
    tab = '';
    query = '';

    render();

    const banner = document.querySelector('.demo');

    if (banner) {
        banner.textContent =
            'PREVIEW LOKAL - Data fiktif. Hak akses berasal dari konfigurasi Administrator.';
    }

    const title = document.querySelector('.hero h1');

    if (title && config.user) {
        title.textContent = config.user.nama;
    }
}

window.addEventListener('storage', event => {
    if (event.key === ppwsDemoKey) {
        ppwsApplyDemoConfig();
    }
});

students.forEach((s,i)=>{
    s.dorm = s.gender === 'Putra'
        ? (i%4===0 ? 'Asrama A' : 'Asrama B')
        : (i%4===1 ? 'Asrama Putri A' : 'Asrama Putri B');
});
ppwsApplyDemoConfig();

/* END PPWS-FE17.3 */


/* PPWS-FE17.5 DATA SCOPE - DEMO ONLY */

function ppwsScopeMatch(row) {

    const config = ppwsDemoAccount();

    if (!config.user) return false;

    const limits = config.scope || {};

    if (!['Semua','Putra','Putri'].includes(limits.gender)) {
        return false;
    }

    const mapping = {
        gender:'gender',
        daerah:'region',
        asrama:'dorm',
        kamar:'room',
        pos:'pos',
        shift:'shift'
    };

    return Object.entries(mapping).every(([key,field])=>{

        const expected = String(
            limits[key] || 'Semua'
        ).trim().toLowerCase();

        if (expected === 'semua') return true;

        if (row[field] == null) return false;

        return String(row[field])
            .trim().toLowerCase() === expected;
    });
}
