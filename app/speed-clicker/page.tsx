"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

type GameState = 'idle' | 'playing' | 'done';

export default function SpeedClickerEngine() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('done');
    }

    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const handleMash = (e: React.PointerEvent | React.MouseEvent) => {
    // Prevent selecting text while mashing
    e.preventDefault(); 

    if (gameState === 'idle') {
      setGameState('playing');
      setClicks(1);
      setTimeLeft(10);
    } else if (gameState === 'playing') {
      setClicks((c) => c + 1);
    }
  };

  const reset = () => {
    setGameState('idle');
    setClicks(0);
    setTimeLeft(10);
  };

  const getCPS = () => (clicks / 10).toFixed(1);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-mono selection:bg-red-600 p-4 touch-none">
      {/* Header */}
      <div className="w-full max-w-[500px] mb-8 flex justify-between items-center">
        <Link href="/" className="text-zinc-500 hover:text-red-500 uppercase font-bold text-sm tracking-wider transition-colors">
          &larr; Back to Menu
        </Link>
        <div className="text-red-500 font-black text-xl uppercase">
          {gameState === 'done' ? `CPS: ${getCPS()}` : '10 SECONDS'}
        </div>
      </div>

      {/* Main Game Area */}
      <div className="w-full max-w-[500px] bg-zinc-950 border-4 border-zinc-900 rounded-3xl p-8 flex flex-col items-center shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        
        {/* Timer Display */}
        <div className={`text-7xl font-black mb-8 tabular-nums tracking-tighter ${timeLeft <= 3 && gameState === 'playing' ? 'text-red-500 animate-pulse' : 'text-white'}`}>
          00:{timeLeft.toString().padStart(2, '0')}
        </div>

        {/* Score Display */}
        <div className="text-zinc-500 text-sm uppercase font-bold tracking-widest mb-2">Total Clicks</div>
        <div className="text-5xl font-black text-red-500 mb-12">
          {clicks}
        </div>

        {/* Mash Button */}
        <motion.button
          onPointerDown={handleMash}
          disabled={gameState === 'done'}
          whileTap={gameState !== 'done' ? { scale: 0.92 } : {}}
          className={`w-full py-12 rounded-2xl flex items-center justify-center transition-colors select-none ${
            gameState === 'done' 
              ? 'bg-zinc-900 text-zinc-700 cursor-not-allowed' 
              : 'bg-red-600 text-black cursor-pointer hover:bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]'
          }`}
        >
          <span className="text-4xl font-black uppercase tracking-tighter">
            {gameState === 'idle' ? 'CLICK TO START' : gameState === 'playing' ? 'MASH!' : 'TIME UP'}
          </span>
        </motion.button>

        {/* Post-Game Controls */}
        <div className="h-16 mt-6 flex items-center justify-center">
          <AnimatePresence>
            {gameState === 'done' && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={reset}
                className="text-white border-b-2 border-red-600 pb-1 font-bold uppercase tracking-widest hover:text-red-500 transition-colors"
              >
                Try Again
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}