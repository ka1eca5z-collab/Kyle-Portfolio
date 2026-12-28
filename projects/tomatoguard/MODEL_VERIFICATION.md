# Checkpoint validation — 10 tomato classes

**Source**: Original user-uploaded `TomatoGuard_model_and_evidence.zip`, selected trained checkpoint `tomatoguard_selected.keras`.

- The original model loads successfully under Keras 3 / Torch backend (`compile=False`, safe mode).
- Output shape verified: `(1, 10)`, softmax sums to 1.
- All 24 TensorFlow.js weight tensors exactly match the arrays extracted from the original checkpoint (float32 bit-for-bit).
- Exported browser weight SHA-256: `b1eaf28dcefb4c06fa49b5a8fc6a6b03057b92bbb120f23786fc645f8433b2d1`.
- An original example image (cropped from exported correct-predictions figure) was classified as **Late blight** with score **0.9448** under original Keras. This is a smoke test, not an additional independent accuracy measurement.
- Browser TensorFlow.js runtime execution has **not** been tested here: Chromium navigation to local HTTP is blocked by the environment administrator. The browser implementation should be checked on deployed GitHub Pages for numeric agreement with the original checkpoint.
- Original test metrics remain the Colab-exported evaluation, not a result measured by this conversion.
