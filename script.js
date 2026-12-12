'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const cfg=window.AUREA_CONFIG||{};
const menu=$('.menu'), nav=$('#navlinks');
function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Open menu');}
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
window.matchMedia('(min-width: 761px)').addEventListener('change',closeMenu);
const params=new URLSearchParams(location.search);
function setupFilter(buttonSelector,itemSelector,buttonKey,itemKey,countId,word,initial){
 const buttons=$$(buttonSelector),items=$$(itemSelector),counter=$(countId);if(!buttons.length)return;
 function apply(filter){if(!buttons.some(b=>b.dataset[buttonKey]===filter))filter='All';buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[buttonKey]===filter)));let n=0;items.forEach(it=>{it.hidden=filter!=='All'&&it.dataset[itemKey]!==filter;if(!it.hidden)n++});if(counter)counter.textContent=`${n} ${word}${n===1?'':'s'}`;}
 buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset[buttonKey])));apply(initial||'All');
}
setupFilter('[data-filter]','.service-row','filter','category','#service-count','service',params.get('category'));
setupFilter('[data-gallery-filter]','.tile','galleryFilter','galleryCategory','#gallery-count','illustration');
const viewer=$('#viewer');let current=0,visible=[];
function showImage(index){if(!visible.length)return;current=(index+visible.length)%visible.length;const t=visible[current],img=$('#viewer-img');img.src=t.dataset.src;img.alt=$('img',t).alt;$('#viewer-caption').textContent=t.dataset.caption;$('#viewer-count').textContent=`${current+1} / ${visible.length}`;}
$$('.tile').forEach(t=>t.addEventListener('click',()=>{visible=$$('.tile').filter(x=>!x.hidden);showImage(visible.indexOf(t));viewer.showModal()}));
$('#prev')?.addEventListener('click',()=>showImage(current-1));$('#next')?.addEventListener('click',()=>showImage(current+1));
viewer?.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showImage(current-1)}if(e.key==='ArrowRight'){e.preventDefault();showImage(current+1)}});
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d)d.close()});$$('.close,[data-close]',d).forEach(b=>b.addEventListener('click',()=>d.close()))});
const notice=$('#notice'), noticeTitle=$('#notice-title'), noticeText=$('#notice-text');
function info(title,message){noticeTitle.textContent=title;noticeText.textContent=message;$('.dialog-actions',notice)?.remove();$('.preview-message',notice)?.remove();notice.showModal()}
const isPhone=n=>/^\+?[1-9]\d{7,14}$/.test(n||'');
$('#call')?.addEventListener('click',()=>{if(isPhone(cfg.phone))location.href=`tel:${cfg.phone}`;else info('Demo contact','No studio phone number is configured. A real client number can be added in config.js.')});
function safeHttps(u){try{const url=new URL(u);return url.protocol==='https:'?url.href:null}catch{return null}}
$('#instagram')?.addEventListener('click',()=>{const url=safeHttps(cfg.instagramUrl);if(url)window.open(url,'_blank','noopener,noreferrer');else info('Demo contact','No real studio Instagram profile is configured. Add an approved profile URL in config.js.')});
const maps=$('#maps');if(maps&&safeHttps(cfg.mapsUrl))maps.href=safeHttps(cfg.mapsUrl);
const form=$('#booking'),select=$('#service'),date=$('#date');
if(date){const now=new Date();date.min=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`}
if(select&&[...select.options].some(o=>o.value===params.get('service')))select.value=params.get('service');
if(form&&isPhone(cfg.whatsappNumber))$('#form-note').textContent='Your details will be used to prepare a WhatsApp enquiry. The studio must confirm availability separately.';
form?.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form);const name=String(data.get('name')||'').trim();if(!name){$('#name').setCustomValidity('Please enter your name.');$('#name').reportValidity();return}const service=String(data.get('service'));const msg=`Hello Auréa Beauty Studio,\nI would like to enquire about an appointment.\nName: ${name}\nService: ${service}\nPreferred date: ${data.get('date')||'Flexible'}\nPreferred time: ${data.get('time')||'Flexible'}${String(data.get('message')||'').trim()?'\nNotes: '+String(data.get('message')).trim():''}\nPlease confirm availability. Thank you!`;
 const live=isPhone(cfg.whatsappNumber);info('Review your enquiry',live?'Review the message and open WhatsApp to send it yourself.':'This is a demo. No salon recipient is configured. You can copy the message or open the WhatsApp share flow.');const preview=document.createElement('div');preview.className='preview-message';preview.textContent=msg;noticeText.after(preview);
 const actions=document.createElement('div');actions.className='dialog-actions';const open=document.createElement('a');open.className='btn';open.textContent=live?'Open WhatsApp ↗':'Open WhatsApp share ↗';open.href=`https://wa.me/${live?cfg.whatsappNumber.replace('+',''):''}?text=${encodeURIComponent(msg)}`;open.target='_blank';open.rel='noopener noreferrer';const copy=document.createElement('button');copy.className='btn outline';copy.type='button';copy.textContent='Copy message';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(msg);copy.textContent='Copied ✓'}catch{copy.textContent='Select and copy the text above'}});actions.append(open,copy);preview.after(actions);
});
$('#name')?.addEventListener('input',e=>e.target.setCustomValidity(''));
