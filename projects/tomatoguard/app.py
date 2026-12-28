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
st.write('**Leaf intelligence. Evidence-first predictions.** A real ten-class tomato leaf CNN connected to the original trained TensorFlow/Keras checkpoint.')
st.markdown('<div class="note">Research prototype only. Scores are uncalibrated model outputs—not a diagnosis, disease severity, or a guarantee that the image shows a tomato leaf. Real-world field accuracy is unverified.</div>',unsafe_allow_html=True)
st.write('')

# The genuine trained checkpoint is now bundled with this project.
# Class labels and weights were verified against the original model export.
MODEL_PATH=Path(__file__).parent/'models'/'tomatoguard_selected.keras'
LABEL_PATH=Path(__file__).parent/'models'/'class_names.json'

with st.sidebar:
    st.header('01 / Verified model')
    st.caption('The selected original CNN and class mapping are packaged locally.')
    st.write('**Checkpoint:** `tomatoguard_selected.keras`')
    st.write('**Input:** 160 × 160 RGB, float32, 0–255')
    st.write('**Classes:** 10 PlantVillage tomato categories')
    st.write('**Selection:** scratch CNN A (historical validation macro-F1)')
    st.success('Checkpoint is included: no manual model upload necessary.')
    st.divider()
    st.caption('Scores are not calibrated diagnosis probabilities. File contents remain in the running app instance. Do not upload private imagery to an untrusted public deployment.')

@st.cache_resource(show_spinner='Loading the original trained CNN…')
def load_model(path: str):
    import tensorflow as tf
    return tf.keras.models.load_model(path,compile=False,safe_mode=True)

ready=False
try:
    labels=read_labels(LABEL_PATH.read_text(encoding='utf-8'))
    model=load_model(str(MODEL_PATH))
    outshape=model.output_shape
    if isinstance(outshape,list) or outshape[-1]!=len(labels):
        st.error('Checkpoint and label mapping do not match. Predictions disabled.')
    else:
        ready=True
        st.success('Original trained model loaded. Genuine inference is ready.')
except Exception as exc:
    st.error(f'Could not load the bundled checkpoint: {exc}')
    st.info('Install the requirements and launch with `streamlit run app.py` to enable this local demonstration.')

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
    elif upload:st.info('The image is ready, but the bundled checkpoint could not be loaded. See the error above.')
    else:st.caption('Select a photo to see the model prediction, all ten scores and an exportable CSV report.')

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
