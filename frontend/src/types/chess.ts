export type GameStatus = 'idle' | 'playing' | 'checkmate' | 'draw' | 'stalemate' | 'threefold' | 'insufficient' | 'timeout';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'master';

export type PlayerColor = 'w' | 'b';

export type ChessTheme = 'green' | 'walnut' | 'obsidian' | 'crimson' | 'midnight';

export interface ChessMove {
  san: string;
  from: string;
  to: string;
  color: 'w' | 'b';
  piece: string;
  captured?: string;
  promotion?: string;
}

export interface CapturedCount {
  p: number; // pawns
  n: number; // knights
  b: number; // bishops
  r: number; // rooks
  q: number; // queens
}

export interface CapturedPieces {
  w: CapturedCount; // pieces white has captured (black pieces that were captured)
  b: CapturedCount; // pieces black has captured (white pieces that were captured)
}

export interface GameSettings {
  difficulty: Difficulty;
  playerColor: PlayerColor;
  theme: ChessTheme;
  showLegalMoves: boolean;
  soundEnabled: boolean;
}
