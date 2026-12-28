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


const system=document.getElementById('awsSystem'),title=document.getElementById('awsDetailTitle'),description=document.getElementById('awsDetailText'),kicker=document.getElementById('awsDetailKicker'),play=document.getElementById('playPipeline'),playLabel=document.getElementById('playPipelineText');
if(system&&title&&description&&kicker&&play&&playLabel){
const stages=[
["01 / BROWSER","A visitor opens the original kitchenware catalogue, which was served by an Amazon EC2-hosted web server."],
["02 / AMAZON EC2","An EC2 virtual machine hosted the original website files and served browser requests. Security groups controlled network access."],
["03 / AMAZON S3","The original product images were stored as S3 objects. Versioning preserved earlier versions when images were replaced."],
["04 / CLOUDWATCH","CloudWatch observed EC2 CPU utilization and idle-instance metrics through alarms. It monitored the server, rather than processing customer requests."]];
let timer=null,n=0;
const buttons=[...system.querySelectorAll('[data-aws]')];
function select(i){system.dataset.active=String(i);buttons.forEach(b=>{const active=Number(b.dataset.aws)===i;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});kicker.textContent='STAGE '+String(i+1).padStart(2,'0')+' / 04';title.textContent=stages[i][0];description.textContent=stages[i][1];}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}playLabel.textContent='▶ PLAY THE FLOW';play.setAttribute('aria-pressed','false');system.classList.remove('playing');}
buttons.forEach(b=>b.addEventListener('click',()=>{stop();select(Number(b.dataset.aws));}));
play.addEventListener('click',()=>{if(timer!==null){stop();return;}n=0;select(n);system.classList.add('playing');play.setAttribute('aria-pressed','true');playLabel.textContent='■ STOP WALKTHROUGH';timer=setInterval(()=>{n++;if(n>=4){stop();return;}select(n);},1900);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
}
})();
