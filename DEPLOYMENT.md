# Publishing Kyle Studio Portfolio on GitHub

The site is static. **Publish the contents of this folder as the repository root**, not a second nested `kyle-studio-portfolio` folder.

1. Use your `ka1eca5z-collab/Kyle-Portfolio` repository (or a dedicated new public repository).
2. On your computer: extract the ZIP; in the `kyle-studio-portfolio` directory run:

```bash
git init
git branch -M main
git remote add origin https://github.com/ka1eca5z-collab/Kyle-Portfolio.git
# If the repository is already populated, CLONE it first and copy these files into the cloned directory.
git add .
git commit -m "Release Kyle Studio Portfolio with TomatoGuard assessment materials"
git push -u origin main
```

3. In GitHub **Settings → Pages**, choose **GitHub Actions** as the build/deploy source. The workflow is at `.github/workflows/pages.yml`.
4. Verify all five project pages, mobile nav, AWS comparison, original screenshot gallery, SQL dashboard, and TomatoGuard case study after deployment.
5. Enable a custom domain only after checking DNS and HTTPS.

## Separate inference app

`projects/tomatoguard/app.py` is **a Python Streamlit application**. GitHub Pages serves static files only and **cannot run Streamlit or TensorFlow**. Host the inference app separately (e.g. Streamlit Community Cloud), then add its public URL to the TomatoGuard project page. Upload *your genuine* model export and labels through the app, or configure your own model server. The deployed static site deliberately makes no predictions.

## Truth in claims

The ATLAS dashboard contains **synthetic data**; SQL evidence images are from original coursework. The FORMA frontend is a **redesign**, not a new AWS deployment; the original S3/EC2/CloudWatch images represent the school lab. TomatoGuard's previously documented evaluation (94.51% accuracy, 91.56% macro-F1) is not a newly trained result, and real-world validation is not established.

## Preflight tests

`node --check script.js`, `node --check effects.js`; `pytest -q projects/tomatoguard/test_inference.py`; `python projects/schools/scripts/validate.py`. Browser and mobile real-device testing remain required.
