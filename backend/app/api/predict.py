from fastapi import APIRouter
from pydantic import BaseModel

from app.services.ml_service import ml_service

router = APIRouter()


class PredictRequest(BaseModel):
    ingredient_text: str


class PredictResponse(BaseModel):
    label: str  # Healthy | Unhealthy | Neutral
    confidence: float


@router.post("/", response_model=PredictResponse)
async def post_predict(body: PredictRequest):
    result = ml_service.predict(body.ingredient_text)
    return PredictResponse(**result)
