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

const system=document.getElementById('awsSystem'),detail=document.getElementById('awsDetail');
if(system&&detail){
 const steps=[
  ['01 / VISITOR','A visitor opens the kitchenware website. In the original course lab, the catalogue was served by a web server hosted on Amazon EC2.'],
  ['02 / AMAZON EC2','An EC2 virtual machine hosted the original website files and responded to browser requests. Security groups restricted which network connections could reach the instance.'],
  ['03 / AMAZON S3','The original catalogue stored its product images in S3 as objects. Versioning kept prior versions when an object was replaced. This is evidence of object storage, separate from EC2 compute.'],
  ['04 / CLOUDWATCH','CloudWatch monitored EC2 metrics and used alarms for high CPU utilization and an idle instance. Monitoring helped identify resource usage, not process purchases.']
 ];
 system.querySelectorAll('[data-aws]').forEach(button=>button.addEventListener('click',()=>{
  const i=Number(button.dataset.aws);
  system.querySelectorAll('[data-aws]').forEach(b=>{const chosen=b===button;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen))});
  detail.replaceChildren();
  const h=document.createElement('strong');h.textContent=steps[i][0];const p=document.createElement('p');p.textContent=steps[i][1];detail.append(h,p);
 }));
}
})();
