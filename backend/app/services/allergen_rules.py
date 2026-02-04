"""
Rule-based allergen and harmful-ingredient detection.
Swap or extend these lists for your dataset/region.
"""

# Common allergens (keywords to look for in ingredient text)
ALLERGEN_KEYWORDS = [
    "peanut", "peanuts", "tree nut", "almond", "walnut", "cashew", "pecan", "hazelnut", "macadamia", "pistachio",
    "milk", "dairy", "whey", "casein", "lactose",
    "egg", "eggs",
    "wheat", "gluten", "barley", "rye",
    "soy", "soya", "soybean",
    "fish", "shellfish", "shrimp", "crab", "lobster", "mollusc",
    "sesame", "mustard", "celery", "lupin", "sulphite", "sulfite",
]

# Ingredients often considered harmful or to limit (keyword match)
HARMFUL_KEYWORDS = [
    "hydrogenated", "partially hydrogenated", "trans fat", "high fructose", "hfcs",
    "bha", "bht", "sodium benzoate", "potassium benzoate",
    "artificial flavor", "artificial colour", "artificial color",
    "aspartame", "saccharin", "sucralose",
    "msg", "monosodium glutamate",
]

def detect_allergens(ingredient_text: str) -> list[str]:
    text = ingredient_text.lower()
    found = []
    for a in ALLERGEN_KEYWORDS:
        if a in text:
            found.append(a)
    return list(dict.fromkeys(found))


def detect_harmful(ingredient_text: str) -> list[str]:
    text = ingredient_text.lower()
    found = []
    for h in HARMFUL_KEYWORDS:
        if h in text:
            found.append(h)
    return list(dict.fromkeys(found))
