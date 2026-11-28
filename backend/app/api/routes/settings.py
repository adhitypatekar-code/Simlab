from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.user_settings import UserSettings
from app.schemas.settings import SettingsResponse, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["User Settings"])


@router.get("", response_model=SettingsResponse)
def get_settings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    current = db.query(UserSettings).filter(UserSettings.user_id == user.id).first()
    if current is None:
        return SettingsResponse()
    return current


@router.put("", response_model=SettingsResponse)
def update_settings(payload: SettingsUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    current = db.query(UserSettings).filter(UserSettings.user_id == user.id).first()
    values = payload.model_dump()
    if current is None:
        current = UserSettings(user_id=user.id, **values)
        db.add(current)
    else:
        for key, value in values.items():
            setattr(current, key, value)
    db.commit()
    db.refresh(current)
    return current
