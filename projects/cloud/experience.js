(()=>{'use strict';
const range=document.getElementById('compareRange'),widget=document.getElementById('compareWidget');
if(range&&widget){const update=()=>widget.style.setProperty('--split',range.value+'%');range.addEventListener('input',update);update();}
const cards=[...document.querySelectorAll('.original-proof-grid .proof-card')];
const dlg=document.getElementById('evidenceLightbox'),full=document.getElementById('evidenceFull'),descr=document.getElementById('evidenceText'),link=document.getElementById('evidenceOriginalLink');
function openImage(card){const img=card.querySelector('img');const src=img.getAttribute('src');full.src=src;full.alt=img.alt;descr.textContent=card.querySelector('figcaption').textContent.trim().replace(/\\s+/g,' ');link.href=src;if(!dlg.open)dlg.showModal();}
cards.forEach((card,i)=>{const btn=document.createElement('button');btn.type='button';btn.className='proof-open';btn.setAttribute('aria-label','View original AWS screenshot '+(i+1)+' in full-size viewer');btn.innerHTML='<span class="proof-view-label">VIEW SCREENSHOT +</span>';card.append(btn);btn.addEventListener('click',()=>openImage(card));});
document.getElementById('closeEvidence')?.addEventListener('click',()=>dlg.close());
dlg?.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
})();
