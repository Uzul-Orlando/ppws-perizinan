scan.onkeydown=e=>{if(e.key==='Enter'){msg.textContent='Input diterima ('+scan.value.length+' karakter). Belum divalidasi server.';scan.value='';}}
;
function demo(s){document.getElementById("feedback").textContent=s;}