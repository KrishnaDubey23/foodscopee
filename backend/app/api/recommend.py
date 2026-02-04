from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional

from app.services.recommend_service import recommend_service
from app.deps import get_optional_user_id

router = APIRouter()


class RecommendRequest(BaseModel):
    ingredients: list[str]
    goal: str  # weight_loss | weight_gain | maintenance
    bmi_category: Optional[str] = None


class RecommendResponse(BaseModel):
    alternatives: list[str]
    tips: list[str]


@router.post("/", response_model=RecommendResponse)
async def post_recommend(
    body: RecommendRequest,
    user_id: Optional[str] = Depends(get_optional_user_id),
):
    result = recommend_service.get_recommendations(
        ingredients=body.ingredients,
        goal=body.goal,
        bmi_category=body.bmi_category,
    )
    return RecommendResponse(**result)
