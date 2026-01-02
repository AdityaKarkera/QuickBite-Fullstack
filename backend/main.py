from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base

from .routers import auth, restaurants, orders

# Create tables (will be moved to alembic later ideally, but fine for now)
Base.metadata.create_all(bind=engine) 

app = FastAPI(title="QuickBite Backend")

app.include_router(auth.router)
app.include_router(restaurants.router)
app.include_router(orders.router)

origins = [
    "http://localhost",
    "http://localhost:8000",
    "http://localhost:5500",
    "http://127.0.0.1",
    "http://127.0.0.1:8000",
    "http://127.0.0.1:5500",  # VS Code Live Server default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to QuickBite API"}
