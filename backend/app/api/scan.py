from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.scan_service import scan_service
from app.services.supabase_client import get_supabase
from app.deps import get_optional_user_id

router = APIRouter()


class ScanRequest(BaseModel):
    ingredients: list[str]
    product_name: Optional[str] = None


class ScanResponse(BaseModel):
    product_name: Optional[str] = None
    ingredients: list[str]
    health_label: str  # Healthy | Unhealthy | Neutral
    confidence: float
    allergens: list[str]
    harmful: list[str]
    health_score: int
    alternatives: list[str] = []


@router.post("/", response_model=ScanResponse)
async def post_scan(
    body: ScanRequest,
    user_id: Optional[str] = Depends(get_optional_user_id),
):
    result = await scan_service.analyze(body.ingredients, body.product_name)
    sb = get_supabase()
    if sb and user_id:
        try:
            scan_row = sb.table("scans").insert({
                "user_id": user_id,
                "product_name": body.product_name or "Scan",
                "ingredients": body.ingredients,
                "health_score": result["health_score"],
                "health_label": result["health_label"],
            }).execute()
            scan_id = scan_row.data[0]["id"] if scan_row.data else None
            if scan_id and result.get("alternatives"):
                sb.table("recommendations").insert({
                    "scan_id": scan_id,
                    "alternatives": result["alternatives"],
                    "tips": result.get("tips", []),
                }).execute()
        except Exception as e:
            # Don't fail the request if DB write fails
            pass
    return ScanResponse(
        product_name=body.product_name,
        ingredients=body.ingredients,
        health_label=result["health_label"],
        confidence=result["confidence"],
        allergens=result["allergens"],
        harmful=result["harmful"],
        health_score=result["health_score"],
        alternatives=result.get("alternatives", []),
    )
