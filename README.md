# Lost & Found System MVP

A functional MVP prototype for a web-based "You Lost. We Found" system.

## Project Structure

- `frontend/`: React + TailwindCSS + Leaflet (To be initialized)
- `backend/`: Node.js + Express + Prisma (PostgreSQL)
- `ai-service/`: Python + FastAPI using CLIP/ViT for image matching

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- PostgreSQL

### Installation

1.  **Backend**
    ```bash
    cd backend
    npm install
    # Setup .env with DATABASE_URL
    npx prisma generate
    npx prisma db push
    npm run dev
    ```

2.  **AI Service**
    ```bash
    cd ai-service
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000
    ```

3.  **Frontend** (Coming soon)
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## Features
- User Accounts & Trust System
- Structured Lost & Found Item Posting
- AI Smart Matching
- Secure Chat & Verification
- Privacy-First Design
