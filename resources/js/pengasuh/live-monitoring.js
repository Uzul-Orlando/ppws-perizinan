
const app=document.getElementById('app'),titles=["Monitoring Keseluruhan", "Monitoring Putra", "Monitoring Putri", "Split-screen Putra & Putri", "Monitoring Daerah & Kamar", "Monitoring Pos Pelayanan", "Aktivitas Real-time", "Mode Proyektor / TV", "Konfigurasi Monitoring"];let page=0,updated=new Date(),connected=true,showPhoto=true,showNis=true,scope='Semua',tv='Semua',q='',kind='Semua',offset=0,selectedRegion='',selectedDorm='',selectedRoom='';const logo=document.querySelector('.brand img').src;const fmt=n=>n.toLocaleString('id-ID'),clock=()=>new Date().toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB';const date=()=>new Date().toLocaleDateString('id-ID',{dateStyle:'full',timeZone:'Asia/Jakarta'});const hijri=()=>new Intl.DateTimeFormat('id-ID-u-ca-islamic',{dateStyle:'long',timeZone:'Asia/Jakarta'}).format(new Date());const groups=[{name:'Putra',total:5680,departed:4700,returned:2900,late:65,lateReturn:44},{name:'Putri',total:4560,departed:3720,returned:2360,late:55,lateReturn:40}];const students=['Ahmad Fauzan','Muhammad Rizki','Abdul Hadi','Siti Nur Aisyah','Nur Azizah','Fatimah Zahra'].map((name,i)=>({name,nis:String(270001+i),gender:i<3?'Putra':'Putri',region:['Jawa Timur','Jawa Tengah','Jawa Barat'][i%3],dorm:i<3?'Sunan Bonang':'Asrama Putri A',room:(i<3?'A':'B')+'-0'+(i%3+1),photo:'',state:i%3===0?'away':'home',type:'Santri Lama'}));let logs=[],latest=[null,null];function portrait(s,small=false){const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 240"><rect width="180" height="240" fill="#dce9e0"/><circle cx="90" cy="85" r="36" fill="#9ab3a3"/><path d="M25 220 Q25 135 90 135 Q155 135 155 220" fill="#789b87"/><text x="90" y="232" text-anchor="middle" font-size="11" fill="#234a37">FOTO DEMO</text></svg>`;return `<img class="${small?'thumb':'portrait'}" alt="${s.photo?'Foto contoh':'Placeholder foto'}" src="${showPhoto&&s.photo?s.photo:'data:image/svg+xml,'+encodeURIComponent(svg)}">`}
function notify(t){let e=document.getElementById('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2500)}function pending(b){notify('Modul lain: '+b.textContent)}function searchMenu(q){document.querySelectorAll('nav button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q.toLowerCase())?'':'none')}function go(i){if(i<0||i>7)return;page=i;offset=0;document.querySelectorAll('[data-live]').forEach(b=>b.classList.toggle('selected',+b.dataset.live===i));render();document.getElementById('sidebar').classList.remove('open')}
function record(s,action,initial=false){if(!initial)return;let g=groups[s.gender==='Putra'?0:1];if(!initial){if(!connected)return notify('Simulasi koneksi terputus');if(action==='Pulang'&&s.state!=='home'||action==='Kembali'&&s.state!=='away')return notify('Data sudah tercatat / status tidak sesuai');if(action==='Pulang'){g.departed++;s.state='away'}else{g.returned++;s.state='returned'}}let e={s,action,time:clock(),status:action==='Pulang'?'Pulang Berhasil':'Kembali Tepat Waktu',staff:s.gender==='Putra'?'Ahmad Hadi':'Nur Azizah',post:'Pos '+s.gender};latest[s.gender==='Putra'?0:1]=e;logs.unshift(e);updated=new Date();if(!initial){if(page===6&&offset>0){notify('Aktivitas baru tersedia');return}render()}}
record(students[0],'Pulang',true);record(students[3],'Pulang',true);function metric(t,n){return `<div class="metric"><span>${t}</span><strong>${fmt(n)}</strong></div>`}function metrics(g){return `<div class="livegrid">${metric('Total santri',g.total)}${metric('Sudah pulang',g.departed)}${metric('Sudah kembali',g.returned)}${metric('Sedang pulang',g.departed-g.returned)}${metric('Belum pulang',g.total-g.departed)}${metric('Terlambat belum kembali',g.late)}${metric('Kembali terlambat',g.lateReturn)}${metric('Tanpa catatan pulang',0)}</div>`}function total(){return Object.fromEntries(['total','departed','returned','late','lateReturn'].map(k=>[k,groups.reduce((a,g)=>a+g[k],0)]))}function group(i,project=false){let g=groups[i],e=latest[i],s=e.s,p=g.departed?100*g.returned/g.departed:0;let fields=[['Daerah',s.region],['Asrama',s.dorm],['Kamar',s.room],['Aktivitas',e.action],['Waktu',e.time]];if(!project)fields.push(['Keterangan',s.type],['Jenis kelamin',s.gender],['Surat izin','IZ/2027/'+s.nis],['Petugas',e.staff],['Pos',e.post],['Rencana kembali','10 April 2027'],['Aktual kembali',e.action==='Kembali'?e.time:'—']);return `<section class="groupcard"><h3>SANTRI ${g.name.toUpperCase()} · TERAKHIR</h3><div class="studenthero">${portrait(s)}<div><span class="livebadge">✓ ${e.status}</span><h2>${s.name}</h2>${showNis?'NIS '+s.nis:''}<dl>${fields.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></div>${metrics(g)}<b>Progres kembali · ${p.toFixed(1)}%</b><div class="bar"><b style="width:${p}%"></b></div></section>`}function table(rows=logs){let a=rows.filter(e=>(scope==='Semua'||e.s.gender===scope)&&(kind==='Semua'||e.action===kind)&&(`${e.s.name} ${e.s.nis} ${e.s.region} ${e.s.room} ${e.staff} ${e.post}`).toLowerCase().includes(q.toLowerCase()));return `<div class="panel"><h2>Aktivitas scan terkonfirmasi (demo)</h2><div class="filters"><input placeholder="Cari nama, NIS, daerah, petugas..." value="${q.replace(/["<>&]/g,'')}" onchange="q=this.value;offset=0;render()"><select onchange="scope=this.value;offset=0;render()">${['Semua','Putra','Putri'].map(x=>`<option ${x===scope?'selected':''}>${x}</option>`)}</select><select onchange="kind=this.value;offset=0;render()">${['Semua','Pulang','Kembali'].map(x=>`<option ${x===kind?'selected':''}>${x}</option>`)}</select></div><div class="tablewrap"><table><thead><tr>${['Waktu','Foto','NIS','Nama','Kelompok','Daerah','Asrama','Kamar','Aktivitas','Status','Petugas','Pos','Detail'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${a.slice(offset,offset+10).map(e=>`<tr><td>${e.time}</td><td>${portrait(e.s,true)}</td><td>${e.s.nis}</td><td>${e.s.name}</td><td>${e.s.gender}</td><td>${e.s.region}</td><td>${e.s.dorm}</td><td>${e.s.room}</td><td>${e.action}</td><td>${e.status}</td><td>${e.staff}</td><td>${e.post}</td><td><button class="btn" onclick="detail('${e.s.nis}')">Detail</button></td></tr>`).join('')}</tbody></table></div><div class="footrow"><span>${a.length} aktivitas</span><button class="btn" onclick="offset=Math.max(0,offset-10);render()">Sebelumnya</button><button class="btn" onclick="offset=Math.min(Math.max(0,Math.ceil(${a.length}/10)*10-10),offset+10);render()">Berikutnya</button></div></div>`}function detail(n){let s=students.find(x=>x.nis===n);app.innerHTML=`<button class="btn" onclick="render()">Kembali</button><div class="groupcard"><h1>Detail Santri</h1><div class="studenthero">${portrait(s)}<div><h2>${s.name}</h2><p>NIS ${s.nis}</p><p>${s.gender} · ${s.region} · ${s.dorm} · ${s.room}</p><p>Status: ${s.state==='away'?'Sedang pulang':s.state==='returned'?'Sudah kembali':'Belum pulang'}</p></div></div></div>`}function simulate(){let s=students.find(x=>x.nis===document.getElementById('student').value);record(s,document.getElementById('action').value)}function controls(){return `<div class="panel"><div class="livehead"><b>Simulasi scan lokal</b><span class="muted">Bukan transaksi nyata</span></div><div class="filters"><select id="student">${students.map(s=>`<option value="${s.nis}">${s.name} · ${s.gender}</option>`).join('')}</select><select id="action"><option>Pulang</option><option>Kembali</option></select><button class="btn green" onclick="simulate()">Simulasikan scan</button><button class="btn" onclick="connected=!connected;render()">${connected?'Simulasi putus koneksi':'Sambungkan kembali'}</button></div></div>`}function tvCard(i){let g=groups[i],e=latest[i],s=e.s,p=g.departed?100*g.returned/g.departed:0;return `<article class="tvcard"><div class="tvlabel">SANTRI ${g.name.toUpperCase()} · AKTIVITAS TERAKHIR</div><div class="tvperson">${portrait(s)}<div><span class="tvstatus">✓ ${e.status}</span><h2 class="tvname">${s.name}</h2><div class="tvnis">${showNis?'NIS '+s.nis:''}</div><div class="tvfields">${[['Daerah',s.region],['Asrama',s.dorm],['Kamar',s.room],['Waktu pencatatan',e.time],['Aktivitas',e.action],['Pos pelayanan',e.post]].map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div></div></div><div class="tvstats">${[['Total santri',g.total],['Sudah pulang',g.departed],['Sudah kembali',g.returned],['Sedang pulang',g.departed-g.returned],['Belum pulang',g.total-g.departed],['Terlambat belum kembali',g.late],['Kembali terlambat',g.lateReturn],['Tanpa catatan pulang',0]].map(([a,b])=>`<div class="tvstat"><span>${a}</span><strong>${fmt(b)}</strong></div>`).join('')}</div><div class="tvprogress">Progres kembali · ${p.toFixed(1)}%<div class="bar"><b style="width:${p}%"></b></div></div></article>`}function tvScreen(){return `<section class="projector" id="screen"><div class="tvhead"><img src="${logo}" alt="Logo PPWS"><div><h2>LIVE MONITORING PPWS 2027</h2><p>${date()} · ${hijri()} · SIMULASI ${connected?'TERHUBUNG':'TERPUTUS'}</p></div><div class="tvclock clock">${clock()}</div><button class="tvexit" onclick="fullscreen()">Fullscreen / Keluar</button></div><div class="tvbody ${tv==='Semua'?'dual':''}">${groups.map((g,i)=>tv==='Semua'||tv===g.name?tvCard(i):'').join('')}</div><div class="tvfoot">Layar internal · Data demonstrasi · Tanpa informasi keuangan</div></section>`}function render(){app.innerHTML=`<div class="muted">Pengasuh / Live Monitoring / ${titles[page]}</div><div class="livehead"><div><h1>${titles[page]}</h1><p class="muted">Periode pelayanan 2027 · PPWS</p></div><button class="btn" onclick="go(7)">Mode TV / Proyektor</button></div><div class="livehero livehead"><div><span class="livebadge">${connected?'● SIMULASI TERHUBUNG':'! SIMULASI TERPUTUS'}</span><h1>Monitoring Pulang & Kembali</h1><p class="muted">${date()} · ${hijri()}</p></div><div><h2 class="clock">${clock()}</h2><p class="muted">Update terakhir ${updated.toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'})} WIB</p></div></div><div class="demo">Data fiktif · foto placeholder · akses lihat saja · belum terhubung server.</div>`;if(page===0)app.innerHTML+=metrics(total())+`<div class="split">${group(0)}${group(1)}</div>`+table();if(page===1||page===2)app.innerHTML+=group(page-1)+table(logs.filter(e=>e.s.gender===groups[page-1].name));if(page===3)app.innerHTML+=`<div class="split">${group(0)}${group(1)}</div>`+table();if(page===4){let a=students.filter(s=>(!selectedRegion||s.region===selectedRegion)&&(!selectedDorm||s.dorm===selectedDorm)&&(!selectedRoom||s.room===selectedRoom));app.innerHTML+=`<div class="panel"><h2>Daerah → Asrama → Kamar</h2><div class="filters">${[['selectedRegion','region',selectedRegion],['selectedDorm','dorm',selectedDorm],['selectedRoom','room',selectedRoom]].map(([v,k,val])=>`<select onchange="${v}=this.value;render()"><option value="">Semua ${k}</option>${[...new Set(students.map(s=>s[k]))].map(x=>`<option ${x===val?'selected':''}>${x}</option>`).join('')}</select>`).join('')}</div><div class="tablewrap"><table><tr><th>Foto</th><th>Nama</th><th>NIS</th><th>Kamar</th><th>Status</th></tr>${a.map(s=>`<tr onclick="detail('${s.nis}')"><td>${portrait(s,true)}</td><td>${s.name}</td><td>${s.nis}</td><td>${s.room}</td><td>${s.state==='away'?'Sedang pulang':s.state==='returned'?'Sudah kembali':'Belum pulang'}</td></tr>`).join('')}</table></div></div>`}if(page===5)app.innerHTML+=`<div class="split">${groups.map((g,i)=>`<div class="panel"><h2>Pos ${g.name}</h2><p>Petugas: ${latest[i].staff} · Shift contoh pagi</p><p>Aktivitas demo: ${logs.filter(e=>e.s.gender===g.name).length}</p><button class="btn" onclick="go(${i+1})">Lihat aktivitas pos</button></div>`).join('')}</div>`;if(page===6)app.innerHTML+=table();if(page===7)app.innerHTML+=`<div class="toolbar"><select onchange="tv=this.value;render()">${['Semua','Putra','Putri'].map(x=>`<option ${tv===x?'selected':''}>${x==='Semua'?'Split-screen Putra & Putri':x}</option>`).join('')}</select><button class="btn green" onclick="fullscreen()">Buka Fullscreen</button></div>${tvScreen()}`;if(page===8)app.innerHTML+=`<div class="panel"><h2>Pengaturan tampilan lokal</h2><p><label><input type="checkbox" ${showPhoto?'checked':''} onchange="showPhoto=this.checked;render()"> Tampilkan foto</label></p><p><label><input type="checkbox" ${showNis?'checked':''} onchange="showNis=this.checked;render()"> Tampilkan NIS pada panel</label></p><h3>Foto demonstrasi</h3>${students.map(s=>`<p>${s.name} <input type="file" accept="image/*" onchange="loadPhoto('${s.nis}',this)"></p>`).join('')}<p class="muted">Smart Azan, otorisasi perangkat, dan pengaturan server belum aktif.</p></div>`}function loadPhoto(n,input){let f=input.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{students.find(s=>s.nis===n).photo=r.result;notify('Foto contoh dimuat untuk sesi ini')};r.readAsDataURL(f)}async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.getElementById('screen').requestFullscreen()}catch(e){notify('Fullscreen tidak tersedia')}}setInterval(()=>document.querySelectorAll('.clock').forEach(e=>e.textContent=clock()),1000);go(Math.min(7,Math.max(0,Number(location.hash.slice(1))||0)));


