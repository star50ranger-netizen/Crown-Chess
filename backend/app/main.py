from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal
import chess

from app.engine import get_best_move

app = FastAPI(
    title="Chess AI Backend",
    description="A FastAPI backend offering a chess AI opponent using Minimax search and Alpha-Beta pruning.",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class NextMoveRequest(BaseModel):
    fen: str
    level: Literal['easy', 'medium', 'hard'] = None
    difficulty: Literal['easy', 'medium', 'hard'] = None

class NextMoveResponse(BaseModel):
    best_move: str
    move: str

@app.post("/api/next-move", response_model=NextMoveResponse)
def next_move(payload: NextMoveRequest):
    """
    Endpoint to retrieve the best move for a given board FEN and difficulty level.
    """
    # 1. Determine level/difficulty
    level = payload.level or payload.difficulty
    if not level:
        raise HTTPException(status_code=400, detail="Either 'level' or 'difficulty' must be specified.")

    # 2. Validate the FEN string
    try:
        board = chess.Board(payload.fen)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid FEN format: {str(e)}")

    # 3. Check if the game is already over
    if board.is_game_over():
        raise HTTPException(status_code=400, detail="The game is already over. No further moves can be made.")

    # 4. Compute the best move
    try:
        best_move_uci = get_best_move(payload.fen, level)
        if not best_move_uci:
            raise HTTPException(status_code=500, detail="No legal moves available despite game not being over.")
        return NextMoveResponse(best_move=best_move_uci, move=best_move_uci)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search Engine Error: {str(e)}")

@app.get("/api/health")
def health_check():
    """
    Health check endpoint.
    """
    return {"status": "ok", "message": "Chess AI Backend is running."}
