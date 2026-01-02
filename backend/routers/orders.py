from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database
from .auth import get_current_user, get_current_admin_user

router = APIRouter(
    tags=["orders"]
)

@router.post("/orders", response_model=schemas.Order)
def create_order(order: schemas.OrderCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    return crud.create_order(db=db, order=order, user_id=current_user.id)

@router.get("/orders", response_model=List[schemas.Order])
def read_all_orders(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    return crud.get_orders(db, skip=skip, limit=limit)

@router.get("/orders/me", response_model=List[schemas.Order])
def read_user_orders(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    return crud.get_user_orders(db, user_id=current_user.id, skip=skip, limit=limit)

@router.get("/orders/{order_id}", response_model=schemas.Order)
def read_order(order_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    db_order = crud.get_order(db, order_id=order_id)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    # Allow admin or the user who created the order to view it
    if not current_user.is_admin and db_order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    return db_order

@router.put("/orders/{order_id}/status", response_model=schemas.Order)
def update_order_status(order_id: int, status: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    db_order = crud.update_order_status(db, order_id, status)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order
