"""
Generic ML model loader. Swap this implementation for your dataset and framework.

Example options:
- scikit-learn: joblib.load("model.pkl") and model.predict_proba(text_vectorized)
- TensorFlow: tf.keras.models.load_model("model/")
- PyTorch: torch.load("model.pt") and model.eval()

Input: ingredient text (string)
Output: dict with "label" (Healthy/Unhealthy/Neutral) and "confidence" (float 0-1)
"""

import os
from pathlib import Path

from app.config import settings


def get_model_predictor():
    """
    Load model from settings.ML_MODEL_PATH and return a callable:
    predict(text: str) -> {"label": str, "confidence": float}
    """
    path = Path(settings.ML_MODEL_PATH)
    if not path.exists():
        # Placeholder: no model file yet; use rule-based fallback
        return _placeholder_predictor

    # --- Example: scikit-learn pickle ---
    # import joblib
    # model = joblib.load(path)
    # vectorizer = joblib.load(path.with_suffix(".vec.pkl"))  # if you saved a vectorizer
    # def predict(text: str):
    #     X = vectorizer.transform([text])
    #     proba = model.predict_proba(X)[0]
    #     idx = proba.argmax()
    #     labels = ["Healthy", "Unhealthy", "Neutral"]  # match your training
    #     return {"label": labels[idx], "confidence": float(proba[idx])}
    # return predict

    # --- Example: TensorFlow ---
    # import tensorflow as tf
    # model = tf.keras.models.load_model(path)
    # tokenizer = ...  # load your tokenizer
    # def predict(text: str):
    #     seq = tokenizer.texts_to_sequences([text])
    #     pred = model.predict(seq)[0]
    #     ...
    # return predict

    return _placeholder_predictor


def _placeholder_predictor(ingredient_text: str) -> dict:
    """
    Fallback when no model file is present. Uses simple heuristics.
    Replace with your actual model inference.
    """
    text = ingredient_text.lower()
    # Simple keyword-based placeholder
    unhealthy_markers = ["hydrogenated", "high fructose", "bha", "bht", "artificial"]
    healthy_markers = ["whole grain", "organic", "natural", "vegetable", "fruit"]
    un_score = sum(1 for m in unhealthy_markers if m in text)
    he_score = sum(1 for m in healthy_markers if m in text)
    if un_score > he_score:
        label = "Unhealthy"
        confidence = min(0.95, 0.5 + un_score * 0.15)
    elif he_score > un_score:
        label = "Healthy"
        confidence = min(0.95, 0.5 + he_score * 0.15)
    else:
        label = "Neutral"
        confidence = 0.6
    return {"label": label, "confidence": confidence}
