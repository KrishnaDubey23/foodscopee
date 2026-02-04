# FoodScope API

Base URL: `http://localhost:8000` (or your deployed backend URL).

Interactive docs: [GET /docs](http://localhost:8000/docs) (Swagger), [GET /redoc](http://localhost:8000/redoc) (ReDoc).

## Endpoints

### POST /scan

Analyze a list of ingredients. Returns health label, confidence, allergens, harmful ingredients, health score, and alternatives.

**Request**

```json
{
  "ingredients": ["wheat flour", "sugar", "palm oil", "salt"],
  "product_name": "Optional product name"
}
```

**Response**

```json
{
  "product_name": "Optional product name",
  "ingredients": ["wheat flour", "sugar", "palm oil", "salt"],
  "health_label": "Healthy | Unhealthy | Neutral",
  "confidence": 0.85,
  "allergens": ["wheat"],
  "harmful": [],
  "health_score": 72,
  "alternatives": ["Whole grain options...", "..."]
}
```

Optional header: `Authorization: Bearer <supabase_jwt>` to associate the scan with a user (if backend decodes JWT).

---

### POST /bmi

Compute BMI and category from height and weight.

**Request**

```json
{
  "height_cm": 175,
  "weight_kg": 70
}
```

**Response**

```json
{
  "bmi": 22.9,
  "category": "Normal",
  "message": "Your BMI is in the normal range..."
}
```

---

### POST /recommend

Get goal-based alternatives and tips.

**Request**

```json
{
  "ingredients": ["sugar", "flour"],
  "goal": "weight_loss",
  "bmi_category": "Overweight"
}
```

**Response**

```json
{
  "alternatives": ["...", "..."],
  "tips": ["...", "..."]
}
```

---

### POST /predict

ML inference only: health label and confidence for a single ingredient text string.

**Request**

```json
{
  "ingredient_text": "wheat flour, sugar, palm oil, salt"
}
```

**Response**

```json
{
  "label": "Neutral",
  "confidence": 0.72
}
```

---

### GET /health

Health check. Returns `{"status": "ok"}`.
