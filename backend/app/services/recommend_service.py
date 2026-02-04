"""
Goal-based recommendations. Can be extended with a proper recommendation model or DB of alternatives.
Now uses Open Food Facts CSV for product-based alternatives.
"""

from app.services.foodfacts_service import foodfacts_service


def get_recommendations(
    ingredients: list[str],
    goal: str,
    bmi_category: str | None = None,
) -> dict:
    # Placeholder: return generic alternatives and tips based on goal
    tips = []
    alternatives = []

    # Try to get alternatives from CSV first
    csv_alternatives = foodfacts_service.get_alternatives_from_csv(ingredients, limit=3)
    
    if goal == "weight_loss":
        tips = [
            "Choose products with fewer added sugars and refined grains.",
            "Look for higher fiber and protein to stay full longer.",
        ]
        if csv_alternatives:
            alternatives = csv_alternatives
        else:
            alternatives = [
                "Whole grain options with no added sugar",
                "Products with natural sweeteners or no added sugar",
                "Higher protein, lower carb alternatives",
            ]
    elif goal == "weight_gain":
        tips = [
            "Include calorie-dense, nutrient-rich foods.",
            "Add healthy fats (nuts, olive oil) and protein.",
        ]
        if csv_alternatives:
            alternatives = csv_alternatives
        else:
            alternatives = [
                "Nutrient-dense whole food options",
                "Protein-rich alternatives",
                "Healthy fat sources",
            ]
    else:
        tips = [
            "Balance portions and variety for maintenance.",
            "Prioritize whole foods and limit ultra-processed items.",
        ]
        if csv_alternatives:
            alternatives = csv_alternatives
        else:
            alternatives = [
                "Balanced alternatives with similar calories",
                "Whole food versions of your favorites",
                "Options with minimal additives",
            ]

    if bmi_category:
        tips.append(f"Given your BMI category ({bmi_category}), consider personalized portion sizes.")

    return {"alternatives": alternatives, "tips": tips}


class RecommendService:
    get_recommendations = staticmethod(get_recommendations)


recommend_service = RecommendService()
