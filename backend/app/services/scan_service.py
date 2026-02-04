"""
Scan pipeline: ML prediction + rule-based allergens/harmful + health score + recommendations.
Now enhanced with Open Food Facts CSV data for better scoring and alternatives.
Modular so dataset and model can be swapped.
"""

from app.services.ml_service import ml_service
from app.services.allergen_rules import detect_allergens, detect_harmful
from app.services.recommend_service import recommend_service
from app.services.foodfacts_service import foodfacts_service


def analyze(ingredients: list[str], product_name: str | None = None) -> dict:
    ingredient_text = ", ".join(ingredients)
    pred = ml_service.predict(ingredient_text)
    allergens = detect_allergens(ingredient_text)
    harmful = detect_harmful(ingredient_text)

    # Health score 0–100: base from ML confidence and label, then deduct for allergens/harmful
    base = 50
    if pred["label"] == "Healthy":
        base = 50 + int(pred["confidence"] * 40)
    elif pred["label"] == "Unhealthy":
        base = 50 - int(pred["confidence"] * 40)
    base_score = max(0, min(100, base - len(allergens) * 5 - len(harmful) * 10))

    # Enhance health score using Open Food Facts nutrition data
    health_score = foodfacts_service.calculate_health_score_from_nutrition(
        ingredients, base_score
    )

    # Get recommendations (combine rule-based + CSV alternatives)
    rec = recommend_service.get_recommendations(ingredients, "maintenance", None)
    csv_alternatives = foodfacts_service.get_alternatives_from_csv(ingredients, limit=3)
    
    # Merge alternatives (CSV first, then rule-based)
    all_alternatives = csv_alternatives + rec["alternatives"]

    return {
        "health_label": pred["label"],
        "confidence": pred["confidence"],
        "allergens": allergens,
        "harmful": harmful,
        "health_score": health_score,
        "alternatives": all_alternatives[:5],  # Limit to top 5
        "tips": rec["tips"],
    }


class ScanService:
    analyze = staticmethod(analyze)


scan_service = ScanService()
