"""
ML inference service. Loads model from local file and predicts health label.
Replace the placeholder with your trained model (scikit-learn / TensorFlow / PyTorch).
"""

from app.services.ml_loader import get_model_predictor

# Lazy-loaded predictor (model loaded on first request or at startup)
_predictor = None


def _get_predictor():
    global _predictor
    if _predictor is None:
        _predictor = get_model_predictor()
    return _predictor


def predict(ingredient_text: str) -> dict:
    """
    Input: raw ingredient text (e.g. "wheat flour, sugar, palm oil")
    Output: { "label": "Healthy"|"Unhealthy"|"Neutral", "confidence": 0.0-1.0 }
    """
    pred = _get_predictor()
    return pred(ingredient_text)
