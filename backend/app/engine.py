import chess

# Piece values for material evaluation
PIECE_VALUES = {
    chess.PAWN: 100,
    chess.KNIGHT: 320,
    chess.BISHOP: 330,
    chess.ROOK: 500,
    chess.QUEEN: 900,
    chess.KING: 20000
}

# Piece-Square Tables (PST) defined top-down (Rank 8 to Rank 1)
# Note: These will be flipped for the engine's internal array representations where index 0 is A1.
PAWN_PST = [
    0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0
]

KNIGHT_PST = [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50
]

BISHOP_PST = [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20
]

ROOK_PST = [
      0,  0,  0,  0,  0,  0,  0,  0,
      5, 10, 10, 10, 10, 10, 10,  5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
      0,  0,  0,  5,  5,  0,  0,  0
]

QUEEN_PST = [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  5,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20
]

KING_MIDDLE_PST = [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20
]

KING_ENDGAME_PST = [
    -50,-40,-30,-20,-20,-30,-40,-50,
    -30,-20,-10,  0,  0,-10,-20,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-30,  0,  0,  0,  0,-30,-30,
    -50,-30,-30,-30,-30,-30,-30,-50
]

# Helper to flip PST tables so that index 0 corresponds to A1 (chess.A1 = 0)
def flip_pst(pst_top_down):
    flipped = [0] * 64
    for r in range(8):
        for c in range(8):
            flipped[(7 - r) * 8 + c] = pst_top_down[r * 8 + c]
    return flipped

# Pre-flipped tables for quick lookup
PST_FLIPPED = {
    chess.PAWN: flip_pst(PAWN_PST),
    chess.KNIGHT: flip_pst(KNIGHT_PST),
    chess.BISHOP: flip_pst(BISHOP_PST),
    chess.ROOK: flip_pst(ROOK_PST),
    chess.QUEEN: flip_pst(QUEEN_PST)
}

KING_MIDDLE_FLIPPED = flip_pst(KING_MIDDLE_PST)
KING_ENDGAME_FLIPPED = flip_pst(KING_ENDGAME_PST)

def is_endgame(board: chess.Board) -> bool:
    """
    Determines if the board is in an endgame state.
    Endgame is defined as:
    - Neither side has a queen.
    - Or if queens are present, each side has at most one other major/minor piece.
    """
    white_queen = len(board.pieces(chess.QUEEN, chess.WHITE))
    black_queen = len(board.pieces(chess.QUEEN, chess.BLACK))
    
    if white_queen == 0 and black_queen == 0:
        return True
        
    white_minor_major = (
        len(board.pieces(chess.ROOK, chess.WHITE)) +
        len(board.pieces(chess.BISHOP, chess.WHITE)) +
        len(board.pieces(chess.KNIGHT, chess.WHITE))
    )
    black_minor_major = (
        len(board.pieces(chess.ROOK, chess.BLACK)) +
        len(board.pieces(chess.BISHOP, chess.BLACK)) +
        len(board.pieces(chess.KNIGHT, chess.BLACK))
    )
    
    if white_minor_major <= 1 and black_minor_major <= 1:
        return True
        
    return False

def evaluate_board(board: chess.Board) -> int:
    """
    Evaluates the board state.
    Positive scores indicate an advantage for White, negative for Black.
    """
    if board.is_game_over():
        outcome = board.outcome()
        if outcome is None:
            return 0
        if outcome.winner is None:
            return 0  # Draw
        return 200000 if outcome.winner == chess.WHITE else -200000

    score = 0
    piece_map = board.piece_map()
    endgame = is_endgame(board)
    
    for sq, piece in piece_map.items():
        piece_type = piece.piece_type
        color = piece.color
        val = PIECE_VALUES[piece_type]
        
        if color == chess.WHITE:
            if piece_type == chess.KING:
                pst_val = KING_ENDGAME_FLIPPED[sq] if endgame else KING_MIDDLE_FLIPPED[sq]
            else:
                pst_val = PST_FLIPPED[piece_type][sq]
            score += val + pst_val
        else:
            # Mirror the square index rank-wise for Black's perspective
            mirrored_sq = sq ^ 56
            if piece_type == chess.KING:
                pst_val = KING_ENDGAME_FLIPPED[mirrored_sq] if endgame else KING_MIDDLE_FLIPPED[mirrored_sq]
            else:
                pst_val = PST_FLIPPED[piece_type][mirrored_sq]
            score -= val + pst_val
            
    return score

