"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function ArcadeMenu() {
  const games = [
    { id: 'flappy-bird', name: "Flappy Red", status: "ONLINE" },
    { id: 'reaction', name: "Reaction Test", status: "MAINTENANCE" },
    { id: 'tic-tac-toe', name: "Tic Tac Toe", status: "MAINTENANCE" },
    { id: 'speed-clicker', name: "Speed Clicker", status: "MAINTENANCE" }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-mono selection:bg-red-600 p-8 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl text-center mb-16 mt-12"
      >
        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">
          Select <span className="text-red-600">Game</span>
        </h1>
        <div className="h-1 w-24 bg-red-600 mx-auto mt-6" />
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl"
      >
        {games.map((game, index) => (
          <Link href={`/${game.id}`} key={game.id}>
            <div className="group relative border-2 border-zinc-900 bg-zinc-950 p-8 rounded-2xl cursor-pointer hover:border-red-600 transition-all duration-300 h-full">
              <div className="flex justify-between items-start mb-8">
                <div className="text-zinc-800 font-black text-5xl group-hover:text-red-900/30 transition-colors">
                  0{index + 1}
                </div>
                <div className={`text-xs font-bold px-2 py-1 rounded ${game.status === 'ONLINE' ? 'bg-red-900/50 text-red-500' : 'bg-zinc-900 text-zinc-500'}`}>
                  {game.status}
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white uppercase tracking-wider group-hover:text-red-500 transition-colors">
                {game.name}
              </h2>
            </div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}