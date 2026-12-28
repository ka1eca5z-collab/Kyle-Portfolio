from __future__ import annotations
from pathlib import Path
import json
import tempfile
import streamlit as st
import pandas as pd
from inference import prepare_image, read_labels, predict, pretty

st.set_page_config(page_title='TomatoGuard AI | Leaf Intelligence',page_icon='🍅',layout='wide')
st.markdown("""<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
html,body,[data-testid="stApp"]{background:#0b100f;color:#e9f5ee;font-family:'DM Sans',sans-serif}
h1,h2,h3{font-family:'Space Grotesk',sans-serif!important;letter-spacing:-.045em!important}
h1{font-size:clamp(2.6rem,5vw,5rem)!important;line-height:1.04!important}
[data-testid="stSidebar"]{background:#121d19}
[data-testid="stMetric"]{background:#16211d;padding:16px 20px;border:1px solid #30463c;border-radius:14px}
.stButton>button{border-radius:30px;background:#b8f485;color:#102111;border:none;font-weight:700}
[data-testid="stFileUploader"]{border:1px dashed #487159;border-radius:14px;padding:8px}
.note{font-size:.85rem;color:#a2baa9;border:1px solid #344c3d;padding:12px 16px;border-radius:12px}
.eyebrow{color:#b8f485;letter-spacing:.18em;font-size:12px;font-weight:700}
</style>""",unsafe_allow_html=True)

st.markdown('<div class="eyebrow">ENGINEERING / COMPUTER VISION / 2026</div>',unsafe_allow_html=True)
st.title('TomatoGuard AI 🍅')
st.write('**Leaf intelligence. Evidence-first predictions.** A real 10-class tomato leaf CNN inference interface, connected to your exported TensorFlow/Keras model.')
st.markdown('<div class="note">Research prototype only. Scores are uncalibrated model outputs—not a diagnosis, disease severity, or a guarantee that the image shows a tomato leaf. Real-world field accuracy is unverified.</div>',unsafe_allow_html=True)
st.write('')

with st.sidebar:
    st.header('01 / Model setup')
    st.caption('No fake predictions. Load the model you trained in Colab.')
    model_file=st.file_uploader('Trained model (.keras)',type=['keras'])
    names_file=st.file_uploader('Ordered classes (class_names.json)',type=['json'])
    st.info('In Colab, run the final export cell and download **TomatoGuard_model_and_evidence.zip**. Extract tomatoguard_selected.keras and class_names.json.')
    st.divider()
    st.write('**Expected configuration**')
    st.write('160 × 160 RGB • 10 classes • Keras softmax')
    st.write('Original network contains input normalization; do not normalize images again.')

@st.cache_resource(show_spinner='Loading your exported CNN…')
def load_model(blob):
    import tensorflow as tf
    # Keras uses filename extension to infer format; a temporary local file is needed.
    with tempfile.TemporaryDirectory() as d:
        f=Path(d)/'model.keras';f.write_bytes(blob)
        return tf.keras.models.load_model(f,compile=False,safe_mode=True)

ready=False
if model_file and names_file:
    try:
        labels=read_labels(names_file.getvalue().decode('utf-8'))
        if len(labels)!=10: st.warning('This project expects 10 tomato categories. Verify your label export.')
        model=load_model(model_file.getvalue())
        outshape=model.output_shape
        if isinstance(outshape,list) or outshape[-1]!=len(labels):
            st.error('Model output shape and class count do not match. Predictions disabled.')
        else: ready=True;st.success('Model loaded and class mapping verified. Ready for genuine inference.')
    except Exception as exc:st.error(f'Could not load model: {exc}')
else:st.warning('Model not connected yet. Upload BOTH exported files in the sidebar to enable predictions.')

left,right=st.columns([1.06,.94],gap='large')
with left:
    st.subheader('02 / Inspect a leaf')
    upload=st.file_uploader('Choose a tomato leaf photograph',type=['jpg','jpeg','png','webp'],key='leaf')
    if upload:
        try:
            original,batch,brightness=prepare_image(upload.getvalue())
            st.image(original,caption='Original uploaded image',use_container_width=True)
            st.caption(f'Input converted to 160×160 RGB • Brightness mean {brightness:.0f}/255 • Source {original.width}×{original.height}')
        except ValueError as exc:
            st.error(str(exc));upload=None
    else:st.info('For the best demonstration, choose one sharp image of a single tomato leaf against an uncluttered background. JPEG, PNG or WEBP up to 20 MB.')
with right:
    st.subheader('03 / Model inference')
    if upload and ready:
        try:
            scores=predict(model,batch,labels)
            top_name,top_score=scores[0]
            st.metric('Top predicted class',pretty(top_name))
            st.metric('Softmax model score',f'{top_score:.1%}')
            if top_score<.6 or (len(scores)>1 and (top_score-scores[1][1])<.15) or brightness<42:
                st.warning('Review recommended: low model score, small class margin or dark image. Not an out-of-distribution detector.')
            st.write('**All class scores**')
            chart=pd.DataFrame({'Class':[pretty(x) for x,_ in scores],'Model score':[y for _,y in scores]})
            st.bar_chart(chart.set_index('Class'),horizontal=True,color='#b8f485')
            st.download_button('Download prediction report',data=chart.to_csv(index=False),file_name='tomatoguard_prediction.csv',mime='text/csv')
        except Exception as exc:st.error(f'Inference failed: {exc}')
    elif upload:st.info('Your image is ready, but inference requires the original trained .keras file and its matching class_names.json.')
    else:st.caption('The top class, all ten scores and an exportable CSV report appear here once a model and photo are provided.')

st.divider()
a,b,c=st.columns(3)
a.metric('Supported tomato classes','10')
b.metric('Original held-out accuracy','94.51%')
c.metric('Original test samples','3,628')
st.caption('Performance figures are taken from a previously completed TomatoGuard results audit (original PlantVillage test split), not re-measured by this standalone application. Macro-F1: 91.56%. Real-world accuracy may be lower.')
with st.expander('Model provenance and limitations'):
    st.markdown("""- **Source dataset:** PlantVillage, ten tomato classes.
- **Model selection:** original audit identifies baseline CNN A as validation-selected.
- **Preprocessing:** resize uploaded RGB image to 160×160, float32 values 0–255. Saved model handles its own normalization.
- **Privacy:** the uploaded files are processed in the local Streamlit process, not sent to a third-party inference API by this app. If deployed to a remote host, files pass through that host.
- **Interpretation:** model scores are not calibrated probabilities or medical/agronomic diagnosis. An unrelated image can receive a high score.
- **Attribution:** Mohanty, Hughes & Salathé (2016), PlantVillage: https://github.com/spMohanty/PlantVillage-Dataset""")
