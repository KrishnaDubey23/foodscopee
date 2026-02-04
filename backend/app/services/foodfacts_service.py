"""
Open Food Facts CSV lookup service.
Loads CSV on startup and provides product matching, nutrition lookup, and similar product search.
"""

import csv
from pathlib import Path
from typing import Optional, List
import re

from app.config import settings

# Global cache of loaded products
_products_cache: List[dict] = []
_loaded = False


def _load_csv() -> List[dict]:
    """Load Open Food Facts CSV into memory. Called once on first access."""
    global _products_cache, _loaded
    if _loaded:
        return _products_cache

    csv_path = Path(__file__).parent.parent.parent / "openfoodfacts_nutrition_final_2025-12-10.csv"
    if not csv_path.exists():
        return []

    products = []
    try:
        with open(csv_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Clean and normalize data
                if row.get("ingredients_text") and row.get("ingredients_text").strip():
                    products.append({
                        "code": row.get("code", ""),
                        "product_name": row.get("product_name", "").strip(),
                        "brands": row.get("brands", "").strip(),
                        "ingredients_text": row.get("ingredients_text", "").strip(),
                        "nutriscore_grade": row.get("nutriscore_grade", "").strip().lower() or None,
                        "ecoscore_grade": row.get("ecoscore_grade", "").strip().lower() or None,
                        "nova_group": row.get("nova_group", "").strip() or None,
                        "energy_kcal": _safe_float(row.get("energy-kcal_100g")),
                        "fat": _safe_float(row.get("fat_100g")),
                        "saturated_fat": _safe_float(row.get("saturated-fat_100g")),
                        "carbohydrates": _safe_float(row.get("carbohydrates_100g")),
                        "sugars": _safe_float(row.get("sugars_100g")),
                        "fiber": _safe_float(row.get("fiber_100g")),
                        "proteins": _safe_float(row.get("proteins_100g")),
                        "salt": _safe_float(row.get("salt_100g")),
                        "sodium": _safe_float(row.get("sodium_100g")),
                    })
    except Exception as e:
        print(f"Warning: Failed to load Open Food Facts CSV: {e}")
        return []

    _products_cache = products
    _loaded = True
    print(f"Loaded {len(products)} products from Open Food Facts CSV")
    return products


def _safe_float(value: str) -> Optional[float]:
    """Safely convert string to float, return None if invalid."""
    if not value or not value.strip():
        return None
    try:
        return float(value)
    except (ValueError, TypeError):
        return None


def find_similar_by_ingredients(ingredients: List[str], limit: int = 5) -> List[dict]:
    """
    Find products with similar ingredients from the CSV.
    Returns products sorted by ingredient overlap.
    """
    products = _load_csv()
    if not products:
        return []

    ingredient_set = {ing.lower().strip() for ing in ingredients}
    scored = []

    for product in products:
        if not product.get("ingredients_text"):
            continue
        product_ings = set(
            re.split(r"[,;]|\s+", product["ingredients_text"].lower())
        )
        product_ings = {ing.strip() for ing in product_ings if ing.strip()}

        # Simple overlap score
        overlap = len(ingredient_set & product_ings)
        if overlap > 0:
            scored.append((overlap, product))

    # Sort by overlap (descending) and return top N
    scored.sort(key=lambda x: x[0], reverse=True)
    return [p for _, p in scored[:limit]]


def get_nutriscore_for_ingredients(ingredients: List[str]) -> Optional[str]:
    """
    Find average nutriscore grade for products with similar ingredients.
    Returns most common grade (a-e) or None.
    """
    similar = find_similar_by_ingredients(ingredients, limit=10)
    if not similar:
        return None

    grades = [p.get("nutriscore_grade") for p in similar if p.get("nutriscore_grade")]
    if not grades:
        return None

    # Return most common grade
    from collections import Counter
    most_common = Counter(grades).most_common(1)
    return most_common[0][0] if most_common else None


def calculate_health_score_from_nutrition(
    ingredients: List[str],
    base_score: int,
) -> int:
    """
    Adjust health score based on nutrition values from similar products in CSV.
    Returns adjusted score (0-100).
    """
    similar = find_similar_by_ingredients(ingredients, limit=5)
    if not similar:
        return base_score

    # Average nutrition values
    avg_sugars = sum(p.get("sugars") or 0 for p in similar) / len(similar)
    avg_fat = sum(p.get("fat") or 0 for p in similar) / len(similar)
    avg_saturated_fat = sum(p.get("saturated_fat") or 0 for p in similar) / len(similar)
    avg_salt = sum(p.get("salt") or 0 for p in similar) / len(similar)
    avg_fiber = sum(p.get("fiber") or 0 for p in similar) / len(similar)
    avg_proteins = sum(p.get("proteins") or 0 for p in similar) / len(similar)

    # Adjust score based on nutrition (per 100g)
    # High sugars/fat/salt = lower score; high fiber/protein = higher score
    adjustment = 0
    if avg_sugars > 20:  # High sugar
        adjustment -= 10
    elif avg_sugars < 5:
        adjustment += 5

    if avg_fat > 20:  # High fat
        adjustment -= 5
    if avg_saturated_fat > 10:  # High saturated fat
        adjustment -= 10

    if avg_salt > 1.5:  # High salt (>1.5g per 100g)
        adjustment -= 10

    if avg_fiber > 3:  # Good fiber
        adjustment += 10
    if avg_proteins > 10:  # Good protein
        adjustment += 5

    # Apply nutriscore if available
    nutriscore = get_nutriscore_for_ingredients(ingredients)
    if nutriscore:
        nutriscore_map = {"a": 20, "b": 10, "c": 0, "d": -10, "e": -20}
        adjustment += nutriscore_map.get(nutriscore, 0)

    return max(0, min(100, base_score + adjustment))


def get_alternatives_from_csv(ingredients: List[str], limit: int = 3) -> List[str]:
    """
    Find healthier alternatives from CSV based on similar products with better nutriscore.
    """
    similar = find_similar_by_ingredients(ingredients, limit=20)
    if not similar:
        return []

    # Filter for products with better nutriscore (a or b)
    better_products = [
        p for p in similar
        if p.get("nutriscore_grade") in ("a", "b") and p.get("product_name")
    ]

    if not better_products:
        return []

    # Return product names as alternatives
    alternatives = []
    seen = set()
    for p in better_products[:limit]:
        name = p["product_name"]
        if name and name not in seen:
            alternatives.append(f"Consider: {name} (Nutri-Score: {p.get('nutriscore_grade', 'N/A').upper()})")
            seen.add(name)

    return alternatives


class FoodFactsService:
    find_similar_by_ingredients = staticmethod(find_similar_by_ingredients)
    get_nutriscore_for_ingredients = staticmethod(get_nutriscore_for_ingredients)
    calculate_health_score_from_nutrition = staticmethod(calculate_health_score_from_nutrition)
    get_alternatives_from_csv = staticmethod(get_alternatives_from_csv)


foodfacts_service = FoodFactsService()
