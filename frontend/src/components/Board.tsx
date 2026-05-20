import React from 'react';
import { Piece } from './Piece';
import { GameSettings } from '../types/chess';

interface BoardProps {
  board: any[][];
  selectedSquare: string | null;
  legalMoves: string[];
  lastMove: { from: string; to: string } | null;
  kingInCheckSquare: string | null;
  settings: GameSettings;
  isThinking: boolean;
  handleSquareClick: (square: string) => void;
  handleDragStart: (square: string) => void;
  handleDrop: (fromSquare: string, toSquare: string) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  selectedSquare,
  legalMoves,
  lastMove,
  kingInCheckSquare,
  settings,
  isThinking,
  handleSquareClick,
  handleDragStart,
  handleDrop,
}) => {
  const isWhitePerspective = settings.playerColor === 'w';

  // Drag and Drop handlers
  const onDragStart = (e: React.DragEvent, square: string) => {
    if (isThinking) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', square);
    handleDragStart(square);
    
    // Create custom ghost image or just let standard styling take over
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow drop
  };

  const onDrop = (e: React.DragEvent, toSquare: string) => {
    e.preventDefault();
    const fromSquare = e.dataTransfer.getData('text/plain');
    if (fromSquare && fromSquare !== toSquare) {
      handleDrop(fromSquare, toSquare);
    }
  };

  // Generate board grid coordinates based on orientation
  const rows = Array.from({ length: 8 }, (_, i) => i); // 0 to 7
  const cols = Array.from({ length: 8 }, (_, i) => i); // 0 to 7

  const renderGrid = () => {
    return rows.map((r) => {
      // Row calculations based on perspective
      const boardRowIdx = isWhitePerspective ? r : 7 - r;
      
      return (
        <div key={`row-${r}`} className="flex h-1/8 w-full">
          {cols.map((c) => {
            // Column calculations based on perspective
            const boardColIdx = isWhitePerspective ? c : 7 - c;
            
            // Map indexes to chess squares: e.g. row 0, col 0 is 'a8' for White, 'h1' for Black
            const file = String.fromCharCode(97 + boardColIdx); // 97 is 'a'
            const rank = 8 - boardRowIdx;
            const squareName = `${file}${rank}`;

            const piece = board[boardRowIdx][boardColIdx];
            const isDarkSquare = (boardRowIdx + boardColIdx) % 2 === 1;
            
            // Highlights & State markers
            const isSelected = selectedSquare === squareName;
            const isLegal = legalMoves.includes(squareName);
            const isLastMoveSrc = lastMove?.from === squareName;
            const isLastMoveDst = lastMove?.to === squareName;
            const isKingInCheck = kingInCheckSquare === squareName;

            // Compute background color styles using theme CSS variables
            const baseBgColor = isDarkSquare 
              ? 'var(--color-board-dark)' 
              : 'var(--color-board-light)';

            // Labels: only show on the bottom row (files) and left column (ranks)
            const showFileLabel = r === 7;
            const showRankLabel = c === 0;

            // Labels color: invert light/dark square colors
            const labelColorClass = isDarkSquare 
              ? 'text-zinc-100/50' 
              : 'text-zinc-800/50';

            return (
              <div
                key={squareName}
                className={`relative flex-1 aspect-square flex items-center justify-center cursor-pointer select-none board-square`}
                style={{ backgroundColor: baseBgColor }}
                onClick={() => handleSquareClick(squareName)}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, squareName)}
              >
                {/* Last Move Highlight */}
                {(isLastMoveSrc || isLastMoveDst) && (
                  <div className="absolute inset-0 bg-yellow-500/20 mix-blend-overlay pointer-events-none" />
                )}

                {/* Selected Square Highlight */}
                {isSelected && (
                  <div className="absolute inset-0 bg-amber-400/30 ring-2 ring-amber-400 animate-pulse pointer-events-none" />
                )}

                {/* King in Check Highlight */}
                {isKingInCheck && (
                  <div className="absolute inset-0 bg-red-600/40 ring-4 ring-red-600 ring-inset animate-pulse pointer-events-none" />
                )}

                {/* Piece Rendering */}
                {piece && (
                  <div
                    draggable={!isThinking && piece.color === settings.playerColor}
                    onDragStart={(e) => onDragStart(e, squareName)}
                    className={`w-[85%] h-[85%] z-10 flex items-center justify-center transition-all ${
                      isThinking ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <Piece type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Legal Move Dot/Ring */}
                {isLegal && settings.showLegalMoves && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                    {piece ? (
                      // Capture ring
                      <div className="w-[82%] h-[82%] rounded-full border-4 border-amber-500/60" />
                    ) : (
                      // Empty square destination dot
                      <div className="w-4 h-4 rounded-full bg-amber-500/60 shadow-inner" />
                    )}
                  </div>
                )}

                {/* Board Rank Label (e.g. 1-8) */}
                {showRankLabel && (
                  <span className={`absolute top-1 left-1.5 text-[10px] font-bold ${labelColorClass}`}>
                    {rank}
                  </span>
                )}

                {/* Board File Label (e.g. a-h) */}
                {showFileLabel && (
                  <span className={`absolute bottom-1 right-1.5 text-[10px] font-bold ${labelColorClass}`}>
                    {file}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      );
    });
  };

  return (
    <div className={`w-full max-w-[620px] aspect-square rounded-xl overflow-hidden shadow-board border border-zinc-800 bg-zinc-900 select-none p-1`}>
      <div className="w-full h-full rounded-lg overflow-hidden flex flex-col">
        {renderGrid()}
      </div>
    </div>
  );
};
