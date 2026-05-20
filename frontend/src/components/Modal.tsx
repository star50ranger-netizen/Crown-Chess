import React from 'react';
import { Trophy, RotateCcw, Eye, AlertCircle, AlertTriangle } from 'lucide-react';
import { GameStatus, PlayerColor } from '../types/chess';

interface ModalProps {
  status: GameStatus;
  playerColor: PlayerColor;
  turn: 'w' | 'b';
  isOpen: boolean;
  onClose: () => void;
  onRestart: () => void;
}

export const Modal: React.FC<ModalProps> = ({
  status,
  playerColor,
  turn,
  isOpen,
  onClose,
  onRestart,
}) => {
  if (!isOpen) return null;

  // Determine game results
  const isDraw = ['draw', 'stalemate', 'threefold', 'insufficient', 'timeout'].includes(status);
  const isCheckmate = status === 'checkmate';

  let title = 'Game Over';
  let subtitle = '';
  let outcomeType: 'victory' | 'defeat' | 'draw' = 'draw';

  if (isCheckmate) {
    // In chess.js, the player whose turn it is is the one checkmated
    const isPlayerCheckmated = turn === playerColor;
    
    if (isPlayerCheckmated) {
      title = 'Defeat';
      subtitle = 'The AI has checkmated your King.';
      outcomeType = 'defeat';
    } else {
      title = 'Victory!';
      subtitle = 'Congratulations! You checkmated the AI.';
      outcomeType = 'victory';
    }
  } else if (isDraw) {
    outcomeType = 'draw';
    if (status === 'stalemate') {
      title = 'Stalemate';
      subtitle = 'Draw: The active player has no legal moves and is not in check.';
    } else if (status === 'threefold') {
      title = 'Threefold Repetition';
      subtitle = 'Draw: The same board position has occurred three times.';
    } else if (status === 'insufficient') {
      title = 'Insufficient Material';
      subtitle = 'Draw: Neither player has enough pieces to force a checkmate.';
    } else {
      title = 'Draw';
      subtitle = 'The game has ended in a draw.';
    }
  }

  // Outcome Icon styling
  const renderIcon = () => {
    switch (outcomeType) {
      case 'victory':
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500 text-emerald-400 animate-bounce-gentle">
            <Trophy className="w-8 h-8" />
          </div>
        );
      case 'defeat':
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-rose-500/10 border-2 border-rose-500 text-rose-400">
            <AlertTriangle className="w-8 h-8" />
          </div>
        );
      case 'draw':
      default:
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-500/10 border-2 border-amber-500 text-amber-400">
            <AlertCircle className="w-8 h-8" />
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-premium text-center z-10 transform transition-all scale-100">
        
        {renderIcon()}

        <h3 className="text-2xl font-bold font-display text-zinc-100 mt-4 tracking-wide">
          {title}
        </h3>
        
        <p className="text-sm text-zinc-400 mt-2 px-2 leading-relaxed">
          {subtitle}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 mt-6 justify-center">
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-sm rounded-xl transition-all border border-zinc-700/30 w-full sm:w-auto Order-2 sm:order-1"
          >
            <Eye className="w-4 h-4" />
            Review Board
          </button>
          
          <button
            onClick={() => {
              onRestart();
              onClose();
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-6 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-zinc-950 font-extrabold text-sm rounded-xl shadow-md transition-all w-full sm:w-auto order-1 sm:order-2"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};
