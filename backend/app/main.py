from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import scan, bmi, recommend, predict
from app.config import settings

app = FastAPI(
    title="FoodScope API",
    description="Ingredient analysis, BMI, recommendations, and ML health prediction",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan.router, prefix="/scan", tags=["scan"])
app.include_router(bmi.router, prefix="/bmi", tags=["bmi"])
app.include_router(recommend.router, prefix="/recommend", tags=["recommend"])
app.include_router(predict.router, prefix="/predict", tags=["predict"])


@app.get("/health")
def health():
    return {"status": "ok"}
