def calculate(height_cm: float, weight_kg: float) -> dict:
    if height_cm <= 0 or weight_kg <= 0:
        raise ValueError("Height and weight must be positive")
    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m * height_m), 1)
    if bmi < 18.5:
        category = "Underweight"
        message = "Consider consulting a healthcare provider for nutrition guidance."
    elif bmi < 25:
        category = "Normal"
        message = "Your BMI is in the normal range. Maintain a balanced diet and activity."
    elif bmi < 30:
        category = "Overweight"
        message = "Consider healthier eating and more activity. Small changes can help."
    else:
        category = "Obese"
        message = "Consider speaking with a healthcare provider for personalized advice."
    return {"bmi": bmi, "category": category, "message": message}


class BMIService:
    calculate = staticmethod(calculate)


bmi_service = BMIService()
