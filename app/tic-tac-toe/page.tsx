"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6]             // diagonals
];

export default function TicTacToeEngine() {
  const [board, setBoard] = useState<Array<string | null>>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [scores, setScores] = useState({ x: 0, o: 0 });

  const checkWinner = (squares: Array<string | null>) => {
    for (let i = 0; i < WINNING_LINES.length; i++) {
      const [a, b, c] = WINNING_LINES[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: WINNING_LINES[i] };
      }
    }
    return null;
  };

  const result = checkWinner(board);
  const winner = result?.winner;
  const winningLine = result?.line || [];
  const isDraw = !winner && board.every(Boolean);

  const handleClick = (index: number) => {
    if (board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setIsXNext(!isXNext);

    // Update scores silently
    const newResult = checkWinner(newBoard);
    if (newResult?.winner === 'X') setScores(s => ({ ...s, x: s.x + 1 }));
    if (newResult?.winner === 'O') setScores(s => ({ ...s, o: s.o + 1 }));
  };

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    // Loser goes first next game to keep it fair
    if (winner === 'X') setIsXNext(false);
    if (winner === 'O') setIsXNext(true);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-mono selection:bg-red-600 p-4">
      {/* Header */}
      <div className="w-full max-w-[500px] mb-8 flex justify-between items-center">
        <Link href="/" className="text-zinc-500 hover:text-red-500 uppercase font-bold text-sm tracking-wider transition-colors">
          &larr; Back to Menu
        </Link>
        <div className="flex gap-4 text-sm font-bold uppercase tracking-widest">
          <span className="text-red-500">X: {scores.x}</span>
          <span className="text-zinc-500">|</span>
          <span className="text-white">O: {scores.o}</span>
        </div>
      </div>

      {/* Game Status */}
      <div className="h-16 flex items-center justify-center mb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={winner ? 'winner' : isDraw ? 'draw' : 'playing'}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`text-3xl font-black uppercase tracking-widest ${
              winner === 'X' ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]' : 
              winner === 'O' ? 'text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 
              isDraw ? 'text-zinc-500' : 'text-zinc-400'
            }`}
          >
            {winner ? `${winner} TAKES THE ROUND` : isDraw ? "STALEMATE" : `TURN: ${isXNext ? 'X' : 'O'}`}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Grid */}
      <div className="relative bg-zinc-900 p-3 rounded-2xl border-2 border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="grid grid-cols-3 gap-3">
          {board.map((cell, index) => {
            const isWinningCell = winningLine.includes(index);
            return (
              <motion.button
                key={index}
                whileHover={!cell && !winner ? { scale: 0.95 } : {}}
                whileTap={!cell && !winner ? { scale: 0.9 } : {}}
                onClick={() => handleClick(index)}
                className={`w-28 h-28 flex items-center justify-center text-7xl font-black rounded-xl transition-colors ${
                  isWinningCell && cell === 'X' ? 'bg-red-950 border-2 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)]' :
                  isWinningCell && cell === 'O' ? 'bg-zinc-800 border-2 border-white shadow-[0_0_30px_rgba(255,255,255,0.2)]' :
                  'bg-black border-2 border-zinc-950 hover:border-zinc-800'
                }`}
              >
                <AnimatePresence>
                  {cell && (
                    <motion.span
                      initial={{ scale: 0, rotate: cell === 'X' ? -45 : 45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className={cell === 'X' ? 'text-red-500' : 'text-white'}
                    >
                      {cell}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="h-20 mt-8 flex items-center justify-center">
        <AnimatePresence>
          {(winner || isDraw) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={resetBoard}
              className="px-8 py-3 bg-red-600 text-black font-black uppercase tracking-widest text-lg rounded-full hover:bg-red-500 active:scale-95 transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)]"
            >
              Play Again
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}