import React, { useState, useEffect } from 'react';
import { useChessGame } from './hooks/useChessGame';
import { Board } from './components/Board';
import { Sidebar } from './components/Sidebar';
import { Modal } from './components/Modal';
import { Crown, Cpu, User, RefreshCw, AlertCircle } from 'lucide-react';
import { Difficulty } from './types/chess';

function App() {
  const {
    board,
    turn,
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
  } = useChessGame();

  const [showGameOverModal, setShowGameOverModal] = useState(false);

  // Trigger Modal on Game Over
  useEffect(() => {
    if (status !== 'idle' && status !== 'playing') {
      setShowGameOverModal(true);
    } else {
      setShowGameOverModal(false);
    }
  }, [status]);

  const difficultyColors: Record<Difficulty, string> = {
    easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    hard: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    master: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };

  return (
    <div className={`theme-${settings.theme} min-h-screen bg-zinc-950 text-zinc-100 flex flex-col transition-all duration-300`}>
      {/* 1. Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-gold-400 to-gold-600 p-1.5 rounded-lg shadow-md">
            <Crown className="w-6 h-6 text-zinc-950 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display tracking-wider bg-gradient-to-r from-zinc-50 via-gold-200 to-gold-400 bg-clip-text text-transparent">
              CROWN CHESS
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-widest leading-none mt-0.5">PREMIUM AI OPPONENT</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={resetGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Match
          </button>
        </div>
      </header>

      {/* 2. Main Layout Container */}
      <main className="flex-grow flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 p-4 lg:p-8 max-w-7xl mx-auto w-full">
        
        {/* Game Area (AI Profile + Board + Player Profile) */}
        <div className="flex-grow flex flex-col items-center gap-4 max-w-[620px] w-full">
          
          {/* AI opponent card (Top of the board) */}
          <div className="w-full flex items-center justify-between bg-zinc-900/40 border border-zinc-900 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-gold-400">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-zinc-200">CrownEngine</span>
                  <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded border ${difficultyColors[settings.difficulty]}`}>
                    {settings.difficulty}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-500">
                  {settings.playerColor === 'w' ? 'Black pieces' : 'White pieces'}
                </span>
              </div>
            </div>

            {/* AI thinking state spinner */}
            {isThinking && (
              <div className="flex items-center gap-2 text-xs text-gold-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-ping" />
                Thinking...
              </div>
            )}
          </div>

          {/* Interactive Chessboard */}
          <Board
            board={board}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            lastMove={lastMove}
            kingInCheckSquare={kingInCheckSquare}
            settings={settings}
            isThinking={isThinking}
            handleSquareClick={handleSquareClick}
            handleDragStart={handleDragStart}
            handleDrop={handleDrop}
          />

          {/* Player card (Bottom of the board) */}
          <div className="w-full flex items-center justify-between bg-zinc-900/40 border border-zinc-900 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400">
                <User className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-zinc-200">You</span>
                <span className="text-[10px] text-zinc-500">
                  {settings.playerColor === 'w' ? 'White pieces' : 'Black pieces'}
                </span>
              </div>
            </div>

            {/* Side Indicator dot */}
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full border ${
                settings.playerColor === 'w' ? 'bg-zinc-100 border-zinc-300' : 'bg-zinc-800 border-zinc-700'
              }`} />
              <span className="text-xs text-zinc-400 font-semibold uppercase">
                {settings.playerColor === 'w' ? 'White' : 'Black'}
              </span>
            </div>
          </div>

          {/* Banner if game is over but modal was closed */}
          {status !== 'idle' && status !== 'playing' && !showGameOverModal && (
            <div className="w-full bg-gold-500/10 border border-gold-500/30 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs text-gold-400 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Game over ({status}). You are reviewing the board.
              </span>
              <button 
                onClick={resetGame}
                className="text-[10px] font-bold uppercase tracking-wider bg-gold-500 hover:bg-gold-400 text-zinc-950 py-1 px-3 rounded-lg shadow transition-all"
              >
                Play Again
              </button>
            </div>
          )}

        </div>

        {/* Sidebar Controls (Move logs, captures, difficulty, settings, actions) */}
        <Sidebar
          history={history}
          capturedPieces={capturedPieces}
          status={status}
          isThinking={isThinking}
          settings={settings}
          apiError={apiError}
          resetGame={resetGame}
          undoMove={undoMove}
          updateSettings={updateSettings}
        />

      </main>

      {/* 3. Game Over Modal */}
      <Modal
        status={status}
        playerColor={settings.playerColor}
        turn={turn}
        isOpen={showGameOverModal}
        onClose={() => setShowGameOverModal(false)}
        onRestart={resetGame}
      />
    </div>
  );
}

export default App;
