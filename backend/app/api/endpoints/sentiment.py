"""
Real Estate News Sentiment Analysis REST Endpoints.
Complies with Section 13.4 News Sentiment Analysis.
"""

from fastapi import APIRouter
import os
import json
import numpy as np

router = APIRouter()

@router.get("/overview")
def get_market_news_sentiment():
    """
    Returns curated Bengaluru real estate market news with NLP sentiment labels and locality impacts.
    """
    from backend.app.core.config import settings
    news_file = os.path.join(settings.DATA_DIR, "processed", "bengaluru_market_news.json")

    if not os.path.exists(news_file):
        return {
            "status": "data_unavailable",
            "message": "Market news data currently undergoing feed synchronization.",
            "articles": []
        }

    with open(news_file, "r", encoding="utf-8") as f:
        articles = json.load(f)

    # Compute aggregate sentiment breakdown
    pos_count = len([a for a in articles if a["sentiment"] == "Positive"])
    neu_count = len([a for a in articles if a["sentiment"] == "Neutral"])
    neg_count = len([a for a in articles if a["sentiment"] == "Negative"])

    scores = [a["sentiment_score"] for a in articles]
    avg_score = float(np.mean(scores)) if scores else 0.0

    return {
        "status": "active",
        "total_articles": len(articles),
        "overall_market_sentiment": "Bullish / Positive" if avg_score > 0.4 else ("Cautious" if avg_score > 0 else "Bearish"),
        "average_sentiment_score": round(avg_score, 2),
        "sentiment_distribution": {
            "Positive": pos_count,
            "Neutral": neu_count,
            "Negative": neg_count
        },
        "articles": articles
    }
