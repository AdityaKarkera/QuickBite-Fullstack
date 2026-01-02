from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database
from .auth import get_current_admin_user

router = APIRouter(
    tags=["restaurants"]
)

@router.get("/restaurants", response_model=List[schemas.Restaurant])
def read_restaurants(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    restaurants = crud.get_restaurants(db, skip=skip, limit=limit)
    return restaurants

@router.get("/restaurants/{restaurant_id}", response_model=schemas.Restaurant)
def read_restaurant(restaurant_id: int, db: Session = Depends(database.get_db)):
    db_restaurant = crud.get_restaurant(db, restaurant_id=restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return db_restaurant

@router.post("/restaurants", response_model=schemas.Restaurant)
def create_restaurant(restaurant: schemas.RestaurantCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    return crud.create_restaurant(db=db, restaurant=restaurant)

@router.put("/restaurants/{restaurant_id}", response_model=schemas.Restaurant)
def update_restaurant(restaurant_id: int, restaurant: schemas.RestaurantCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    db_restaurant = crud.update_restaurant(db, restaurant_id, restaurant)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return db_restaurant

@router.delete("/restaurants/{restaurant_id}", response_model=schemas.Restaurant)
def delete_restaurant(restaurant_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    db_restaurant = crud.delete_restaurant(db, restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return db_restaurant

@router.get("/restaurants/{restaurant_id}/menu", response_model=List[schemas.MenuItem])
def read_menu_items(restaurant_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    menu_items = crud.get_menu_items(db, restaurant_id=restaurant_id, skip=skip, limit=limit)
    return menu_items

@router.post("/restaurants/{restaurant_id}/menu", response_model=schemas.MenuItem)
def create_menu_item(restaurant_id: int, menu_item: schemas.MenuItemCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    return crud.create_menu_item(db=db, menu_item=menu_item, restaurant_id=restaurant_id)

@router.put("/menu/{menu_item_id}", response_model=schemas.MenuItem)
def update_menu_item(menu_item_id: int, menu_item: schemas.MenuItemCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    db_menu_item = crud.update_menu_item(db, menu_item_id, menu_item)
    if db_menu_item is None:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return db_menu_item

@router.delete("/menu/{menu_item_id}", response_model=schemas.MenuItem)
def delete_menu_item(menu_item_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin_user)):
    db_menu_item = crud.delete_menu_item(db, menu_item_id)
    if db_menu_item is None:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return db_menu_item
