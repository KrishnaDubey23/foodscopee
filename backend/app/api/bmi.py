from fastapi import APIRouter
from pydantic import BaseModel

from app.services.bmi_service import bmi_service

router = APIRouter()


class BMIRequest(BaseModel):
    height_cm: float
    weight_kg: float


class BMIResponse(BaseModel):
    bmi: float
    category: str
    message: str


@router.post("/", response_model=BMIResponse)
async def post_bmi(body: BMIRequest):
    result = bmi_service.calculate(body.height_cm, body.weight_kg)
    return BMIResponse(**result)
