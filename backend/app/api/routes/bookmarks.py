from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.bookmark import Bookmark
from app.models.user import User
from app.schemas.bookmarks import BookmarkCreate, BookmarkResponse

router = APIRouter(prefix="/bookmarks", tags=["Bookmarks"])


@router.get("", response_model=list[BookmarkResponse])
def list_bookmarks(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Bookmark).filter(Bookmark.user_id == user.id).order_by(Bookmark.created_at.desc()).all()


@router.post("", response_model=BookmarkResponse, status_code=status.HTTP_201_CREATED)
def create_bookmark(payload: BookmarkCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(Bookmark).filter(
        Bookmark.user_id == user.id,
        Bookmark.resource_type == payload.resource_type,
        Bookmark.resource_id == payload.resource_id,
    ).first()
    if existing:
        return existing

    bookmark = Bookmark(user_id=user.id, **payload.model_dump())
    db.add(bookmark)
    try:
        db.commit()
        db.refresh(bookmark)
    except IntegrityError:
        db.rollback()
        existing = db.query(Bookmark).filter(
            Bookmark.user_id == user.id,
            Bookmark.resource_type == payload.resource_type,
            Bookmark.resource_id == payload.resource_id,
        ).first()
        if existing:
            return existing
        raise HTTPException(status_code=409, detail="Could not save this bookmark.")
    return bookmark


@router.delete("/{bookmark_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bookmark(bookmark_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    bookmark = db.query(Bookmark).filter(Bookmark.id == bookmark_id, Bookmark.user_id == user.id).first()
    if bookmark is None:
        raise HTTPException(status_code=404, detail="Bookmark not found.")
    db.delete(bookmark)
    db.commit()