def score_move(board: chess.Board, move: chess.Move) -> int:
    """
    Heuristics to score a move for sorting / ordering.
    Higher score moves are evaluated first.
    """
    score = 0
    
    # Promotion moves are highly valuable
    if move.promotion:
        score += 9000
        
    # Capture moves (MVV-LVA: Most Valuable Victim - Least Valuable Attacker)
    if board.is_capture(move):
        victim = board.piece_at(move.to_square)
        victim_val = PIECE_VALUES.get(victim.piece_type, 100) if victim else 100
        
        attacker = board.piece_at(move.from_square)
        attacker_val = PIECE_VALUES.get(attacker.piece_type, 100) if attacker else 100
        
        score += 10000 + (victim_val * 10) - (attacker_val // 10)
        
    # Check moves are also prioritized
    if board.gives_check(move):
        score += 5000
        
    return score

def minimax(board: chess.Board, depth: int, alpha: float, beta: float, maximizing_player: bool) -> tuple[float, chess.Move | None]:
    """
    Minimax search with Alpha-Beta pruning.
    Returns a tuple of (evaluation_score, best_move).
    """
    if board.is_game_over():
        outcome = board.outcome()
        if outcome is None:
            return 0, None
        if outcome.winner is None:
            return 0, None
        if outcome.winner == chess.WHITE:
            return 200000 + depth, None
        else:
            return -200000 - depth, None
            
    if depth == 0:
        return evaluate_board(board), None
        
    best_move = None
    moves = list(board.legal_moves)
    if not moves:
        return evaluate_board(board), None
        
    # Sort moves based on move ordering heuristics
    scored_moves = [(score_move(board, m), m) for m in moves]
    scored_moves.sort(key=lambda x: x[0], reverse=True)
    
    if maximizing_player:
        max_eval = -float('inf')
        for _, move in scored_moves:
            board.push(move)
            eval_score, _ = minimax(board, depth - 1, alpha, beta, False)
            board.pop()
            
            if eval_score > max_eval:
                max_eval = eval_score
                best_move = move
                
            alpha = max(alpha, eval_score)
            if beta <= alpha:
                break  # Beta cutoff
        return max_eval, best_move
    else:
        min_eval = float('inf')
        for _, move in scored_moves:
            board.push(move)
            eval_score, _ = minimax(board, depth - 1, alpha, beta, True)
            board.pop()
            
            if eval_score < min_eval:
                min_eval = eval_score
                best_move = move
                
            beta = min(beta, eval_score)
            if beta <= alpha:
                break  # Alpha cutoff
        return min_eval, best_move

def get_best_move(fen: str, level: str) -> str:
    """
    Interface function to compute and return the next move.
    """
    board = chess.Board(fen)
    
    # Map level to depth
    if level == 'easy':
        depth = 2
    elif level == 'medium':
        depth = 3
    elif level == 'hard':
        depth = 4
    else:
        depth = 3
        
    maximizing_player = (board.turn == chess.WHITE)
    _, best_move = minimax(board, depth, -float('inf'), float('inf'), maximizing_player)
    
    if best_move is None:
        # Fallback if no best move found but legal moves exist
        legal_moves = list(board.legal_moves)
        if legal_moves:
            best_move = legal_moves[0]
        else:
            return ""
            
    return best_move.uci()
