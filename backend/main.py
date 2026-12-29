import os
import json
import joblib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from preprocess import clean_text

BASE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(BASE, "models")

model = joblib.load(os.path.join(MODELS, "model.pkl"))
tfidf = joblib.load(os.path.join(MODELS, "tfidf.pkl"))

with open(os.path.join(MODELS, "metrics.json"), "r") as file:
    metrics = json.load(file)

app = FastAPI(title="Movie Sentiment Analyzer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Review(BaseModel):
    text: str

@app.get("/")
def home():
    return {"message": "Movie Sentiment Analyzer API is running"}

@app.post("/predict")
def predict_sentiment(review: Review):
    text = review.text.strip()

    if not text:
        return {"error": "Please enter a movie review"}

    cleaned = clean_text(text)
    features = tfidf.transform([cleaned])
    prediction = int(model.predict(features)[0])

    sentiments = {
        0: "Negative",
        1: "Neutral",
        2: "Positive"
    }

    return {
        "review": text,
        "sentiment": sentiments.get(prediction, "Unknown")
    }

@app.get("/metrics")
def get_metrics():
    return metrics