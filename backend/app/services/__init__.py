# Ensure foodfacts_service is imported so CSV loads on startup
from app.services import foodfacts_service  # noqa: F401
