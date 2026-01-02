Full Stack Web App with FastAPI
Small full‑stack web application built with FastAPI for the backend and a basic HTML/CSS/JavaScript frontend.
The project focuses on implementing core CRUD operations and connecting forms on the frontend to API endpoints on the backend.

Features
Create, read, update and delete records via REST-style endpoints

Simple HTML forms that send data to the FastAPI backend

Basic validation and error handling on the server side

Project structured into separate backend and mini-frontend folders for clarity
​

Tech Stack
Python + FastAPI

HTML, CSS, JavaScript

SQLite database (via sql_app.db) for persistent storage
​

Getting Started
Create and activate a virtual environment

Install dependencies:

bash
pip install -r requirements.txt
Run the FastAPI app:

bash
uvicorn backend.main:app --reload
Open the frontend (HTML files in mini-frontend) in the browser and interact with the forms.
​

