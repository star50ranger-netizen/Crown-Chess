import { useState, useEffect, useRef, useCallback } from 'react';
import { Chess, Square } from 'chess.js';
import { GameStatus, Difficulty, PlayerColor, ChessTheme, ChessMove, CapturedPieces, GameSettings } from '../types/chess';

// Premium Sound Engine using Web Audio API
const playChessSound = (type: 'move' | 'capture' | 'check' | 'gameover') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'move') {
      // Custom warm wood-like knock sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'capture') {
      // Crisp snapping wood block sound for capture
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'check') {
      // Elegant crystal-bell double chime for check
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc1.frequency.linearRampToValueAtTime(523.25, ctx.currentTime + 0.25); // C5
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, ctx.currentTime); // G5
      osc2.frequency.linearRampToValueAtTime(659.25, ctx.currentTime + 0.25); // E5
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } else if (type === 'gameover') {
      // Luxury warm major triad chord for victory/draw
      const freqs = [196.00, 261.63, 329.63, 392.00, 523.25]; // G3, C4, E4, G4, C5
      
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.05);
        
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + 1.2);
      });
    }
  } catch (e) {
    console.warn("Sound failed to play due to AudioContext restrictions or error:", e);
  }
};

// Calculate captured pieces by comparing current board to full starting layout
const calculateCapturedPieces = (chess: Chess): CapturedPieces => {
  const initialCount = { p: 8, r: 2, n: 2, b: 2, q: 1, k: 1 };
  const currentCount = {
    w: { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 },
    b: { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 }
  };

  const board = chess.board();
  for (const row of board) {
    for (const square of row) {
      if (square) {
        currentCount[square.color][square.type]++;
      }
    }
  }

  return {
    w: { // Captured by White (missing Black pieces)
      p: Math.max(0, initialCount.p - currentCount.b.p),
      r: Math.max(0, initialCount.r - currentCount.b.r),
      n: Math.max(0, initialCount.n - currentCount.b.n),
      b: Math.max(0, initialCount.b - currentCount.b.b),
      q: Math.max(0, initialCount.q - currentCount.b.q)
    },
    b: { // Captured by Black (missing White pieces)
      p: Math.max(0, initialCount.p - currentCount.w.p),
      r: Math.max(0, initialCount.r - currentCount.w.r),
      n: Math.max(0, initialCount.n - currentCount.w.n),
      b: Math.max(0, initialCount.b - currentCount.w.b),
      q: Math.max(0, initialCount.q - currentCount.w.q)
    }
  };
};

// Local AI Engine Fallback Heuristic
const evaluateBoardMove = (chess: Chess, move: any): number => {
  let score = 0;
  
  // Piece values for capturing weight
  const pieceValues: Record<string, number> = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };

  // 1. Capture value
  if (move.captured) {
    score += (pieceValues[move.captured] || 10) * 10 - (pieceValues[move.piece] || 10);
  }

  // 2. Promotion bonus
  if (move.promotion) {
    score += 80;
  }

  // 3. Move simulation check
  chess.move(move);
  if (chess.isCheckmate()) {
    score += 10000;
  } else if (chess.isCheck()) {
    score += 50;
  }
  
  // Center control weight
  const centerSquares = ['d4', 'd5', 'e4', 'e5', 'c4', 'c5', 'f4', 'f5'];
  if (centerSquares.includes(move.to)) {
    score += 5;
  }
  
  chess.undo();
  return score;
};

const getFallbackMove = (chess: Chess, difficulty: Difficulty): string => {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return '';

  if (difficulty === 'easy') {
    // Pure random
    const randomIdx = Math.floor(Math.random() * moves.length);
    const m = moves[randomIdx];
    return `${m.from}${m.to}${m.promotion || ''}`;
  }

  if (difficulty === 'medium') {
    // 60% heuristic, 40% random
    if (Math.random() > 0.6) {
      const randomIdx = Math.floor(Math.random() * moves.length);
      const m = moves[randomIdx];
      return `${m.from}${m.to}${m.promotion || ''}`;
    }
  }

  // Hard & Master Local AI: Rank moves by static search
  const scoredMoves = moves.map(m => ({
    move: `${m.from}${m.to}${m.promotion || ''}`,
    score: evaluateBoardMove(chess, m) + (Math.random() * 2 - 1) // small noise to avoid playing identical games
  }));

  scoredMoves.sort((a, b) => b.score - a.score);
  return scoredMoves[0].move;
};

