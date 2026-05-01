"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';

const GRAVITY = 0.25;        // Was 0.5 - Pulls you down much slower
const JUMP_STRENGTH = -5.5;  // Was -8.0 - Softer jump to balance the low gravity
const PIPE_SPEED = 2.5;      // Was 4.0 - Pipes move across the screen slower
const PIPE_SPAWN_RATE = 140; // Was 100 - More breathing room between pipes
const GAP_SIZE = 240;        // Was 170 - Much wider gaps to fly through
const PIPE_WIDTH = 60;

export default function FlappyRedEngine() {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const birdY = useRef(250);
  const velocity = useRef(0);
  const pipes = useRef<{x: number, topHeight: number, passed: boolean}[]>([]);

  const resetGame = useCallback(() => {
    birdY.current = 250;
    velocity.current = 0;
    pipes.current = [];
    setScore(0);
    setGameState('start');
  }, []);

  const jump = useCallback(() => {
    if (gameState === 'gameover') {
      resetGame();
      return;
    }
    if (gameState === 'start') {
      setGameState('playing');
    }
    velocity.current = JUMP_STRENGTH;
  }, [gameState, resetGame]);

  // Handle Spacebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') jump();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jump]);

  // Main Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // Clear canvas
      ctx.fillStyle = '#09090b'; // zinc-950
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw background score
      ctx.fillStyle = '#18181b'; // zinc-900
      ctx.font = '900 150px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(score.toString(), canvas.width / 2, canvas.height / 2);

      if (gameState === 'playing') {
        // Apply Physics
        velocity.current += GRAVITY;
        birdY.current += velocity.current;
        frameRef.current++;

        // Spawn Pipes
        if (frameRef.current % PIPE_SPAWN_RATE === 0) {
          const minPipeHeight = 50;
          const maxPipeHeight = canvas.height - GAP_SIZE - minPipeHeight;
          const topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1)) + minPipeHeight;
          
          pipes.current.push({
            x: canvas.width,
            topHeight: topHeight,
            passed: false
          });
        }

        // Move and cleanup pipes
        pipes.current.forEach(pipe => {
          pipe.x -= PIPE_SPEED;

          // Score point
          if (!pipe.passed && pipe.x + PIPE_WIDTH < 100) {
            pipe.passed = true;
            setScore(s => s + 1);
          }
        });

        pipes.current = pipes.current.filter(pipe => pipe.x + PIPE_WIDTH > 0);

        // Collision Detection
        const birdRect = { x: 100, y: birdY.current, width: 30, height: 30 };

        // Floor / Ceiling collision
        if (birdY.current > canvas.height - 30 || birdY.current < 0) {
          setGameState('gameover');
        }

        // Pipe collision
        pipes.current.forEach(pipe => {
          const topPipeRect = { x: pipe.x, y: 0, width: PIPE_WIDTH, height: pipe.topHeight };
          const bottomPipeRect = { x: pipe.x, y: pipe.topHeight + GAP_SIZE, width: PIPE_WIDTH, height: canvas.height - pipe.topHeight - GAP_SIZE };

          if (
            (birdRect.x < topPipeRect.x + topPipeRect.width &&
             birdRect.x + birdRect.width > topPipeRect.x &&
             birdRect.y < topPipeRect.y + topPipeRect.height &&
             birdRect.y + birdRect.height > topPipeRect.y) ||
            (birdRect.x < bottomPipeRect.x + bottomPipeRect.width &&
             birdRect.x + birdRect.width > bottomPipeRect.x &&
             birdRect.y < bottomPipeRect.y + bottomPipeRect.height &&
             birdRect.y + birdRect.height > bottomPipeRect.y)
          ) {
            setGameState('gameover');
          }
        });
      }

      // Draw Pipes
      ctx.fillStyle = '#ef4444'; // red-500
      pipes.current.forEach(pipe => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.topHeight + GAP_SIZE, PIPE_WIDTH, canvas.height - pipe.topHeight - GAP_SIZE);
      });

      // Draw Bird (with rotation)
      ctx.save();
      ctx.translate(100 + 15, birdY.current + 15);
      
      // Calculate rotation based on velocity
      let rotation = 0;
      if (gameState === 'playing') {
        rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (velocity.current * 0.1)));
      } else if (gameState === 'gameover') {
        rotation = Math.PI / 2; // Nose dive
      }
      
      ctx.rotate(rotation);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-15, -15, 30, 30);
      
      // Bird Eye
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(5, -5, 6, 6);
      ctx.restore();

      // UI Overlays
      if (gameState === 'start') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 30px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CLICK OR SPACE TO FLAP', canvas.width / 2, canvas.height / 2);
      } else if (gameState === 'gameover') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = '900 50px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CRASHED', canvas.width / 2, canvas.height / 2 - 30);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('CLICK TO RESTART', canvas.width / 2, canvas.height / 2 + 30);
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [gameState, score]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-mono selection:bg-red-600 p-4">
      <div className="w-full max-w-[500px] mb-4 flex justify-between items-center">
        <Link href="/" className="text-zinc-500 hover:text-red-500 uppercase font-bold text-sm tracking-wider transition-colors">
          &larr; Back to Menu
        </Link>
        <div className="text-red-500 font-black text-2xl uppercase">Score: {score}</div>
      </div>
      
      <div 
        className="relative border-4 border-zinc-900 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.1)] cursor-pointer"
        onClick={jump}
      >
        <canvas 
          ref={canvasRef}
          width={500} 
          height={600}
          className="bg-zinc-950 max-w-full touch-none"
        />
      </div>
    </div>
  );
}