(()=>{'use strict';
const range=document.getElementById('compareRange'),widget=document.getElementById('compareWidget');
if(range&&widget){const update=()=>widget.style.setProperty('--split',range.value+'%');range.addEventListener('input',update);update();}
const cards=[...document.querySelectorAll('.original-proof-grid .proof-card')];
const dlg=document.getElementById('evidenceLightbox'),full=document.getElementById('evidenceFull'),descr=document.getElementById('evidenceText'),link=document.getElementById('evidenceOriginalLink');
async function openImage(card){const img=card.querySelector('img'),src=img.getAttribute('src');full.alt=img.alt;descr.textContent=card.querySelector('figcaption').textContent.trim().replace(/\s+/g,' ');link.href=src;full.src=src;if(!dlg.open)dlg.showModal();
  // Crop browser chrome from the presentation preview, leaving the original available via the link.
  const photo=new Image();photo.decoding='async';photo.src=src;
  try {await photo.decode();if(!dlg.open)return;const canvas=document.createElement('canvas');
  const chrome=src.includes('original-storefront')?0.075:0.04;
  const y=Math.floor(photo.naturalHeight*chrome),h=photo.naturalHeight-y;
  canvas.width=photo.naturalWidth;canvas.height=h;
  canvas.getContext('2d').drawImage(photo,0,y,photo.naturalWidth,h,0,0,canvas.width,h);
  full.src=canvas.toDataURL('image/webp',0.91);
  }catch(_){full.src=src;}
}
cards.forEach((card,i)=>{const btn=document.createElement('button');btn.type='button';btn.className='proof-open';btn.setAttribute('aria-label','View original AWS screenshot '+(i+1)+' in full-size viewer');btn.innerHTML='<span class="proof-view-label">VIEW SCREENSHOT +</span>';card.append(btn);btn.addEventListener('click',()=>openImage(card));});
document.getElementById('closeEvidence')?.addEventListener('click',()=>dlg.close());
dlg?.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
})();
