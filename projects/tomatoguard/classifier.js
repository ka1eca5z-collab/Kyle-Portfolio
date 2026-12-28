/* TomatoGuard browser inference. Exact selected Keras weight tensors are exported
   from the user's own .keras checkpoint; TensorFlow.js executes the same Conv/BN/Pool network.
   Image preprocessing matches the Colab pipeline: RGB, 160x160, values 0..255 then /255.
   TensorFlow.js executes in this browser; images are not sent to a remote API. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const file = $('#file'), pick = $('#pick'), sample = $('#sample'), run = $('#run'), exportCsv = $('#exportCsv');
  const preview = $('#preview'), placeholder = $('#previewPlaceholder'), status = $('#status');
  const result = $('#result'), bars = $('#bars'), info = $('#fileInfo');
  let selectedImage = null, label = '', trainedModel = null, classNames = null, scores = null;
  const MAX_SIZE = 10 * 1024 * 1024;
  function update(msg, kind='info') { status.textContent = msg; status.dataset.kind = kind; }
  function pretty(s) { return s.replaceAll('_',' ').replace('Tomato___','').replace('Tomato__',''); }
  function img(src) { return new Promise((resolve,reject)=>{
    const i = new Image(); i.onload=()=>resolve(i); i.onerror=()=>reject(new Error('Could not decode the selected image.'));
    i.src=src;
  }); }
  function display(i, name) {
    selectedImage=i;label=name;preview.src=i.src;preview.hidden=false;placeholder.hidden=true;
    info.textContent=`${name} · ${i.naturalWidth} × ${i.naturalHeight}`;
    run.disabled=false;result.hidden=true;exportCsv.disabled=true;
    update('Image ready. Select “Analyse leaf” to run the real trained CNN.');
  }
  pick.addEventListener('click', ()=> file.click());
  file.addEventListener('change', async()=>{
    if(!file.files?.length) return;
    const f=file.files[0];
    if(f.size>MAX_SIZE || !['image/jpeg','image/png','image/webp'].includes(f.type)) {
      update('Choose a JPG, PNG, or WebP image smaller than 10 MB.','error');return;
    }
    const uri=URL.createObjectURL(f);
    try { const i=await img(uri);if(i.naturalWidth<64 || i.naturalHeight<64) throw new Error('Image is too small. Use a photo at least 64 × 64 pixels.');display(i,f.name); }
    catch(e){update(e.message,'error')} finally {setTimeout(()=> URL.revokeObjectURL(uri),3000)}
  });
  sample.addEventListener('click',async()=>{
    sample.disabled=true;try{display(await img('demo-leaf.webp'),'Example leaf · from original evidence (Late blight)');}
    catch(e){update(e.message,'error')}finally{sample.disabled=false}
  });
  async function loadScript(url){return new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=url;script.async=true;
    const timeout=setTimeout(()=>{script.remove();reject(new Error('ML library download timed out. Check your connection.'))},25000);
    script.onload=()=>{clearTimeout(timeout);resolve()};script.onerror=()=>{clearTimeout(timeout);reject(new Error('The ML library is unavailable. Check your connection.'))};document.head.append(script);
  })}
  async function ensureTF(){
    if(window.tf) return;
    try {await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js')}
    catch(e){await loadScript('https://unpkg.com/@tensorflow/tfjs@4.22.0/dist/tf.min.js')}
    if(!window.tf) throw new Error('TensorFlow.js did not initialize.');
    await window.tf.ready();
  }
  function buildModel(tf) {
    // In Keras, the first layer is Rescaling(1./255). This equivalent operation is
    // performed before creating the TensorFlow.js input tensor below.
    const m=tf.sequential();
    for(const [j,filters] of [32,64,128,192].entries()){
      m.add(tf.layers.conv2d({inputShape:j===0?[160,160,3]:undefined,filters,kernelSize:[3,3],strides:[1,1],padding:'same',useBias:false,activation:'linear'}));
      m.add(tf.layers.batchNormalization({axis:-1,epsilon:0.001,momentum:0.99}));
      m.add(tf.layers.activation({activation:'relu'}));
      m.add(tf.layers.maxPooling2d({poolSize:[2,2],strides:[2,2],padding:'valid'}));
    }
    m.add(tf.layers.globalAveragePooling2d({dataFormat:'channelsLast'}));
    m.add(tf.layers.dense({units:128,activation:'relu'}));
    // Dropout is inactive during inference; it has no weights.
    m.add(tf.layers.dense({units:10,activation:'softmax'}));
    return m;
  }
  async function fetchVerifiedFiles(){
    const [metaResp,weightsResp]=await Promise.all([fetch('web-model/manifest.json'),fetch('web-model/weights.bin')]);
    if(!metaResp.ok || !weightsResp.ok)throw new Error('Trained model files could not be downloaded from this site.');
    const [meta, buffer]=await Promise.all([metaResp.json(),weightsResp.arrayBuffer()]);
    if(meta.classes?.length!==10 || !Array.isArray(meta.weightTensors))throw new Error('Model manifest is invalid.');
    const last=meta.weightTensors.at(-1);if(buffer.byteLength !==last.offset+last.count*4)throw new Error('Model weights are incomplete.');
    if(window.crypto?.subtle){
      const digest=await crypto.subtle.digest('SHA-256',buffer);
      const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
      if(hex!==meta.weightsSha256)throw new Error('Model integrity check failed.');
    }
    return [meta,buffer];
  }
  async function ensureModel(){
    if(trainedModel)return;
    await ensureTF();
    const tf=window.tf;
    await tf.ready();
    if(tf.findBackend?.('webgl')){try{await tf.setBackend('webgl')}catch(_){/* CPU fallback */}}
    update('Loading and verifying original trained CNN weights…');
    const [meta,buffer]=await fetchVerifiedFiles();
    const model=buildModel(tf);
    // Keras exports weights in layer order. TensorFlow.js Model.getWeights()
    // can collect trainable and non-trainable parameters in a different order,
    // particularly the moving statistics of BatchNormalization layers.
    // Restore and validate each weighted layer independently instead.
    const groups=[];
    for(const spec of meta.weightTensors){
      let group=groups[groups.length-1];
      if(!group || group.name!==spec.layer){
        group={name:spec.layer,specs:[]};
        groups.push(group);
      }
      group.specs.push(spec);
    }
    const layers=model.layers.filter(layer=>layer.weights.length>0);
    if(layers.length!==groups.length){
      throw new Error(`Model layer count mismatch: ${layers.length} layers, ${groups.length} weight groups.`);
    }
    let restored=0;
    for(let i=0;i<layers.length;i++){
      const layer=layers[i], group=groups[i];
      const expectedShapes=layer.weights.map(weight=>weight.shape), actual=[];
      try{
        if(expectedShapes.length!==group.specs.length){
          throw new Error(`Layer ${i+1} (${group.name}) expects ${expectedShapes.length} weights; export has ${group.specs.length}.`);
        }
        for(let j=0;j<group.specs.length;j++){
          const spec=group.specs[j];
          if(expectedShapes[j].join(',')!==spec.shape.join(',')){
            throw new Error(`Layer ${i+1} (${group.name}) weight ${j+1} shape mismatch: expected [${expectedShapes[j]}], exported [${spec.shape}].`);
          }
          actual.push(tf.tensor(new Float32Array(buffer,spec.offset,spec.count),spec.shape,'float32'));
        }
        layer.setWeights(actual);
        restored+=actual.length;
      } finally {
        // The model owns its loaded variables; don't dispose weight tensors here.
        // Disposing LayerVariable reads can invalidate the CNN's kernels.
      }
    }
    if(restored!==meta.weightTensors.length){
      throw new Error('Incomplete model restoration.');
    }
    trainedModel=model; classNames=meta.classes;
  }
  function preparePixels(i){
    const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d',{willReadFrequently:true});
    if(!g)throw new Error('Canvas is unavailable.');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(i,0,0,160,160);
    const rgba=g.getImageData(0,0,160,160).data;
    const rgb=new Float32Array(160*160*3);let bright=0;
    for(let p=0,k=0;p<rgba.length;p+=4){const r=rgba[p],g=rgba[p+1],b=rgba[p+2];rgb[k++]=r/255;rgb[k++]=g/255;rgb[k++]=b/255;bright+=(r+g+b)/3}
    return {rgb,brightness:bright/(160*160)};
  }
  function showScores(values,brightness){
    const order=values.map((value,i)=>({value,name:classNames[i]})).sort((a,b)=>b.value-a.value);
    scores=order; const best=order[0], second=order[1];
    $('#topClass').textContent=pretty(best.name);$('#topScore').textContent=(100*best.value).toFixed(1)+'%';
    $('#reviewNote').textContent=best.value<.6 || best.value-second.value<.15 || brightness<42
      ? 'Review recommended: low model score, similar top classes or dark image. This is only a heuristic.'
      : 'The model strongly favours its top class on this image. A high softmax score is not proof of a correct diagnosis.';
    bars.replaceChildren();
    order.forEach(x=>{
      const line=document.createElement('div');line.className='scoreline';
      const header=document.createElement('div');header.className='scoretext';
      const name=document.createElement('span');name.textContent=pretty(x.name);
      const pct=document.createElement('strong');pct.textContent=(x.value*100).toFixed(2)+'%';
      header.append(name,pct);
      const track=document.createElement('div');track.className='scoretrack';
      const fill=document.createElement('div');fill.className='scorefill';fill.style.width=(x.value*100)+'%';track.append(fill);
      line.append(header,track);bars.append(line);
    });
    exportCsv.disabled=false;result.hidden=false;
    update(`Actual CNN inference completed using ${window.tf.getBackend()} processing. Photo stays in this browser.`,'ok');
  }
  run.addEventListener('click',async()=>{
    if(!selectedImage)return;
    run.disabled=true;sample.disabled=true;pick.disabled=true;run.textContent='ANALYSING…';
    try{
      update('Preparing the classifier…');await ensureModel();
      const {rgb,brightness}=preparePixels(selectedImage);const tf=window.tf;
      update('Running inference locally in your browser…');
      const inputs=tf.tensor4d(rgb,[1,160,160,3]);
      let prediction;
      try{prediction=trainedModel.predict(inputs);const values=Array.from(await prediction.data());
        if(values.length!==10 || values.some(x=>!Number.isFinite(x)) || Math.abs(values.reduce((a,b)=>a+b,0)-1)>0.03)throw new Error('Model output validation failed.');
        showScores(values,brightness);
      } finally {prediction?.dispose();inputs.dispose()}
    } catch(e){update('Inference unavailable: '+e.message,'error');console.error(e)}
    finally{run.disabled=false;sample.disabled=false;pick.disabled=false;run.textContent='ANALYSE LEAF →'}
  });
  exportCsv.addEventListener('click',()=>{
    if(!scores)return;
    const data='class,model_score\n'+scores.map(x=>'"'+x.name.replaceAll('"','""')+'",'+x.value.toFixed(8)).join('\n');
    const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='tomatoguard-real-prediction.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
})();
