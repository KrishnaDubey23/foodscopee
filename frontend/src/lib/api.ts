const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export type ScanResult = {
  product_name?: string;
  ingredients: string[];
  health_label: 'Healthy' | 'Unhealthy' | 'Neutral';
  confidence: number;
  allergens: string[];
  harmful: string[];
  health_score: number;
  alternatives?: string[];
}

export type BMIPayload = { height_cm: number; weight_kg: number };
export type BMIResult = { bmi: number; category: string; message: string };

export type RecommendPayload = {
  ingredients: string[];
  goal: 'weight_loss' | 'weight_gain' | 'maintenance';
  bmi_category?: string;
};

export type RecommendResult = { alternatives: string[]; tips: string[] };

export type PredictPayload = { ingredient_text: string };
export type PredictResult = { label: string; confidence: number };

export async function scanIngredients(
  ingredients: string[],
  productName?: string,
  token?: string
): Promise<ScanResult> {
  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ ingredients, product_name: productName }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const d = (err as { detail?: string | { msg?: string }[] }).detail;
    const msg = typeof d === 'string' ? d : Array.isArray(d) && d[0]?.msg ? d[0].msg : res.statusText;
    throw new Error(msg);
  }
  return res.json();
}

export async function calculateBMI(payload: BMIPayload): Promise<BMIResult> {
  const res = await fetch(`${API_BASE}/bmi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('BMI calculation failed');
  return res.json();
}

export async function getRecommendations(
  payload: RecommendPayload,
  token?: string
): Promise<RecommendResult> {
  const res = await fetch(`${API_BASE}/recommend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Recommendations failed');
  return res.json();
}

export async function predictHealth(
  ingredientText: string,
  token?: string
): Promise<PredictResult> {
  const res = await fetch(`${API_BASE}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ ingredient_text: ingredientText }),
  });
  if (!res.ok) throw new Error('Prediction failed');
  return res.json();
}
