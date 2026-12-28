/* Same evidence-viewer interaction as Kitchenware Lab. Original image is preserved. */
(() => {
 "use strict";
 const viewer=document.getElementById("sqlEvidenceViewer");
 if(!viewer)return;
 const full=document.getElementById("sqlEvidenceImage"),caption=document.getElementById("sqlEvidenceCaption"),source=document.getElementById("sqlEvidenceSource"),close=document.getElementById("sqlEvidenceClose");
 let version=0;
 document.querySelectorAll(".academic-proof a").forEach((anchor,i)=>{
   anchor.setAttribute("aria-label","Open original SQL evidence image "+(i+1)+" in large viewer");
   anchor.addEventListener("click",async event=>{
     if(event.ctrlKey||event.metaKey||event.shiftKey||event.button!==0)return;
     event.preventDefault();
     const request=++version,url=anchor.getAttribute("href");
     const img=anchor.querySelector("img");
     full.src=url;full.alt=img?.alt||"Original SQL project evidence";
     caption.textContent=anchor.closest("figure")?.querySelector("figcaption")?.textContent.trim()||full.alt;
     source.href=url;
     if(!viewer.open)viewer.showModal();
     const raw=new Image();raw.decoding="async";raw.src=url;
     try {
       await raw.decode();if(!viewer.open||request!==version)return;
       // A small crop removes upper application chrome on the MySQL original.
       // Original evidence remains unchanged through "View untouched original".
       const top=url.includes("mysql-workbench")?.045:0;
       if(top){
         const cut=Math.round(raw.naturalHeight*top),canvas=document.createElement("canvas");
         canvas.width=raw.naturalWidth;canvas.height=raw.naturalHeight-cut;
         canvas.getContext("2d").drawImage(raw,0,cut,raw.naturalWidth,raw.naturalHeight-cut,0,0,canvas.width,canvas.height);
         full.src=canvas.toDataURL("image/webp",.93);
       }
     }catch(_){/* Fall back to unchanged source image. */}
   });
 });
 close.addEventListener("click",()=>viewer.close());
 viewer.addEventListener("click",event=>{if(event.target===viewer)viewer.close()});
 viewer.addEventListener("close",()=>{version++});
})();
