# Crown Chess — Premium AI Chess Application

A premium, interactive web-based Chess game featuring a sophisticated AI opponent. The project is split into a modern React (TypeScript + Tailwind CSS) frontend powered by Vite and a high-performance Python (FastAPI + python-chess) search engine backend.

---

## Table of Contents
1. [System Architecture & Features](#system-architecture--features)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Running the Application](#running-the-application)
5. [CORS & Integration Details](#cors--integration-details)
6. [API Endpoints](#api-endpoints)
7. [Verification and Integration Testing](#verification-and-integration-testing)

---

## System Architecture & Features

### Frontend (Vite + React + Tailwind CSS)
- **Interactive 8x8 Chessboard**: Rich, responsive chessboard UI with smooth piece interaction (both clicking and HTML5 Drag & Drop).
- **Visual Hints & Highlights**: Move indicators highlighting the last move played, current checks, selected piece, and all legal destination squares.
- **Premium Audio Engine**: Dynamic, warm sound effects using the browser's native **Web Audio API** (distinct sound profiles for standard moves, captures, checks, and game over states).
- **Captured Piece Tracker**: Live calculation and display of captured material for both sides.
- **SAN Move History**: A scrollable history log tracking moves in standard algebraic notation.
- **Custom Game Settings**:
  - **Difficulty Levels**: Choose between `easy`, `medium`, or `hard` difficulty settings.
  - **Color Selection**: Play as White (`w`) or Black (`b`).
  - **Themes**: Switch between 4 luxury themes (`green`, `blue`, `dark`, and `premium`).
  - **Toggles**: Enable or disable audio feedback and legal move highlights.
- **Resilient AI Client**: Graceful, automatic fallback to a local browser-side heuristic search engine if the FastAPI server is unreachable or offline, keeping the game fully playable.

### Backend (FastAPI + python-chess)
- **Minimax Search with Alpha-Beta Pruning**: A pruned minimax depth search for optimized move selections.
- **Heuristic Board Evaluation**:
  - **Material Weights**: Piece evaluations based on relative value constants.
  - **Piece-Square Tables (PST)**: Positioning-based weights favoring center control and development (mirrored per side).
  - **Endgame Detection**: Transition rules that swap king behavior from defensive castling zones to active endgame centralization.
- **Move Ordering (MVV-LVA)**: Priority sorting of legal moves (promotions first, then captures by Most Valuable Victim / Least Valuable Attacker, then checks) to maximize Alpha-Beta pruning cuts.

---

## Prerequisites
Ensure the following runtimes are installed on your machine:
- **Node.js** (v16 or higher)
- **NPM** (v8 or higher)
- **Python** (v3.8 or higher)
- **Pip** (Python package installer)

---

## Installation

### 1. Clone & Set Up Backend Dependencies
Open your terminal and install the Python packages:
```bash
cd backend
pip install -r requirements.txt
```
*Note: Dependencies in `requirements.txt` include `fastapi`, `uvicorn`, and `python-chess`.*

### 2. Set Up Frontend Dependencies
Open a second terminal window or navigate to the frontend directory:
```bash
cd frontend
npm install
```

---

## Running the Application

For the complete AI experience, run both the backend FastAPI server and the Vite dev server simultaneously.

### 1. Launch FastAPI Backend
From the `backend/` directory, start the Uvicorn ASGI server:
```powershell
uvicorn app.main:app --reload --port 8000
```
- The backend server will spin up at `http://localhost:8000`.
- The reload flag (`--reload`) allows for hot-reloading when modifying python files.

### 2. Launch Vite Frontend Dev Server
From the `frontend/` directory, start the development server:
```bash
npm run dev
```
- Vite will print the local server address (usually `http://localhost:5173` or `http://localhost:5174`).
- Open this address in your preferred web browser to play.

---

## CORS & Integration Details

To prevent cross-origin resource sharing (CORS) blocked requests:
1. **Allowed Origins**: The FastAPI app in `backend/app/main.py` is configured with `CORSMiddleware` explicitly permitting incoming requests from:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
   - `http://localhost:5174`
   - `http://127.0.0.1:5174`
2. **Credentials Allowed**: `allow_credentials=True` is enabled, permitting local development cookies/headers where relevant.
3. **Ports Match**: The frontend React app directs API requests to `http://localhost:8000`.

---

## API Endpoints

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Purpose**: Verify that the backend is online and running.
- **Response**:
  ```json
  {
    "status": "ok",
    "message": "Chess AI Backend is running."
  }
  ```

### 2. Get Next Move
- **Endpoint**: `POST /api/next-move`
- **Purpose**: Retrieve the best move computed by the AI search engine.
- **Request Headers**: `Content-Type: application/json`
- **Payload Schema**:
  ```json
  {
    "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    "difficulty": "medium",
    "level": "medium"
  }
  ```
  *(Note: The backend is backwards compatible and accepts either `difficulty` or `level` keys).*
- **Response Schema**:
  ```json
  {
    "best_move": "e2e4",
    "move": "e2e4"
  }
  ```
  *(Note: The response returns both `best_move` and `move` keys in UCI notation format to match the frontend and test-client requirements).*

---

## Verification and Integration Testing

An automated python script has been included in the backend directory to check the search engine logic and test the HTTP API endpoint.

### Run Verification Script
With the FastAPI backend running (`uvicorn app.main:app --port 8000`), run the following in the `backend/` directory:
```bash
python verify_api.py
```

### What does the verification script test?
1. **Offline Import & Logic Verification**: Evaluates import health, mock loads controllers, and runs standard chess searches at all 3 difficulties directly on the python engine.
2. **Online Health Check**: Calls `GET /api/health` to confirm the server is running.
3. **Online Request & CORS Verification**: Calls `POST /api/next-move` with both `difficulty` and `level` payloads, verifying HTTP status codes and the JSON schema response format.
