# TomatoGuard AI · genuine inference

This project now bundles the original trained **scratch CNN A** checkpoint and exact label mapping from `TomatoGuard_model_and_evidence.zip`.

## Live classifier on GitHub Pages

Open `index.html` after GitHub Pages deployment, select **Try a real example** or choose a tomato leaf photo, then press **Analyse leaf**. The model runs locally in the browser via TensorFlow.js using weights exported from the original Keras checkpoint. No server-side prediction API is used. The first run requires an internet connection to download the open-source TensorFlow.js runtime. The original 160×160 Keras input Rescaling layer is implemented by dividing RGB pixels by 255 on the client. Model values are never fabricated.

The real model consists of four Conv2D → BatchNorm → ReLU → MaxPool blocks, GlobalAveragePooling2D and a two-layer dense classifier. Inference-only weights are stored under `web-model/weights.bin`, with shapes and SHA-256 digest in `web-model/manifest.json`. Client-side image resize and backend numerical differences can produce small variations versus Colab.

## Run original Keras checkpoint locally

From this folder:

```bash
python -m pip install -r requirements.txt
streamlit run app.py
```

The Streamlit app automatically loads `models/tomatoguard_selected.keras` and `models/class_names.json`. There is no need to upload the model file manually. The actual model is deliberately included in the full project ZIP. These files are code artifacts from the author's training run and should not be loaded from unknown sources.

## Experiments, provenance and safeguards

Original PlantVillage tomato subset; ten classes. Historical test accuracy 94.51%, macro-F1 91.56%, 3,628 test images. Grouped split based on approximate perceptual similarity, not a guaranteed distinct physical-leaf split. The original finished Colab run, not a newly trained run, supplies all reported results. The classifier is an educational prototype; softmax scores are not calibrated and field generalization is unverified. Misidentification is possible, including confident wrong answers for unrelated images.

Original evidence (as exported): `fig01_audit.png`, `fig03_lab_transfer.png`, `fig04_augmentation.png`, `fig05_learning_curves.png`, `fig06_test_confusion_matrix.png`, `fig07_correct_examples.png`, `fig08_errors.png`; reports and run metadata are included. See `coursework/` for notebook and slide materials. Sample leaf is cropped from one real test-evidence figure for illustration, not an additional independent metric.

**Attribution:** PlantVillage; Mohanty, Hughes and Salathé (2016), *Using Deep Learning for Image-Based Plant Disease Detection*. Verify dataset licences before distributing original training imagery.
