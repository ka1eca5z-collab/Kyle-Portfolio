# TomatoGuard AI — Keras-backed portfolio app

A polished **real-inference** Streamlit interface for the user's existing EGT215 TomatoGuard CNN. The UI does **not** simulate predictions or distribute a fabricated model.

## Run locally

```bash
cd projects/tomatoguard
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

Then visit the localhost URL from Streamlit. In its sidebar upload both:

- `tomatoguard_selected.keras` (the actual trained model)
- `class_names.json` (labels in exactly the trained order)

To obtain these, run the final export section of `TomatoGuard_EGT215_CNN_Colab_CHECKED.ipynb` in Google Colab and extract `TomatoGuard_model_and_evidence.zip`. Model training is not included in this portfolio archive and the weights **are not present**. They were not accessible in this session. Without them the interface will explicitly say it cannot infer.

## Technical details
- JPEG/PNG/WebP under 20 MB
- EXIF orientation correction, RGB, bilinear resize to 160 × 160
- float32 input range 0–255 (the exported original model handles its own normalization)
- Keras `load_model(..., compile=False, safe_mode=True)`
- Ordered labels checked against output dimension
- Actual softmax score plotting with CSV output; quality flags are heuristics, not OOD detection
- Handles malformed images, invalid labels, mismatching model output and non-softmax outputs

**Evidence:** previous user's results audit reports selected model A with 94.5149% test accuracy, macro-F1 91.5633% on 3,628 held-out controlled PlantVillage samples. These are not metrics newly measured by this app.

**Integrity:** AI-assisted implementation. Review, run and test before claiming independent authorship or deployment. Do not upload untrusted model files; a Keras model is executable software and should only come from your own training run.


## Assessment-ready materials (new)

`coursework/TomatoGuard_EGT215_Reproducible_Colab.ipynb`: original experiment notebook with a stronger deployment handoff.
`coursework/TomatoGuard_16_Slide_Presentation.pptx`: editable 16-slide deck with documented original metrics; fill in actual plots and group details.
`coursework/Original_Results_and_Rubric_Audit.docx`: previous measured evidence audit.
`coursework/PRESENTATION_CHECKLIST.md`: actual submission and demonstration checklist.
**These files do not constitute a new training run or guarantee a grade.**
