from typing import Optional
from fastapi import Header, HTTPException

# Optional: decode Supabase JWT to get user_id. Install: pip install pyjwt
# import jwt
# from app.config import settings

async def get_optional_user_id(
    authorization: Optional[str] = Header(None),
) -> Optional[str]:
    """Extract user ID from Supabase JWT if present."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.replace("Bearer ", "").strip()
    if not token:
        return None
    # Decode without verification for minimal setup; in production verify with Supabase JWT secret.
    # try:
    #     payload = jwt.decode(token, options={"verify_signature": False})
    #     return payload.get("sub")
    # except Exception:
    #     return None
    return None
