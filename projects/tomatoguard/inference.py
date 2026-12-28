"""TomatoGuard inference adapter for the original Colab Keras export.

The exported Keras model handles normalization internally. Do not rescale twice.
"""
from __future__ import annotations
import io
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, ImageStat

MAX_IMAGE_BYTES = 20 * 1024 * 1024
DEFAULT_SIZE = 160


def read_labels(value):
    """Read ordered class names exported with TomatoGuard."""
    data = json.loads(value) if isinstance(value, str) else value
    if isinstance(data, dict):
        if 'class_names' in data: data = data['class_names']
        elif all(str(k).isdigit() for k in data):
            data = [v for _,v in sorted(data.items(),key=lambda kv:int(kv[0]))]
        else: raise ValueError('JSON must be an ordered list or contain class_names.')
    if not isinstance(data,list) or not data or not all(isinstance(x,str) and x.strip() for x in data):
        raise ValueError('Class labels must be an ordered non-empty string list.')
    if len(set(data))!=len(data): raise ValueError('Duplicate labels found.')
    return data


def prepare_image(data, target=DEFAULT_SIZE):
    if not data or len(data)>MAX_IMAGE_BYTES: raise ValueError('Please upload a photo under 20 MB.')
    try:
        with Image.open(io.BytesIO(data)) as im:
            if im.format not in ('PNG','JPEG','WEBP'): raise ValueError('Supported formats: JPG, PNG, WEBP.')
            im=ImageOps.exif_transpose(im).convert('RGB')
            original=im.copy()
            arr=np.asarray(im.resize((target,target),Image.Resampling.BILINEAR),dtype=np.float32)
            gray=ImageStat.Stat(im.convert('L')).mean[0]
            return original,arr[None,...],float(gray)
    except (OSError,Image.DecompressionBombError) as exc:
        raise ValueError('The uploaded image could not be decoded safely.') from exc


def predict(model, batch, names):
    output=np.asarray(model.predict(batch,verbose=0),dtype=np.float64)
    if output.ndim!=2 or output.shape!=(1,len(names)):raise ValueError('Model output size does not match the uploaded class labels.')
    values=output[0]
    if not np.isfinite(values).all():raise ValueError('Model returned invalid scores.')
    # Final TomatoGuard models output softmax. Do not invent probabilities from unrelated outputs.
    if min(values)<-1e-5 or max(values)>1+1e-5 or abs(values.sum()-1)>0.02:
        raise ValueError('The model does not appear to output softmax scores. Verify the model export.')
    values=np.maximum(values,0);values=values/values.sum()
    return sorted(zip(names,[float(x) for x in values]),key=lambda x:x[1],reverse=True)


def pretty(label):
    return label.replace('Tomato___','').replace('Tomato__','').replace('_',' ').strip().title()
