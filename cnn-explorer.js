/* TomatoGuard CNN explorer: exploded internal operations, not exploding cards.
   Visuals are explanatory diagrams based on original architecture, never actual activations. */
(() => {
  "use strict";
  const root=document.getElementById("cnnExplorer");
  if (!root) return;
  const $=id=>document.getElementById(id);
  const els={
    nav:$("cnnStages"),visual:$("cnnVisual"),parts:$("cnnParts"),
    range:$("explodeRange"),rangeOutput:$("explodeOutput"),play:$("cnnPlay"),reset:$("networkReset"),
    previous:$("cnnPrev"),next:$("cnnNext"),counter:$("cnnStageCounter"),tag:$("cnnStageTag"),
    title:$("cnnStageTitle"),summary:$("cnnStageSummary"),tensorIn:$("cnnTensorIn"),
    tensorOut:$("cnnTensorOut"),fraction:$("cnnPartFraction"),opName:$("cnnOperationName"),
    opText:$("cnnOperationText"),opFact:$("cnnOperationFact"),sceneType:$("cnnSceneType")
  };
  if(Object.values(els).some(el=>!el))return;
  const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stages=[
   {short:"INPUT",title:"RGB INPUT",type:"COLOUR CHANNELS",tag:"INPUT",input:"Tomato leaf photograph",output:"160 × 160 × 3",heading:"Turn a photograph into numbers",summary:"The model reads three colour channels from a 160 × 160 image. These illustrated panels represent RGB colour planes, not actual extracted channel images.",
    parts:[
     {name:"RED CHANNEL",abbr:"R",kind:"image",tone:"red",body:"Each pixel has a red-channel value. Together with green and blue, it contributes to the 160 × 160 × 3 input tensor.",fact:"Shape of each channel: 160 × 160; three channels together: 160 × 160 × 3."},
     {name:"GREEN CHANNEL",abbr:"G",kind:"image",tone:"green",body:"The green channel carries one colour value per pixel. The CNN combines colour and spatial information across all channels.",fact:"The displayed leaf is an illustrative input, not a rendered internal feature map."},
     {name:"BLUE CHANNEL",abbr:"B",kind:"image",tone:"blue",body:"The blue channel completes the input RGB tensor. Pixel values are scaled to the range 0–1 before model inference.",fact:"No class label or prediction is supplied to the CNN at this stage."}
    ]},
   ...[
    {n:1,spatial:160,inDepth:3,filters:32,out:80,heading:"Find edges and fine textures",summary:"The first block learns local visual features. Its four real operations transform a 160 × 160 RGB input into 32 smaller feature maps."},
    {n:2,spatial:80,inDepth:32,filters:64,out:40,heading:"Combine the earlier patterns",summary:"A deeper bank of 64 filters builds combinations of basic edges, colour contrasts and leaf textures."},
    {n:3,spatial:40,inDepth:64,filters:128,out:20,heading:"Learn richer local patterns",summary:"128 filters combine previous feature responses. No single filter can automatically be labelled as one particular disease."},
    {n:4,spatial:20,inDepth:128,filters:192,out:10,heading:"Compress into deep features",summary:"The fourth block forms 192 channels before max pooling leaves a compact 10 × 10 spatial grid."}
   ].map((b)=>({
    short:"CONV "+b.n,title:"CONV BLOCK "+b.n,type:"FOUR INTERNAL OPERATIONS",tag:"FEATURE EXTRACTION",
    input:b.spatial+" × "+b.spatial+" × "+b.inDepth,
    output:b.out+" × "+b.out+" × "+b.filters,
    heading:b.heading,summary:b.summary,
    parts:[
      {name:"CONVOLUTION",abbr:"3×3",kind:"kernel",tone:"lime",body:b.filters+" learned 3 × 3 filters slide over the "+b.spatial+" × "+b.spatial+" input. With SAME padding, the spatial dimensions stay unchanged at this step.",fact:"After Conv2D: "+b.spatial+" × "+b.spatial+" × "+b.filters+"."},
      {name:"BATCH NORMALIZATION",abbr:"BN",kind:"bars",tone:"mint",body:"Batch normalization adjusts activation scales using learned parameters and the saved training statistics. It does not change the tensor dimensions.",fact:"Shape remains "+b.spatial+" × "+b.spatial+" × "+b.filters+"."},
      {name:"RELU ACTIVATION",abbr:"ReLU",kind:"relu",tone:"gold",body:"ReLU applies max(0, x). Negative activations become zero while positive activations remain, adding nonlinearity.",fact:"Shape remains "+b.spatial+" × "+b.spatial+" × "+b.filters+"."},
      {name:"MAX POOLING",abbr:"2×2",kind:"pool",tone:"blue",body:"2 × 2 max pooling keeps the largest value from each local window. It halves width and height without changing channel count.",fact:"After max pooling: "+b.out+" × "+b.out+" × "+b.filters+"."}
    ]})),
   {short:"GAP",title:"GLOBAL AVG POOL",type:"SPATIAL REDUCTION",tag:"FEATURE COMPRESSION",
    input:"10 × 10 × 192",output:"192 values",heading:"Summarise the feature maps",
    summary:"Global Average Pooling collapses the 10 × 10 spatial map in each channel to a single mean value, producing 192 numbers.",
    parts:[
      {name:"FEATURE MAPS",abbr:"10×10",kind:"kernel",tone:"lime",body:"The last convolutional block outputs 192 separate 10 × 10 feature maps. This illustration displays only a schematic sample.",fact:"Input shape: 10 × 10 × 192."},
      {name:"SPATIAL MEAN",abbr:"AVG",kind:"pool",tone:"mint",body:"For each channel, add its 100 spatial values and divide by 100. Do this independently for all 192 channels.",fact:"One number is produced per feature map."},
      {name:"FEATURE VECTOR",abbr:"192",kind:"bars",tone:"gold",body:"The 192 mean values form a compact feature vector for the classification head.",fact:"Output shape: 192 values."}
    ]},
   {short:"DENSE",title:"DENSE + RELU",type:"FULLY CONNECTED",tag:"CLASSIFICATION HEAD",
    input:"192 values",output:"128 values",heading:"Combine the learned features",
    summary:"A dense layer mixes all 192 pooled features into 128 hidden units, then ReLU applies nonlinearity. Dropout was used in training and is inactive for inference.",
    parts:[
      {name:"POOLED FEATURES",abbr:"192",kind:"bars",tone:"lime",body:"The fully connected layer receives the 192-element vector from Global Average Pooling.",fact:"192 input values."},
      {name:"DENSE WEIGHTS",abbr:"W·x",kind:"network",tone:"mint",body:"Each dense unit learns weighted combinations of the pooled features plus a bias.",fact:"128 hidden outputs are computed."},
      {name:"RELU + DROPOUT",abbr:"128",kind:"relu",tone:"gold",body:"ReLU clips negative responses to zero. The model's dropout (35%) was active during training, but not during inference.",fact:"Output shape: 128 values."}
    ]},
   {short:"OUTPUT",title:"SOFTMAX OUTPUT",type:"TEN-CLASS OUTPUT",tag:"CLASS SCORES",
    input:"128 values",output:"10 scores",heading:"Rank ten tomato-leaf classes",
    summary:"A final dense layer outputs ten logits; softmax turns them into nonnegative scores summing to 1. These scores are not calibrated diagnostic certainty.",
    parts:[
      {name:"HIDDEN FEATURES",abbr:"128",kind:"bars",tone:"lime",body:"The model receives 128 hidden activations from the previous dense layer.",fact:"128 values enter the final layer."},
      {name:"CLASS LOGITS",abbr:"10",kind:"network",tone:"mint",body:"The final dense layer calculates one raw score (logit) for each of the ten classes.",fact:"Ten raw scores are generated."},
      {name:"SOFTMAX",abbr:"Σ=1",kind:"scores",tone:"gold",body:"Softmax turns ten logits into class scores whose sum is 1. The highest-ranked class becomes the prediction.",fact:"High softmax scores are not proof a prediction is correct."}
    ]}
  ];
  const visualHTML=(part)=> {
    if(part.kind==="image")return '<img class="cnn-v2-leaf" src="projects/tomatoguard/demo-leaf.webp" alt="" loading="lazy">';
    if(part.kind==="kernel")return '<span class="cnn-v2-kernel">'+Array.from({length:9},(_,i)=>'<i'+(i===4?' class="hot"':'')+'></i>').join('')+'</span>';
    if(part.kind==="bars")return '<span class="cnn-v2-bars">'+[16,33,47,27,40].map(h=>'<i style="--h:'+h+'px"></i>').join('')+'</span>';
    if(part.kind==="relu")return '<svg class="cnn-v2-plot" viewBox="0 0 100 74" fill="none" aria-hidden="true"><path d="M10 4V65H94" stroke="currentColor" opacity=".5" stroke-width="2"/><path d="M12 64H47L85 11" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if(part.kind==="pool")return '<span class="cnn-v2-pool"><i></i><i></i><i></i><i class="hot"></i></span>';
    if(part.kind==="network")return '<svg class="cnn-v2-plot" viewBox="0 0 100 74" fill="none" aria-hidden="true"><path d="M20 12 75 12M20 12 75 37M20 12 75 62M20 37 75 12M20 37 75 37M20 37 75 62M20 62 75 12M20 62 75 37M20 62 75 62" stroke="currentColor" opacity=".33"/><g fill="currentColor"><circle cx="20" cy="12" r="5"/><circle cx="20" cy="37" r="5"/><circle cx="20" cy="62" r="5"/><circle cx="75" cy="12" r="5"/><circle cx="75" cy="37" r="5"/><circle cx="75" cy="62" r="5"/></g></svg>';
    if(part.kind==="scores")return '<span class="cnn-v2-score-bars">'+[35,18,41,24,55].map(h=>'<i style="--h:'+h+'px"></i>').join('')+'</span>';
    return '';
  };
  let selected=1, selectedPart=0, playback=null, resizeFrame=0;
  const controls=[];
  for(let i=0;i<stages.length;i++){
    const b=document.createElement("button");
    b.type="button";b.className="cnn-v2-step";b.setAttribute("aria-label","Stage "+(i+1)+": "+stages[i].title);
    b.innerHTML='<span>'+String(i+1).padStart(2,"0")+'</span><strong>'+stages[i].short+'</strong>';
    b.addEventListener("click",()=>{stop();showStage(i);});
    els.nav.append(b);controls.push(b);
  }
  function stop(){
    if(playback!==null){clearInterval(playback);playback=null;}
    els.play.textContent="▶ WALK THROUGH THE MODEL";
    els.play.setAttribute("aria-pressed","false");
  }
  function showPart(i){
    const stage=stages[selected],part=stage.parts[i];if(!part)return;
    selectedPart=i;
    els.opName.textContent=String(i+1).padStart(2,"0")+" / "+part.name;
    els.opText.textContent=part.body;
    els.opFact.textContent=part.fact;
    els.fraction.textContent=String(i+1).padStart(2,"0")+" / "+String(stage.parts.length).padStart(2,"0");
    [...els.visual.querySelectorAll(".cnn-v2-slice")].forEach((button,j)=>{
      const active=j===i;button.classList.toggle("selected",active);button.setAttribute("aria-pressed",String(active));
    });
    [...els.parts.querySelectorAll(".cnn-v2-part")].forEach((button,j)=>{
      const active=j===i;button.classList.toggle("selected",active);button.setAttribute("aria-pressed",String(active));
    });
  }
  function spread(){
    const slices=[...els.visual.querySelectorAll(".cnn-v2-slice")];
    if(!slices.length)return;
    const sceneWidth=els.visual.clientWidth||650;
    const maxStep=Math.max(42,Math.min(162,(sceneWidth-168)/(slices.length-1)));
    const value=Number(els.range.value);
    const step=maxStep*value/100;
    const mid=(slices.length-1)/2;
    slices.forEach((slice,i)=>{
      const delta=i-mid;
      slice.style.setProperty("--shift-x",(delta*step).toFixed(2)+"px");
      slice.style.setProperty("--shift-y",(delta*-8).toFixed(2)+"px");
    });
    els.rangeOutput.textContent=value+"%";
  }
  function showStage(i){
    selected=Math.min(stages.length-1,Math.max(0,i));selectedPart=0;
    const stage=stages[selected];
    controls.forEach((b,j)=>{b.setAttribute("aria-pressed",String(j===selected));b.classList.toggle("selected",j===selected);});
    els.counter.textContent="STAGE "+String(selected+1).padStart(2,"0")+" / 08";
    els.title.textContent=stage.heading;els.summary.textContent=stage.summary;
    els.tag.textContent=stage.tag;els.tensorIn.textContent=stage.input;els.tensorOut.textContent=stage.output;
    els.sceneType.textContent=stage.type;
    els.visual.replaceChildren();els.parts.replaceChildren();
    const mid=(stage.parts.length-1)/2;
    stage.parts.forEach((part,j)=>{
      const slice=document.createElement("button");slice.type="button";
      slice.className="cnn-v2-slice";slice.dataset.tone=part.tone;
      slice.style.zIndex=String(j+2);
      slice.style.setProperty("--depth",String(j-mid));
      slice.setAttribute("aria-label",part.name+": "+part.body);
      slice.setAttribute("aria-pressed","false");
      slice.innerHTML='<span class="cnn-v2-slice-head">'+String(j+1).padStart(2,"0")+' / '+String(stage.parts.length).padStart(2,"0")+'</span><span class="cnn-v2-slice-art" aria-hidden="true">'+visualHTML(part)+'</span><strong>'+part.abbr+'</strong><small>'+part.name+'</small>';
      slice.addEventListener("click",()=>{stop();showPart(j);});
      els.visual.append(slice);
      const partButton=document.createElement("button");partButton.type="button";
      partButton.className="cnn-v2-part";partButton.textContent=String(j+1).padStart(2,"0")+" "+part.name;
      partButton.addEventListener("click",()=>{stop();showPart(j);});
      els.parts.append(partButton);
    });
    els.previous.disabled=selected===0;els.next.disabled=selected===7;
    showPart(0);
    spread();
    // Preserve the compact stage selector on small screens while changing the focus.
    const chosen=controls[selected];
    if(chosen&&els.nav.parentElement.scrollWidth>els.nav.parentElement.clientWidth){
      const strip=els.nav.parentElement;const stripBox=strip.getBoundingClientRect();const btnBox=chosen.getBoundingClientRect();const target=strip.scrollLeft+(btnBox.left-stripBox.left)+(btnBox.width-strip.clientWidth)/2;strip.scrollTo({left:Math.max(0,target),behavior:rm?"auto":"smooth"});
    }
  }
  els.range.addEventListener("input",spread);
  els.previous.addEventListener("click",()=>{stop();showStage(selected-1);});
  els.next.addEventListener("click",()=>{stop();showStage(selected+1);});
  els.play.addEventListener("click",()=>{
    if(playback!==null){stop();return;}
    showStage(0);els.play.textContent="Ⅱ PAUSE WALKTHROUGH";els.play.setAttribute("aria-pressed","true");
    let i=0;
    playback=setInterval(()=>{i++;if(i>=stages.length){stop();return;}showStage(i);},2550);
  });
  els.reset.addEventListener("click",()=>{stop();els.range.value="70";showStage(1);});
  els.nav.addEventListener("keydown",event=>{
    if(event.key!=="ArrowRight"&&event.key!=="ArrowLeft")return;
    event.preventDefault();stop();showStage(selected+(event.key==="ArrowRight"?1:-1));controls[selected].focus();
  });
  if(typeof ResizeObserver!=="undefined"){
    new ResizeObserver(()=>{if(resizeFrame)cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(spread);}).observe(els.visual);
  }else window.addEventListener("resize",spread,{passive:true});
  window.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  showStage(1);
})();