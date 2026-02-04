from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    ML_MODEL_PATH: str = "models/health_classifier.pkl"  # placeholder path

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