/* PPWS-FE18.5 START */

(() => {
    'use strict';

    const modes = new Set([1,2,3,7]);

    const originalGo = go;
    const originalRender = render;

    let expanded = false;
    let toggle = null;

    function screen() {
        return document.getElementById('screen');
    }

    function applyState() {

        const panel = screen();

        if (!panel) {
            expanded = false;
        }

        if (panel) {
            panel.classList.toggle(
                'ppws-pg-expanded',
                expanded
            );
        }

        document.documentElement.classList.toggle(
            'ppws-pg-lock',
            expanded
        );

        document.body.classList.toggle(
            'ppws-pg-lock',
            expanded
        );

        if (toggle) {
            toggle.textContent = expanded
                ? 'Perkecil'
                : 'Perbesar';

            toggle.setAttribute(
                'aria-expanded',
                String(expanded)
            );
        }
    }

    function setExpanded(value) {
        expanded = Boolean(value && screen());
        applyState();
    }

    function removeToggle() {
        if (toggle) toggle.remove();
        toggle = null;
    }

    function createToggle() {

        if (toggle) return;

        toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'ppws-pg-toggle';

        toggle.addEventListener('click', () => {
            setExpanded(!expanded);
        });

        document.body.appendChild(toggle);
    }

    render = function() {

        originalRender();

        if (!modes.has(page)) {

            expanded = false;
            removeToggle();
            applyState();
            return;
        }

        if (page !== 7) {

            tv = page === 1
                ? 'Putra'
                : page === 2
                    ? 'Putri'
                    : 'Semua';

            const cards = app.querySelectorAll(
                ':scope > .groupcard, :scope > .split'
            );

            if (cards.length) {

                cards[0].insertAdjacentHTML(
                    'beforebegin',
                    tvScreen()
                );

                cards.forEach(card => card.remove());

            } else {

                app.insertAdjacentHTML(
                    'beforeend',
                    tvScreen()
                );
            }
        }

        const panel = screen();

        if (panel) {

            panel.querySelectorAll('.tvexit')
                .forEach(button => {
                    button.textContent = 'Perbesar';
                });
        }

        createToggle();
        applyState();
    };

    go = function(index) {

        if (index < 0 || index > 7) return;

        setExpanded(false);
        removeToggle();

        expanded = modes.has(Number(index));

        originalGo(index);

        applyState();
    };

    fullscreen = function() {
        setExpanded(!expanded);
    };

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape' && expanded) {
            setExpanded(false);
        }
    });

    window.addEventListener('pagehide', () => {
        setExpanded(false);
    });

    function refineSidebar() {

        const sidebar = document.getElementById('sidebar');

        if (!sidebar) return;

        sidebar.querySelectorAll('details > summary')
            .forEach(summary => {

                const old = summary.querySelector('span');

                if (old) old.remove();

                const arrow = document.createElement('span');

                arrow.className = 'ppws-pg-chevron';
                arrow.setAttribute('aria-hidden','true');

                arrow.innerHTML = `
                    <svg viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="2"
                         stroke-linecap="round"
                         stroke-linejoin="round">
                        <path d="m6 9 6 6 6-6"/>
                    </svg>`;

                summary.appendChild(arrow);
            });

        const logout = [...document.querySelectorAll(
            'header button, header a'
        )].find(el =>
            el.textContent.trim() === 'Keluar'
        );

        if (logout) {

            const wrapper = document.createElement('div');

            wrapper.className = 'ppws-pg-logout-wrap';

            logout.className = 'ppws-pg-logout';

            wrapper.appendChild(logout);

            const footer = sidebar.querySelector('.sidefoot');

            if (footer) {
                footer.before(wrapper);
            } else {
                sidebar.appendChild(wrapper);
            }
        }
    }

    refineSidebar();

    expanded = modes.has(page);

    render();

})();

/* PPWS-FE18.5 END */
