"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

type GameState = 'idle' | 'waiting' | 'ready' | 'result' | 'early';

export default function ReactionTestEngine() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);
  
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // We use a ref to directly mutate the background color bypassing React's render 
  // cycle for the exact moment the screen needs to turn red. This eliminates frame lag.
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleInput = (e: React.PointerEvent | React.TouchEvent) => {
    // Prevent default to stop mobile browsers from adding a 300ms tap delay
    e.preventDefault(); 

    if (gameState === 'idle' || gameState === 'result' || gameState === 'early') {
      setGameState('waiting');
      setReactionTime(null);
      
      const delay = Math.random() * 4000 + 2000;
      
      timeoutRef.current = setTimeout(() => {
        setGameState('ready');
        
        // Force the color change directly on the DOM for zero-latency visual update
        if (containerRef.current) {
          containerRef.current.style.backgroundColor = '#dc2626'; // tailwind red-600
        }

        // Use requestAnimationFrame to start the timer at the exact moment the browser paints the red frame
        requestAnimationFrame(() => {
          startTimeRef.current = performance.now();
        });

      }, delay);

    } else if (gameState === 'waiting') {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setGameState('early');

    } else if (gameState === 'ready') {
      const endTime = performance.now();
      const timeTaken = Math.round(endTime - startTimeRef.current);
      
      setReactionTime(timeTaken);
      setGameState('result');
      
      // Reset the direct DOM style so React can take control back
      if (containerRef.current) {
        containerRef.current.style.backgroundColor = '';
      }
      
      if (!bestTime || timeTaken < bestTime) {
        setBestTime(timeTaken);
      }
    }
  };

  const getStyles = () => {
    switch (gameState) {
      case 'idle':
        return "bg-zinc-950 border-zinc-800 text-white hover:border-red-600";
      case 'waiting':
        return "bg-red-950 border-red-900 text-red-500";
      case 'ready':
        // The background color is handled by the direct DOM ref for speed, 
        // but we keep the shadow/text changes here
        return "border-red-500 text-white shadow-[0_0_100px_rgba(239,68,68,0.5)]";
      case 'early':
        return "bg-zinc-900 border-zinc-700 text-zinc-500";
      case 'result':
        return "bg-zinc-950 border-red-600 text-white";
      default:
        return "bg-zinc-950 border-zinc-800";
    }
  };

  const getMessage = () => {
    switch (gameState) {
      case 'idle':
        return { main: "REACTION TEST", sub: "Click to start." };
      case 'waiting':
        return { main: "WAIT FOR RED", sub: "Don't click yet..." };
      case 'ready':
        return { main: "CLICK NOW!", sub: "" };
      case 'early':
        return { main: "TOO SOON", sub: "You flinched. Click to try again." };
      case 'result':
        return { main: `${reactionTime} ms`, sub: "Click to try again." };
    }
  };

  const content = getMessage();

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-mono selection:bg-red-600 p-4 touch-none">
      <div className="w-full max-w-[600px] mb-8 flex justify-between items-center">
        <Link href="/" className="text-zinc-500 hover:text-red-500 uppercase font-bold text-sm tracking-wider transition-colors">
          &larr; Back to Menu
        </Link>
        <div className="text-red-500 font-black text-xl uppercase">
          Best: {bestTime ? `${bestTime} ms` : '---'}
        </div>
      </div>

      <div 
        ref={containerRef}
        onPointerDown={handleInput}
        className={`w-full max-w-[600px] h-[400px] border-4 rounded-3xl cursor-pointer flex flex-col items-center justify-center transition-none select-none active:scale-[0.98] ${getStyles()}`}
      >
        <div className="text-center px-4 pointer-events-none">
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4">
            {content.main}
          </h1>
          <p className={`text-xl font-bold uppercase tracking-widest ${gameState === 'ready' ? 'hidden' : ''}`}>
            {content.sub}
          </p>
        </div>
      </div>

      <div className="mt-12 max-w-[600px] text-center text-zinc-600 text-sm uppercase font-bold tracking-widest">
        <p>Test your raw input speed. Sub 200ms is elite.</p>
      </div>
    </div>
  );
}