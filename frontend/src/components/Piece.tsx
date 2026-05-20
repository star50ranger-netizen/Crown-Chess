import React from 'react';

interface PieceProps {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'w' | 'b';
  className?: string;
}

export const Piece: React.FC<PieceProps> = ({ type, color, className = '' }) => {
  const isWhite = color === 'w';

  // Gradient IDs to ensure uniqueness in SVG definitions
  const fillGradientId = isWhite ? 'white-piece-gradient' : 'black-piece-gradient';
  const glowId = isWhite ? 'white-piece-glow' : 'black-piece-glow';

  // Base styling for the SVGs: White pieces get a bright silver-platinum look with dark charcoal borders,
  // Black pieces get a dark carbon/obsidian look with rich bronze/gold highlights.
  const svgProps = {
    viewBox: "0 0 45 45",
    className: `w-full h-full select-none drop-shadow-md transition-transform duration-150 active:scale-95 ${className}`,
    xmlns: "http://www.w3.org/2000/svg"
  };

  // Shared gradients defs
  const renderDefs = () => (
    <defs>
      {/* Premium White Piece: Platinum to White gradient */}
      <linearGradient id="white-piece-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f8f9fa" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </linearGradient>

      {/* Premium Black Piece: Deep Obsidian/Charcoal to Gunmetal gradient */}
      <linearGradient id="black-piece-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2d3238" />
        <stop offset="40%" stopColor="#1e2227" />
        <stop offset="100%" stopColor="#0f1115" />
      </linearGradient>

      {/* Glow effects for highlights */}
      <filter id="white-piece-glow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="1.5" result="blur" />
        <feComponentTransfer in="blur" result="glow1">
          <feFuncA type="linear" slope="0.4" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode in="glow1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <filter id="black-piece-glow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="1.5" result="blur" />
        <feComponentTransfer in="blur" result="glow1">
          <feFuncA type="linear" slope="0.5" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode in="glow1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );

  const fill = `url(#${fillGradientId})`;
  // Stroke: White has slate-800 outline; Black has a metallic gold/bronze outline for that ultra-premium feel.
  const stroke = isWhite ? '#1e293b' : '#c5a880';
  const strokeWidth = 1.5;
  const strokeLinejoin = "round" as const;

  const commonStyle = {
    fill,
    stroke,
    strokeWidth,
    strokeLinejoin,
  };

  switch (type) {
    case 'p': // Pawn
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            <path d="M22.5,9 C24.24,9 25.65,10.41 25.65,12.15 C25.65,13.89 24.24,15.3 22.5,15.3 C20.76,15.3 19.35,13.89 19.35,12.15 C19.35,10.41 20.76,9 22.5,9 z" />
            <path d="M22.5,18.5 C22.5,18.5 25.5,19 25.5,21.5 C25.5,24 23.5,27.5 27,29.5 L29.5,32 L15.5,32 L18,29.5 C21.5,27.5 19.5,24 19.5,21.5 C19.5,19 22.5,18.5 22.5,18.5 z" />
            <path d="M14,35 L31,35 L31,38 L14,38 L14,35 z" />
          </g>
          {/* Subtle inner highlight overlay for 3D appearance */}
          <path d="M21.5,10.5 C22,10 23,10 23.5,10.5" stroke={isWhite ? '#ffffff' : '#575f6a'} strokeWidth="0.8" fill="none" opacity="0.6" />
        </svg>
      );

    case 'r': // Rook
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            <path d="M9,39 L36,39 L36,36 L9,36 L9,39 z" />
            <path d="M12,36 L33,36 L30,19 L15,19 L12,36 z" />
            <path d="M13,19 L32,19 L35,11 L30.5,11 L30.5,14 L26.5,14 L26.5,11 L18.5,11 L18.5,14 L14.5,14 L14.5,11 L10,11 L13,19 z" />
          </g>
          {/* Decorative lines to add structure and premium feel */}
          <line x1="14" y1="28" x2="31" y2="28" stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="14" y1="23" x2="31" y2="23" stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );

    case 'n': // Knight
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            <path d="M 22,10 C 22,10 19,11 16,15 C 13,19 13,24 13,24 C 13,24 14.5,22 17,22 C 17,22 15,24 14,27 C 13,30 14,33 16,34.5 C 18,36 21,37 21,37 C 21,37 20,35.5 20,33.5 C 20,31.5 22,30 23.5,30 C 25,30 25.5,31.5 25.5,31.5 C 25.5,31.5 24.5,29.5 26,28 C 27.5,26.5 30.5,26 31.5,26 C 32.5,26 33,27 33,27 C 33,27 33.5,25.5 32,23.5 C 30.5,21.5 28.5,20.5 28.5,20.5 C 28.5,20.5 29.5,18.5 28,15.5 C 26.5,12.5 22,10 22,10 z" />
            <path d="M9.5,39 L35.5,39 L33,35 L12,35 L9.5,39 z" />
          </g>
          {/* Knight's Eye */}
          <circle cx="18" cy="16.5" r="1.5" fill={isWhite ? '#1e293b' : '#c5a880'} />
        </svg>
      );

    case 'b': // Bishop
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            <path d="M9,36 L36,36 L33,39 L12,39 L9,36 z" />
            <path d="M15,36 L30,36 C30,36 32.5,32 32.5,28 C32.5,24 30.5,21.5 30.5,21.5 L28,24 L25,18.5 L26.5,15.5 L22.5,14 L18.5,15.5 L20,18.5 L17,24 L14.5,21.5 C14.5,21.5 12.5,24 12.5,28 C12.5,32 15,36 15,36 z" />
            {/* Crown top sphere */}
            <circle cx="22.5" cy="11.5" r="2.2" />
          </g>
          {/* Diagonal cut of the Bishop's Mitre */}
          <path d="M17.5,20.5 L27.5,25.5" stroke={stroke} strokeWidth={strokeWidth + 0.5} />
        </svg>
      );

    case 'q': // Queen
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z" />
            <path d="M 12.5,36 L 32.5,36 L 31,23 L 14,23 L 12.5,36 z" />
            <path d="M 14,23 L 31,23 L 34.5,14 L 28.5,20 L 22.5,12 L 16.5,20 L 10.5,14 L 14,23 z" />
            {/* Jewels on crown tips */}
            <circle cx="10.5" cy="13.5" r="1.5" />
            <circle cx="16.5" cy="19.5" r="1.5" />
            <circle cx="22.5" cy="11.5" r="1.5" />
            <circle cx="28.5" cy="19.5" r="1.5" />
            <circle cx="34.5" cy="13.5" r="1.5" />
          </g>
        </svg>
      );

    case 'k': // King
      return (
        <svg {...svgProps}>
          {renderDefs()}
          <g style={commonStyle}>
            {/* Base */}
            <path d="M9,39 L36,39 L36,36 L9,36 L9,39 z" />
            <path d="M12.5,36 L32.5,36 L31.5,24 L13.5,24 L12.5,36 z" />
            {/* Crown structure */}
            <path d="M13.5,24 L31.5,24 C31.5,24 33.5,16 28.5,18 C23.5,20 22.5,13.5 22.5,13.5 C22.5,13.5 21.5,20 16.5,18 C11.5,16 13.5,24 13.5,24 z" />
            {/* Cross on top */}
            <path d="M22.5,7 L22.5,13 M19.5,9.5 L25.5,9.5" stroke={stroke} strokeWidth={strokeWidth + 0.5} strokeLinecap="round" />
          </g>
          {/* Subtle jewel accent */}
          <rect x="21" y="27" width="3" height="3" rx="0.5" fill={isWhite ? '#3b82f6' : '#d4af37'} opacity="0.8" />
        </svg>
      );

    default:
      return null;
  }
};
