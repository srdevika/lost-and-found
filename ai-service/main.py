from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import math

app = FastAPI()

class Item(BaseModel):
    id: str
    description: str
    category: Optional[str] = None
    color: Optional[str] = None
    material: Optional[str] = None
    latitude: float
    longitude: float
    date: str # ISO string
    image_url: Optional[str] = None

class MatchRequest(BaseModel):
    target_item: Item
    candidates: List[Item]

@app.get("/")
def read_root():
    return {"status": "AI Service Running"}

def calculate_distance(lat1, lon1, lat2, lon2):
    R = 6371  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2) * math.sin(dlat/2) + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2) * math.sin(dlon/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

@app.post("/match")
async def match_items(request: MatchRequest):
    target = request.target_item
    candidates = request.candidates
    matches = []

    # Placeholder for CLIP model loading (would be global)
    # model = SentenceTransformer('clip-ViT-B-32')
    
    for candidate in candidates:
        score = 0
        
        # 1. Location Score (max 30)
        dist = calculate_distance(target.latitude, target.longitude, candidate.latitude, candidate.longitude)
        if dist < 1.0: # Close
            score += 30
        elif dist < 5.0:
            score += 20
        elif dist < 10.0:
            score += 10
            
        # 2. Metadata Score (max 30)
        if target.category and candidate.category and target.category.lower() == candidate.category.lower():
            score += 15
        if target.color and candidate.color and target.color.lower() == candidate.color.lower():
            score += 10
        if target.material and candidate.material and target.material.lower() == candidate.material.lower():
            score += 5
            
        # 3. Visual/Description Score (max 40) - MOCKED for MVP
        # In real impl, we would use CLIP embeddings of images or SBERT for description
        # Here we do a simple keyword match on description for MVP
        common_words = set(target.description.lower().split()) & set(candidate.description.lower().split())
        if len(common_words) > 0:
            score += min(len(common_words) * 5, 40)
            
        # Normalize to 0-100? No, just keep sum.
        # Max possible: 30 + 30 + 40 = 100.
        
        if score >= 60: # Threshold
            matches.append({
                "matched_item_id": candidate.id,
                "confidence_score": score
            })
            
    return {"matches":matches}
