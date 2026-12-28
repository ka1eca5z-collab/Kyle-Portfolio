/* Interactive, educational view of TomatoGuard's selected scratch CNN.
   Diagram data are explanatory (tensor shapes & architecture), not captured activations. */
(() => {
  "use strict";
  const host=document.getElementById("cnnStages");
  if(!host)return;
  const stages=[
    {title:"RGB INPUT",shape:"160 × 160 × 3",kind:"input",name:"Start with a tomato-leaf photograph",
      explanation:"The browser resizes the image to 160 × 160 pixels, reads three RGB colour channels and scales the input to the range 0–1. The trained model receives this colour tensor, not a text label.",
      detail:"160 × 160 × 3 means 160 pixels high, 160 pixels wide, three colour values per pixel."},
    {title:"CONV BLOCK 1",shape:"80 × 80 × 32",kind:"conv",name:"Detect basic edges and visual textures",
      explanation:"32 learned 3 × 3 convolution filters scan the picture. Batch normalization stabilises their activations, ReLU keeps positive responses, and 2 × 2 max pooling halves the spatial dimensions.",
      detail:"Convolution preserves 160 × 160 here; pooling reduces it to 80 × 80 feature locations with 32 channels."},
    {title:"CONV BLOCK 2",shape:"40 × 40 × 64",kind:"conv",name:"Combine simple patterns into richer features",
      explanation:"64 convolution filters can learn combinations of earlier edges, colour shifts and leaf textures. Batch normalization → ReLU → max pooling repeats as in block one.",
      detail:"Feature depth increases to 64 channels while the 80 × 80 feature map shrinks to 40 × 40 after pooling."},
    {title:"CONV BLOCK 3",shape:"20 × 20 × 128",kind:"conv",name:"Build higher-level disease-pattern features",
      explanation:"128 filters combine responses from previous layers to represent richer local patterns. These are learned features; we cannot claim a particular filter uniquely represents one named disease.",
      detail:"A 40 × 40 spatial map is reduced to 20 × 20 after 2 × 2 max pooling."},
    {title:"CONV BLOCK 4",shape:"10 × 10 × 192",kind:"conv",name:"Refine deep visual features",
      explanation:"192 learned convolution filters operate over the smaller feature map. As before, batch normalization, ReLU and 2 × 2 max pooling follow the convolution.",
      detail:"The representation has 10 × 10 spatial locations and 192 channels."},
    {title:"GLOBAL AVG POOL",shape:"192 values",kind:"dense",name:"Summarise every channel into one number",
      explanation:"Global Average Pooling takes the mean of the 10 × 10 values in each of the 192 channels. The network gets a compact vector, avoiding a very large flatten-and-dense stage.",
      detail:"10 × 10 × 192 becomes a vector of length 192. This is not the same as max pooling."},
    {title:"DENSE + ReLU",shape:"128 values",kind:"dense",name:"Combine the learned features for classification",
      explanation:"A fully connected layer mixes the 192 pooled feature values to produce 128 hidden activations. ReLU applies a nonlinear threshold. The original Keras model also includes dropout, inactive during inference.",
      detail:"192 inputs connect to 128 hidden neurons; dropout (35%) was part of training."},
    {title:"SOFTMAX OUTPUT",shape:"10 scores",kind:"out",name:"Rank the ten tomato-leaf classes",
      explanation:"A dense output layer produces ten class scores, and softmax makes them non-negative and sum to 1. The highest-scoring class is the prediction, but softmax is NOT a calibrated certainty of correctness.",
      detail:"The ten classes include healthy, early blight, late blight and seven other PlantVillage tomato classes."}
  ];
  const detail=document.getElementById("cnnDetail");
  const out=document.getElementById("explodeOutput");
  const range=document.getElementById("explodeRange");
  const count=document.getElementById("cnnStageCounter");
  const play=document.getElementById("cnnPlay");
  const reset=document.getElementById("networkReset");
  if(!detail||!out||!range||!count||!play||!reset)return;
  let selected=0, timer=null;
  const buttons=stages.map((stage,i)=>{
    const b=document.createElement("button");
    b.type="button";b.className="cnn-stage";b.dataset.kind=stage.kind;
    b.setAttribute("aria-label",`Stage ${i+1}: ${stage.title}, output ${stage.shape}`);
    b.innerHTML=`<span class="cnn-stage-index">STAGE ${String(i+1).padStart(2,"0")}</span><span class="cnn-stage-visual" aria-hidden="true"><span class="cnn-stage-plane"></span></span><strong>${stage.title}</strong><small>${stage.shape}</small>`;
    b.addEventListener("click",()=>{stop();select(i)});
    host.append(b);return b;
  });
  function stop(){if(timer!==null){clearInterval(timer);timer=null}play.textContent="▶ FOLLOW A LEAF THROUGH THE CNN"}
  function select(i){
    selected=i;const stage=stages[i];
    buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
    detail.replaceChildren();
    const small=document.createElement("div");small.className="cnn-detail-kicker";small.textContent=`STAGE ${String(i+1).padStart(2,"0")} / 08  •  ${stage.title}  •  ${stage.shape}`;
    const heading=document.createElement("h3");heading.textContent=stage.name;
    const desc=document.createElement("p");desc.textContent=stage.explanation;
    const note=document.createElement("small");note.textContent=stage.detail;
    detail.append(small,heading,desc,note);
    if(stage.kind==="conv"){
      const blockIndex=i-1,spatial=[160,80,40,20][blockIndex],filters=[32,64,128,192][blockIndex];
      const ops=[
        {name:"01 / CONV2D",description:`The learned 3 × 3 filters slide across the ${spatial} × ${spatial} input map. With SAME padding, spatial height and width remain ${spatial} × ${spatial}; ${filters} channels are produced.`},
        {name:"02 / BATCH NORM",description:"For inference, batch normalization applies its saved moving statistics and learned gamma/beta values to each channel, stabilising feature magnitudes."},
        {name:"03 / ReLU",description:"The activation function ReLU outputs max(0, x): negative activations become zero, positive activations pass through. This adds nonlinearity, not more filter weights."},
        {name:"04 / MAX POOL",description:`The 2 × 2 max-pooling operation takes the maximum from each small region, reducing the spatial map to ${spatial/2} × ${spatial/2} while keeping ${filters} channels.`}
      ];
      const wrap=document.createElement("div");wrap.className="cnn-ops";
      const headline=document.createElement("span");headline.textContent="EXPLODE INSIDE THIS BLOCK · SELECT AN OPERATION";wrap.append(headline);
      const controls=document.createElement("div");controls.className="cnn-op-list";
      const operationNote=document.createElement("p");operationNote.className="cnn-op-note";
      for(const op of ops){const b=document.createElement("button");b.type="button";b.textContent=op.name;b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{controls.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));operationNote.textContent=op.description});controls.append(b)}
      wrap.append(controls,operationNote);detail.append(wrap);
      controls.firstElementChild.click();
    }
    count.textContent=`STAGE ${String(i+1).padStart(2,"0")} / 08`;
    const b=buttons[i],viewport=host.parentElement,limit=viewport.scrollLeft+viewport.clientWidth;
    if(b.offsetLeft+b.offsetWidth>limit||b.offsetLeft<viewport.scrollLeft){b.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"nearest",inline:"center"})}
  }
  range.addEventListener("input",()=>{host.style.setProperty("--explode",String(range.value));out.textContent=range.value+"%"});
  play.addEventListener("click",()=>{
    if(timer!==null){stop();return}
    select(0);play.textContent="Ⅱ PAUSE WALKTHROUGH";
    let i=0;
    timer=setInterval(()=>{i++;if(i>=stages.length){stop();return}select(i)},1350);
  });
  reset.addEventListener("click",()=>{stop();range.value=45;range.dispatchEvent(new Event("input"));select(0)});
  window.addEventListener("pagehide",stop);
  range.dispatchEvent(new Event("input"));
  select(0);
})();
