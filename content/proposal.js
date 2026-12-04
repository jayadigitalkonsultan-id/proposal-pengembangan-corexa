const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('#main-nav');
// The local workspace has the client copy. Hosted pages use the public PDF.
if(location.protocol==='file:'){
 const signedForm='artifacts/Form-Konfirmasi-PT-CorExa-Tertandatangani.pdf';
 for(const link of document.querySelectorAll('a[download][href="Lembar-Persetujuan-CorExa.pdf"]')){
  link.href=signedForm;
 }
}
menu?.addEventListener('click',()=>{
 const open=menu.getAttribute('aria-expanded')!=='true';
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi');
 nav.classList.toggle('is-open',open);
});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
 nav.classList.remove('is-open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Buka navigasi');
}));
document.querySelectorAll('[data-print]').forEach(button=>button.addEventListener('click',()=>window.print()));
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 let count=0;
 document.querySelectorAll('.scope-row').forEach(row=>{row.hidden=filter!=='all'&&row.dataset.category!==filter;if(!row.hidden)count++;});
 document.querySelector('.scope-count').textContent=`${count} kebutuhan`;
}));
function revealHash(){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target?.matches('details'))target.open=true;}
document.querySelectorAll('[data-open-detail]').forEach(link=>link.addEventListener('click',()=>{const target=document.getElementById(link.hash.slice(1));if(target?.matches('details'))target.open=true;}));
window.addEventListener('hashchange',revealHash);revealHash();
let printState=[];
window.addEventListener('beforeprint',()=>{printState=[...document.querySelectorAll('details')].map(item=>[item,item.open]);printState.forEach(([item])=>item.open=true);});
window.addEventListener('afterprint',()=>printState.forEach(([item,open])=>item.open=open));

const systemCopy={
 sesi:['Sesi berlanjut. Waktu tetap konsisten.','Pemulihan percobaan yang sama dengan durasi 100 menit berbasis server.'],
 jawaban:['Jawaban tersimpan. Riwayat dapat ditelusuri.','Status simpan terkonfirmasi, kontrol revisi, dan sinkronisasi setelah gangguan.'],
 penilaian:['Kunci sesuai. Hasil dapat diverifikasi.','Pilihan peserta, bobot, dan versi kunci menjadi dasar pemeriksaan nilai akhir.']
};
const systemTabs=[...document.querySelectorAll('[data-system]')];
function chooseSystem(button){
 const key=button.dataset.system;const art=document.querySelector('.editorial-art');if(!art)return;
 art.dataset.focus=key;
 systemTabs.forEach(tab=>{const active=tab===button;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
 const panel=document.querySelector('#diagram-description');panel.setAttribute('aria-labelledby',button.id);
 panel.querySelector('strong').textContent=systemCopy[key][0];panel.querySelector('p').textContent=systemCopy[key][1];
}
systemTabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>chooseSystem(tab));
 tab.addEventListener('keydown',event=>{
  const shifts={ArrowRight:1,ArrowLeft:-1,Home:-index,End:systemTabs.length-1-index};
  if(!(event.key in shifts))return;
  event.preventDefault();const target=systemTabs[(index+shifts[event.key]+systemTabs.length)%systemTabs.length];chooseSystem(target);target.focus();
 });
});
const progress=document.querySelector('.reading-progress');
const sectionLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')].map(link=>({link,target:document.getElementById(link.hash.slice(1))})).filter(item=>item.target);
let scrollQueued=false;
function updateReading(){
 scrollQueued=false;
 if(progress){const range=document.documentElement.scrollHeight-innerHeight;progress.style.width=`${range>0?Math.min(100,Math.max(0,scrollY/range*100)):0}%`;}
 let current=null;for(const item of sectionLinks)if(item.target.getBoundingClientRect().top<=180)current=item;
 for(const item of sectionLinks){const active=item===current;item.link.classList.toggle('is-current',active);if(active)item.link.setAttribute('aria-current','location');else item.link.removeAttribute('aria-current');}
}
window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateReading);}},{passive:true});
window.addEventListener('resize',updateReading);updateReading();