export const useChessGame = () => {
  // We maintain the chess.js instance in a ref to avoid recreating it
  const chessRef = useRef<Chess>(new Chess());

  const [settings, setSettings] = useState<GameSettings>({
    difficulty: 'medium',
    playerColor: 'w',
    theme: 'green',
    showLegalMoves: true,
    soundEnabled: true,
  });

  const [board, setBoard] = useState(chessRef.current.board());
  const [fen, setFen] = useState(chessRef.current.fen());
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [history, setHistory] = useState<ChessMove[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<CapturedPieces>({
    w: { p: 0, r: 0, n: 0, b: 0, q: 0 },
    b: { p: 0, r: 0, n: 0, b: 0, q: 0 }
  });
  const [status, setStatus] = useState<GameStatus>('idle');
  const [isThinking, setIsThinking] = useState(false);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [kingInCheckSquare, setKingInCheckSquare] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Sync state helpers
  const syncGameState = useCallback(() => {
    const chess = chessRef.current;
    setBoard(chess.board());
    setFen(chess.fen());
    setCapturedPieces(calculateCapturedPieces(chess));

    // Map history to our custom format
    const chessHistory = chess.history({ verbose: true }) as any[];
    setHistory(
      chessHistory.map(m => ({
        san: m.san,
        from: m.from,
        to: m.to,
        color: m.color,
        piece: m.piece,
        captured: m.captured,
        promotion: m.promotion
      }))
    );

    // Identify king in check square
    if (chess.inCheck()) {
      const turn = chess.turn();
      // Find king
      const activeBoard = chess.board();
      for (const row of activeBoard) {
        for (const cell of row) {
          if (cell && cell.type === 'k' && cell.color === turn) {
            setKingInCheckSquare(cell.square);
            break;
          }
        }
      }
    } else {
      setKingInCheckSquare(null);
    }

    // Determine Status
    if (chess.isCheckmate()) {
      setStatus('checkmate');
      if (settings.soundEnabled) playChessSound('gameover');
    } else if (chess.isStalemate()) {
      setStatus('stalemate');
      if (settings.soundEnabled) playChessSound('gameover');
    } else if (chess.isThreefoldRepetition()) {
      setStatus('threefold');
      if (settings.soundEnabled) playChessSound('gameover');
    } else if (chess.isInsufficientMaterial()) {
      setStatus('insufficient');
      if (settings.soundEnabled) playChessSound('gameover');
    } else if (chess.isDraw()) {
      setStatus('draw');
      if (settings.soundEnabled) playChessSound('gameover');
    } else {
      setStatus(chess.history().length > 0 ? 'playing' : 'idle');
    }
  }, [settings.soundEnabled]);

  // AI Move fetching logic
  const fetchAIMove = useCallback(async () => {
    const chess = chessRef.current;
    if (chess.isGameOver()) return;

    setIsThinking(true);
    const currentFen = chess.fen();
    
    try {
      const response = await fetch('http://localhost:8000/api/next-move', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fen: currentFen,
          difficulty: settings.difficulty,
          level: settings.difficulty,
        }),
      });

      if (!response.ok) {
        throw new Error('API server returned an error');
      }

      const data = await response.json();
      const moveStr = data.move || data.best_move;

      if (!moveStr) {
        throw new Error('Empty move returned from API');
      }

      setApiError(null); // Clear errors if any
      
      // Make move
      makeAIMove(moveStr);

    } catch (error) {
      console.warn("AI API request failed, falling back to local engine:", error);
      setApiError("Backend engine unreachable. Falling back to browser engine.");
      
      // Artificial delay for fallback to feel natural
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 600));

      const fallbackMove = getFallbackMove(chess, settings.difficulty);
      if (fallbackMove) {
        makeAIMove(fallbackMove);
      } else {
        setIsThinking(false);
      }
    }
  }, [settings.difficulty]);

  const makeAIMove = (moveStr: string) => {
    const chess = chessRef.current;
    try {
      let moveObj;
      if (moveStr.length >= 4) {
        // Universal Coordinate System e.g., e2e4 or e7e8q
        moveObj = {
          from: moveStr.substring(0, 2) as Square,
          to: moveStr.substring(2, 4) as Square,
          promotion: moveStr.length === 5 ? moveStr.substring(4) : undefined
        };
      } else {
        // Fallback for SAN e.g., Nf3
        moveObj = moveStr;
      }

      const result = chess.move(moveObj);
      if (result) {
        setLastMove({ from: result.from, to: result.to });
        
        // Play appropriate sound
        if (settings.soundEnabled) {
          if (chess.inCheck()) {
            playChessSound('check');
          } else if (result.captured) {
            playChessSound('capture');
          } else {
            playChessSound('move');
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse AI move:", moveStr, e);
      // Absolute fallback: pick any legal move
      const moves = chess.moves({ verbose: true });
      if (moves.length > 0) {
        const fallback = moves[Math.floor(Math.random() * moves.length)];
        const result = chess.move({ from: fallback.from, to: fallback.to, promotion: fallback.promotion });
        if (result) {
          setLastMove({ from: result.from, to: result.to });
        }
      }
    } finally {
      setIsThinking(false);
      syncGameState();
    }
  };

  // Check if it's the AI's turn to play
  useEffect(() => {
    const chess = chessRef.current;
    const currentTurn = chess.turn();
    const isPlayerTurn = currentTurn === settings.playerColor;

    if (!isPlayerTurn && !chess.isGameOver() && (status === 'playing' || (status === 'idle' && history.length > 0) || settings.playerColor === 'b')) {
      fetchAIMove();
    }
  }, [fen, settings.playerColor, status, fetchAIMove]);

  // Trigger AI move on start if player chooses to play as black
  useEffect(() => {
    const chess = chessRef.current;
    if (settings.playerColor === 'b' && chess.history().length === 0 && !isThinking) {
      setStatus('playing');
      fetchAIMove();
    }
  }, [settings.playerColor]);

  // Core move action
  const makeMove = useCallback((from: string, to: string, promotion: string = 'q'): boolean => {
    const chess = chessRef.current;
    
    // Lock moves if AI is thinking or game is over
    if (isThinking || chess.isGameOver()) return false;

    // Check if it is the player's turn
    if (chess.turn() !== settings.playerColor) return false;

    try {
      const result = chess.move({
        from: from as Square,
        to: to as Square,
        promotion
      });

      if (result) {
        setLastMove({ from: result.from, to: result.to });
        setSelectedSquare(null);
        setLegalMoves([]);

        if (settings.soundEnabled) {
          if (chess.inCheck()) {
            playChessSound('check');
          } else if (result.captured) {
            playChessSound('capture');
          } else {
            playChessSound('move');
          }
        }

        syncGameState();
        return true;
      }
    } catch (e) {
      // Invalid move
      return false;
    }

    return false;
  }, [isThinking, settings.playerColor, settings.soundEnabled, syncGameState]);

  // Click handler
  const handleSquareClick = useCallback((square: string) => {
    const chess = chessRef.current;
    if (isThinking || chess.isGameOver()) return;
    if (chess.turn() !== settings.playerColor) return;

    const piece = chess.get(square as Square);

    if (selectedSquare === square) {
      setSelectedSquare(null);
      setLegalMoves([]);
    } else if (piece && piece.color === settings.playerColor) {
      setSelectedSquare(square);
      // Retrieve legal moves for this specific square
      const moves = chess.moves({ square: square as Square, verbose: true }) as any[];
      setLegalMoves(moves.map(m => m.to));
    } else if (selectedSquare) {
      // Attempt to move to clicked square
      const success = makeMove(selectedSquare, square);
      if (!success && piece && piece.color === settings.playerColor) {
        // Change selection instead of failing
        setSelectedSquare(square);
        const moves = chess.moves({ square: square as Square, verbose: true }) as any[];
        setLegalMoves(moves.map(m => m.to));
      }
    }
  }, [selectedSquare, makeMove, isThinking, settings.playerColor]);

  // HTML5 Drag and Drop handlers
  const handleDragStart = useCallback((square: string) => {
    const chess = chessRef.current;
    if (isThinking || chess.isGameOver()) return;
    if (chess.turn() !== settings.playerColor) return;

    const piece = chess.get(square as Square);
    if (piece && piece.color === settings.playerColor) {
      setSelectedSquare(square);
      const moves = chess.moves({ square: square as Square, verbose: true }) as any[];
      setLegalMoves(moves.map(m => m.to));
    }
  }, [isThinking, settings.playerColor]);

  const handleDrop = useCallback((fromSquare: string, toSquare: string) => {
    makeMove(fromSquare, toSquare);
  }, [makeMove]);

  // Game actions
  const resetGame = useCallback(() => {
    chessRef.current = new Chess();
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setKingInCheckSquare(null);
    setStatus('idle');
    setIsThinking(false);
    syncGameState();
    
    // If player is Black, trigger AI move
    if (settings.playerColor === 'b') {
      setStatus('playing');
    }
  }, [settings.playerColor, syncGameState]);

  // Undo moves: undoes player's move AND AI's move
  const undoMove = useCallback(() => {
    const chess = chessRef.current;
    if (isThinking) return;

    // We need to undo 2 moves to get back to the player's turn, 
    // unless the AI hasn't moved yet or game is in playerColor = 'b' first move.
    if (chess.history().length >= 2) {
      chess.undo();
      chess.undo();
    } else if (chess.history().length === 1 && settings.playerColor === 'w') {
      chess.undo();
    } else if (chess.history().length === 1 && settings.playerColor === 'b') {
      // AI had made 1 move, and it was player's turn to respond
      chess.undo();
    }
    
    setSelectedSquare(null);
    setLegalMoves([]);
    const historyList = chess.history({ verbose: true }) as any[];
    if (historyList.length > 0) {
      const last = historyList[historyList.length - 1];
      setLastMove({ from: last.from, to: last.to });
    } else {
      setLastMove(null);
    }
    
    syncGameState();
  }, [isThinking, settings.playerColor, syncGameState]);

  // Configuration changes
  const updateSettings = useCallback((updates: Partial<GameSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      return next;
    });
  }, []);

  // React to change color
  useEffect(() => {
    resetGame();
  }, [settings.playerColor]);

  return {
    board,
    fen,
    turn: chessRef.current.turn(),
    selectedSquare,
    legalMoves,
    history,
    capturedPieces,
    status,
    isThinking,
    lastMove,
    kingInCheckSquare,
    settings,
    apiError,
    handleSquareClick,
    handleDragStart,
    handleDrop,
    resetGame,
    undoMove,
    updateSettings,
  };
};
