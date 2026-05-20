import React from 'react';
import { 
  Undo2, 
  RotateCcw, 
  Sparkles, 
  Settings2, 
  Volume2, 
  VolumeX, 
  Eye, 
  EyeOff, 
  Globe, 
  Cpu 
} from 'lucide-react';
import { Difficulty, PlayerColor, ChessTheme, ChessMove, CapturedPieces, GameSettings, GameStatus } from '../types/chess';
import { Piece } from './Piece';

interface SidebarProps {
  history: ChessMove[];
  capturedPieces: CapturedPieces;
  status: GameStatus;
  isThinking: boolean;
  settings: GameSettings;
  apiError: string | null;
  resetGame: () => void;
  undoMove: () => void;
  updateSettings: (updates: Partial<GameSettings>) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  history,
  capturedPieces,
  status,
  isThinking,
  settings,
  apiError,
  resetGame,
  undoMove,
  updateSettings,
}) => {
  // Theme options
  const themes: { id: ChessTheme; name: string; bg: string }[] = [
    { id: 'green', name: 'Classic Green', bg: 'bg-[#769656]' },
    { id: 'walnut', name: 'Walnut Wood', bg: 'bg-[#784b2c]' },
    { id: 'obsidian', name: 'Obsidian Slate', bg: 'bg-[#475569]' },
    { id: 'crimson', name: 'Royal Crimson', bg: 'bg-[#881337]' },
    { id: 'midnight', name: 'Midnight Indigo', bg: 'bg-[#3730a3]' },
  ];

  // Material Value Calculation
  const getMaterialScore = (count: Record<string, number>) => {
    return (
      (count.p || 0) * 1 +
      (count.n || 0) * 3 +
      (count.b || 0) * 3 +
      (count.r || 0) * 5 +
      (count.q || 0) * 9
    );
  };

  const whiteCapturedScore = getMaterialScore(capturedPieces.w); // white captured black pieces
  const blackCapturedScore = getMaterialScore(capturedPieces.b); // black captured white pieces

  const whiteAdvantage = whiteCapturedScore > blackCapturedScore ? whiteCapturedScore - blackCapturedScore : 0;
  const blackAdvantage = blackCapturedScore > whiteCapturedScore ? blackCapturedScore - whiteCapturedScore : 0;

  // Format captured pieces to list them
  const renderCapturedSection = (color: 'w' | 'b', count: Record<string, number>, advantage: number) => {
    const piecesOrder: ('q' | 'r' | 'b' | 'n' | 'p')[] = ['q', 'r', 'b', 'n', 'p'];
    // Captured pieces are rendered in the color opposite to the capturer
    const pieceColor = color === 'w' ? 'b' : 'w';

    return (
      <div className="flex items-center flex-wrap gap-1 min-h-[28px]">
        {piecesOrder.map(type => {
          const qty = count[type];
          if (!qty || qty <= 0) return null;
          
          return (
            <div key={type} className="flex items-center bg-zinc-800/40 rounded px-1.5 py-0.5 border border-zinc-700/30">
              <div className="w-4 h-4 flex items-center justify-center">
                <Piece type={type} color={pieceColor} className="scale-110" />
              </div>
              {qty > 1 && <span className="text-[10px] ml-0.5 font-bold text-zinc-400">×{qty}</span>}
            </div>
          );
        })}
        {advantage > 0 && (
          <span className="text-xs font-semibold text-gold-400 ml-1.5">+{advantage}</span>
        )}
      </div>
    );
  };

  // Group history moves into pairs
  const renderMoveHistory = () => {
    const moves: React.ReactNode[] = [];
    for (let i = 0; i < history.length; i += 2) {
      const moveIndex = Math.floor(i / 2) + 1;
      const whiteMove = history[i];
      const blackMove = history[i + 1];

      moves.push(
        <tr key={moveIndex} className="border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-colors">
          <td className="py-1.5 px-3 text-zinc-500 font-mono text-xs w-12">{moveIndex}.</td>
          <td className="py-1.5 px-2 text-zinc-200 font-semibold font-mono text-sm">{whiteMove.san}</td>
          <td className="py-1.5 px-2 text-zinc-400 font-mono text-sm">{blackMove ? blackMove.san : ''}</td>
        </tr>
      );
    }

    if (history.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-zinc-500 py-8 text-center">
          <Sparkles className="w-5 h-5 text-zinc-600 mb-2" />
          <p className="text-xs">No moves played yet.</p>
          <p className="text-[10px] text-zinc-600 mt-1">Make your first move to start the duel.</p>
        </div>
      );
    }

    return (
      <div className="overflow-y-auto max-h-[160px] pr-1 w-full border border-zinc-800/50 rounded-lg bg-zinc-950/40">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500 text-[10px] uppercase font-bold bg-zinc-900/40">
              <th className="py-1 px-3">#</th>
              <th className="py-1 px-2">White</th>
              <th className="py-1 px-2">Black</th>
            </tr>
          </thead>
          <tbody>{moves}</tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="w-full lg:w-[380px] bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 shadow-premium flex flex-col gap-6 select-none font-sans">
      
      {/* 1. MATCH STATUS PANEL */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-bold tracking-wider text-zinc-500 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            Match Status
          </span>
          {/* Connection Status Badge */}
          {apiError ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
              <Cpu className="w-2.5 h-2.5" /> Local engine
            </span>
          ) : (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" /> Cloud Engine
            </span>
          )}
        </div>

        {/* Turn indicator */}
        <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex items-center justify-between shadow-inner">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-500">
              {isThinking ? 'Opponent is thinking' : 'Active turn'}
            </span>
            <span className="text-sm font-semibold font-display tracking-wide text-zinc-100 mt-0.5">
              {isThinking ? (
                <span className="flex items-center gap-1.5 text-gold-400">
                  AI is calculating...
                </span>
              ) : (
                settings.playerColor === history[history.length - 1]?.color ? (
                  <span className="text-gold-400">Player's Turn</span>
                ) : (
                  <span className="text-zinc-100">Your Turn</span>
                )
              )}
            </span>
          </div>

          <div className="relative flex items-center justify-center">
            {isThinking ? (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-gold-500"></span>
              </span>
            ) : (
              <span className={`h-2.5 w-2.5 rounded-full ${
                history[history.length - 1]?.color === 'w' ? 'bg-zinc-100' : 'bg-zinc-700'
              }`} />
            )}
          </div>
        </div>
      </div>

      {/* 2. MATERIAL ADVANTAGE PANEL */}
      <div className="flex flex-col gap-3 bg-zinc-950/20 p-4 border border-zinc-800/40 rounded-xl">
        <span className="text-xs uppercase font-bold tracking-wider text-zinc-500">Captured Materials</span>
        
        {/* Opponent Captured Pieces (what player captured) */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold text-zinc-500">You captured:</span>
          {renderCapturedSection(
            settings.playerColor, 
            settings.playerColor === 'w' ? capturedPieces.w : capturedPieces.b,
            settings.playerColor === 'w' ? whiteAdvantage : blackAdvantage
          )}
        </div>

        <div className="border-t border-zinc-800/50 my-1"></div>

        {/* Player Captured Pieces (what AI captured) */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold text-zinc-500">AI captured:</span>
          {renderCapturedSection(
            settings.playerColor === 'w' ? 'b' : 'w', 
            settings.playerColor === 'w' ? capturedPieces.b : capturedPieces.w,
            settings.playerColor === 'w' ? blackAdvantage : whiteAdvantage
          )}
        </div>
      </div>

      {/* 3. MOVE HISTORY */}
      <div className="flex flex-col gap-2 flex-grow">
        <span className="text-xs uppercase font-bold tracking-wider text-zinc-500">Move Log</span>
        {renderMoveHistory()}
      </div>

      {/* 4. SETTINGS & PREFERENCES */}
      <div className="flex flex-col gap-4 border-t border-zinc-800/80 pt-5">
        <span className="text-xs uppercase font-bold tracking-wider text-zinc-500 flex items-center gap-1.5">
          <Settings2 className="w-3.5 h-3.5" />
          Settings
        </span>

        {/* Difficulty Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-zinc-400">Engine Difficulty</label>
          <div className="grid grid-cols-4 gap-1 bg-zinc-950/60 p-1 border border-zinc-800 rounded-lg">
            {(['easy', 'medium', 'hard', 'master'] as Difficulty[]).map(d => (
              <button
                key={d}
                onClick={() => updateSettings({ difficulty: d })}
                disabled={isThinking}
                className={`py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                  settings.difficulty === d
                    ? 'bg-gold-500 text-zinc-950 shadow-md font-extrabold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 disabled:opacity-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Player Color Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-zinc-400">Play As</label>
          <div className="grid grid-cols-2 gap-1 bg-zinc-950/60 p-1 border border-zinc-800 rounded-lg">
            <button
              onClick={() => updateSettings({ playerColor: 'w' })}
              disabled={isThinking || history.length > 0}
              className={`py-1 text-xs font-semibold rounded-md transition-all ${
                settings.playerColor === 'w'
                  ? 'bg-zinc-100 text-zinc-900 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 disabled:opacity-40'
              }`}
            >
              White
            </button>
            <button
              onClick={() => updateSettings({ playerColor: 'b' })}
              disabled={isThinking || history.length > 0}
              className={`py-1 text-xs font-semibold rounded-md transition-all ${
                settings.playerColor === 'b'
                  ? 'bg-zinc-800 text-zinc-100 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 disabled:opacity-40'
              }`}
            >
              Black
            </button>
          </div>
          {history.length > 0 && (
            <span className="text-[9px] text-zinc-500 italic mt-0.5">Reset game to change side.</span>
          )}
        </div>

        {/* Theme Picker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-zinc-400">Board Style</label>
          <div className="flex items-center justify-between gap-1 bg-zinc-950/60 p-1.5 border border-zinc-800 rounded-lg overflow-x-auto">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => updateSettings({ theme: t.id })}
                title={t.name}
                className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${
                  settings.theme === t.id
                    ? 'border-gold-400 scale-110 shadow-glow'
                    : 'border-transparent hover:scale-105'
                }`}
              >
                <span className={`w-5 h-5 rounded-full ${t.bg}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Preferences Toggles */}
        <div className="flex items-center justify-between gap-4">
          {/* Sound Toggle */}
          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              settings.soundEnabled 
                ? 'bg-gold-500/10 text-gold-400 border-gold-500/30' 
                : 'bg-zinc-800/30 text-zinc-500 border-zinc-800'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {settings.soundEnabled ? 'Sound On' : 'Muted'}
          </button>

          {/* Legal Moves Toggle */}
          <button
            onClick={() => updateSettings({ showLegalMoves: !settings.showLegalMoves })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              settings.showLegalMoves 
                ? 'bg-gold-500/10 text-gold-400 border-gold-500/30' 
                : 'bg-zinc-800/30 text-zinc-500 border-zinc-800'
            }`}
          >
            {settings.showLegalMoves ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {settings.showLegalMoves ? 'Hints On' : 'Hints Off'}
          </button>
        </div>
      </div>

      {/* 5. ACTION BUTTONS */}
      <div className="grid grid-cols-2 gap-2 border-t border-zinc-800/80 pt-5 mt-auto">
        <button
          onClick={undoMove}
          disabled={isThinking || history.length === 0}
          className="flex items-center justify-center gap-2 py-2 px-3 bg-zinc-800 hover:bg-zinc-700/80 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-200 text-xs font-bold rounded-xl transition-all border border-zinc-700/30"
          title="Undo last move"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </button>

        <button
          onClick={resetGame}
          className="flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-zinc-950 text-xs font-extrabold rounded-xl shadow-md transition-all"
          title="Restart chess game"
        >
          <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
          Restart
        </button>
      </div>

    </div>
  );
};
