from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.auth import create_access_token, get_current_user, hash_password, verify_password
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import AuthResponse, Credentials, RegistrationPayload, ProfileUpdate, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _response(user: User) -> AuthResponse:
    return AuthResponse(access_token=create_access_token(user.id), user=UserResponse(id=user.id, email=user.email, full_name=user.full_name, college=user.college, course=user.course, year_of_study=user.year_of_study))


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegistrationPayload, db: Session = Depends(get_db)):
    email = str(payload.email).strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    full_name = payload.full_name.strip()
    if len(full_name) < 2:
        raise HTTPException(status_code=422, detail="Full name must contain at least 2 characters.")
    user = User(email=email, hashed_password=hash_password(payload.password), full_name=full_name, college=payload.college.strip() if payload.college else None, course=payload.course.strip() if payload.course else None, year_of_study=payload.year_of_study.strip() if payload.year_of_study else None, role="student")
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    return _response(user)


@router.post("/login", response_model=AuthResponse)
def login(payload: Credentials, db: Session = Depends(get_db)):
    email = str(payload.email).strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return _response(user)


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return UserResponse(id=user.id, email=user.email, full_name=user.full_name, college=user.college, course=user.course, year_of_study=user.year_of_study)


@router.put("/me", response_model=UserResponse)
def update_me(payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    full_name = payload.full_name.strip()
    if len(full_name) < 2:
        raise HTTPException(status_code=422, detail="Full name must contain at least 2 characters.")
    user.full_name = full_name
    user.college = payload.college.strip() if payload.college else None
    user.course = payload.course.strip() if payload.course else None
    user.year_of_study = payload.year_of_study.strip() if payload.year_of_study else None
    db.commit()
    db.refresh(user)
    return UserResponse(id=user.id, email=user.email, full_name=user.full_name, college=user.college, course=user.course, year_of_study=user.year_of_study)


@router.put("/profile", response_model=UserResponse)
def update_profile(payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return update_me(payload=payload, user=user, db=db)
