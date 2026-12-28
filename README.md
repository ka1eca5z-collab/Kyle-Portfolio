# Kyle Studio · Portfolio V9.1 (TomatoGuard release)

Official source for the latest engineering portfolio of Kyle Lim You Chao, a Nanyang Polytechnic AI & Data Engineering student.

**Live site**: https://ka1eca5z-collab.github.io/Kyle-Portfolio/

## Selected projects

| Page | What is real | What is illustrative / synthetic |
|---|---|---|
| TomatoGuard | Actual trained scratch CNN A checkpoint, original experimental figures, TensorFlow.js inference and Keras/Streamlit inference | In-browser example is a crop of original evidence, not an independent validation sample |
| FORMA | Original AWS EC2, S3 and CloudWatch screenshots; original school storefront evidence | Redesigned product experience, presented as a later conceptual/frontend improvement |
| ATLAS | Actual SQL coursework Workbench/Colab screenshots | Interactive dashboard data is synthetic, not school records |
| SIGNAL | Functional client-side transaction demonstrator | Sample transactions are simulated |
| PIXELLAB | Functional in-browser image processing exercise | Not a hosted CV training service |

Original Nesso, MarketLens, TradeLab work remains linked from **Earlier Work**. This is retained as separate original coursework rather than claiming each was redeveloped in V9.1.

## TomatoGuard model

Original real `.keras` model and `class_names.json` were supplied in the student's `TomatoGuard_model_and_evidence.zip`. All browser weight tensors were extracted from that checkpoint and match it bit-for-bit (float32). Visit `projects/tomatoguard/`, click **Try a real example**, then **Analyse leaf**. Or upload a photo. The classifier executes in the browser via TensorFlow.js, using an external open-source runtime CDN. Photos are not sent to an inference server.

**Caveat**: Browser execution and mobile performance must be checked on the live URL (local Chromium automation was blocked by the execution environment). The model was independently smoke-tested with the original Keras checkpoint; its historical evaluation figures were not recalculated. See `projects/tomatoguard/MODEL_VERIFICATION.md`.

## Deploy

GitHub Pages deploys `main` using `.github/workflows/pages.yml` once Pages source is set to **GitHub Actions**. Direct `file://` opening is insufficient for the classifier because browsers block `fetch()` for model assets on local file origins.

## Smoke tests

```bash
node --check script.js
node --check effects.js
node --check projects/tomatoguard/classifier.js
python projects/tomatoguard/test_inference.py
python projects/schools/scripts/validate.py
```

All original school screenshots are labeled as such. The site deliberately does not claim new cloud deployment, original ownership of public datasets, calibrated diagnosis, or new training results.
