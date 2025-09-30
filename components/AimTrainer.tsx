'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface Target {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface ScoreEntry {
  id: number;
  name: string;
  score: number;
  date: string;
}

type GameState = 'waiting' | 'countdown' | 'playing' | 'gameOver' | 'scoreboard';

export default function AimTrainer() {
  const [gameState, setGameState] = useState<GameState>('waiting');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [target, setTarget] = useState<Target | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [highScore, setHighScore] = useState(0);
  const [scoreboard, setScoreboard] = useState<ScoreEntry[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  const spawnTarget = useCallback(() => {
    if (!gameAreaRef.current) return;
    
    const gameAreaRect = gameAreaRef.current.getBoundingClientRect();
    const gameArea = { width: gameAreaRect.width, height: gameAreaRect.height };
    const targetSize = 50;
    
    const x = Math.random() * (gameArea.width - targetSize);
    const y = Math.random() * (gameArea.height - targetSize);
    
    setTarget({
      id: Date.now(),
      x,
      y,
      size: targetSize
    });
  }, []);

  // Laad high score en scoreboard uit localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('aimTrainerHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
    
    const savedScoreboard = localStorage.getItem('aimTrainerScoreboard');
    if (savedScoreboard) {
      setScoreboard(JSON.parse(savedScoreboard));
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (gameState === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'countdown' && countdown === 0) {
      setGameState('playing');
    }
  }, [gameState, countdown]);

  // Spawn eerste target wanneer het spel begint
  useEffect(() => {
    if (gameState === 'playing' && !target) {
      spawnTarget();
    }
  }, [gameState, target, spawnTarget]);

  // Game timer
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'playing' && timeLeft === 0) {
      setGameState('gameOver');
      setTarget(null); // Verwijder target als tijd om is
      // Update high score
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('aimTrainerHighScore', score.toString());
      }
      // Toon naam input als de score hoog genoeg is voor het scoreboard
      if (scoreboard.length < 10 || score > Math.min(...scoreboard.map(s => s.score))) {
        setShowNameInput(true);
      }
    }
  }, [gameState, timeLeft, score, highScore]);

  // Target auto-disappear timer
  useEffect(() => {
    if (target && gameState === 'playing') {
      const timer = setTimeout(() => {
        setTarget(null);
        // Spawn nieuwe target na delay
        setTimeout(() => {
          if (gameState === 'playing') {
            spawnTarget();
          }
        }, 300);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [target, gameState]);

  const startGame = () => {
    setGameState('countdown');
    setScore(0);
    setTimeLeft(30);
    setCountdown(3);
    setTarget(null);
    setShowNameInput(false);
    setPlayerName('');
  };

  const addToScoreboard = () => {
    if (!playerName.trim()) return;
    
    const newEntry: ScoreEntry = {
      id: Date.now(),
      name: playerName.trim(),
      score: score,
      date: new Date().toLocaleDateString('nl-NL')
    };
    
    const updatedScoreboard = [...scoreboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Houd alleen top 10
    
    setScoreboard(updatedScoreboard);
    localStorage.setItem('aimTrainerScoreboard', JSON.stringify(updatedScoreboard));
    setShowNameInput(false);
    setPlayerName('');
  };

  const viewScoreboard = () => {
    setGameState('scoreboard');
  };

  const backToMenu = () => {
    setGameState('waiting');
    setShowNameInput(false);
    setPlayerName('');
  };

  const handleTargetClick = (e: React.MouseEvent) => {
    if (gameState !== 'playing' || !target) return;
    
    e.stopPropagation();
    setScore(score + 1);
    setTarget(null);
    
    // Spawn nieuwe target na delay
    setTimeout(() => {
      if (gameState === 'playing') {
        spawnTarget();
      }
    }, 300);
  };

  const handleGameAreaClick = () => {
    if (gameState !== 'playing') return;
    // Klik naast target - geen actie
  };

  if (gameState === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(147, 51, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
            backgroundSize: '100px 100px'
          }}></div>
        </div>
        
        {/* Header */}
        <div className="relative z-10 bg-slate-800/50 backdrop-blur-sm border-b border-purple-500/30">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="text-2xl font-bold text-white tracking-wider">LEGION</div>
            <div className="flex space-x-8 text-white/80">
              <span className="hover:text-white transition-colors cursor-pointer">Bracket</span>
              <span className="hover:text-white transition-colors cursor-pointer">Clips</span>
              <span className="hover:text-white transition-colors cursor-pointer">Predictions</span>
            </div>
            <div className="text-white/80">EN</div>
          </div>
        </div>

        {/* Main content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
          {/* Event title */}
          <div className="text-center mb-12">
            <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 mb-4 tracking-wider">
              AIM TRAINER
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl">
              Voor en door Legion Gaming - Het ultieme platform voor precisie training
            </p>
          </div>

          {/* Game info cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-blue-600/20 backdrop-blur-sm border border-blue-500/30 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-400">30s</div>
              <div className="text-sm text-gray-300">Duration</div>
            </div>
            <div className="bg-purple-600/20 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">∞</div>
              <div className="text-sm text-gray-300">Targets</div>
            </div>
            <div className="bg-red-600/20 backdrop-blur-sm border border-red-500/30 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-400">{highScore}</div>
              <div className="text-sm text-gray-300">High Score</div>
            </div>
            <div className="bg-green-600/20 backdrop-blur-sm border border-green-500/30 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-400">1s</div>
              <div className="text-sm text-gray-300">Auto Disappear</div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-6">
            <button
              onClick={startGame}
              className="group relative px-12 py-4 bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white font-bold text-xl rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-red-500/25"
            >
              <span className="relative z-10">START TRAINING</span>
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
            
            <button
              onClick={viewScoreboard}
              className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-xl rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25"
            >
              <span className="relative z-10">LEADERBOARD</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(147, 51, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
            backgroundSize: '100px 100px'
          }}></div>
        </div>
        
        <div className="relative z-10 text-center">
          <div className="text-9xl md:text-[12rem] font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 mb-8 animate-pulse">
            {countdown}
          </div>
          <p className="text-3xl text-gray-300 font-bold tracking-wider">GET READY!</p>
          <div className="mt-8 flex justify-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full animate-ping" style={{animationDelay: '0.2s'}}></div>
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(147, 51, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
            backgroundSize: '100px 100px'
          }}></div>
        </div>
        
        <div className="relative z-10 text-center max-w-2xl mx-auto px-6">
          <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500 mb-8 tracking-wider">
            GAME OVER
          </h1>
          
          <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 mb-8">
            <div className="text-4xl font-bold text-white mb-4">
              Final Score: <span className="text-green-400">{score}</span>
            </div>
            <div className="text-2xl text-gray-300 mb-6">
              High Score: <span className="font-bold text-yellow-400">{highScore}</span>
            </div>
            {score > highScore && (
              <div className="text-2xl text-yellow-400 font-bold animate-bounce mb-4">
                🏆 NEW HIGH SCORE! 🏆
              </div>
            )}
            
            {/* Naam input voor scoreboard */}
            {showNameInput && (
              <div className="mb-6 p-4 bg-slate-700/50 rounded-lg border border-yellow-500/30">
                <p className="text-lg text-yellow-400 font-bold mb-4">
                  🎉 Je hebt een hoge score! Voer je naam in voor het scoreboard:
                </p>
                <div className="flex gap-4 justify-center">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Jouw naam..."
                    className="px-4 py-2 bg-slate-800 border border-purple-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                    maxLength={20}
                    onKeyPress={(e) => e.key === 'Enter' && addToScoreboard()}
                  />
                  <button
                    onClick={addToScoreboard}
                    className="px-6 py-2 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-bold rounded-lg transition-all duration-300"
                  >
                    Toevoegen
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex gap-4 justify-center">
            <button
              onClick={startGame}
              className="group relative px-8 py-3 bg-gradient-to-r from-green-600 to-cyan-600 hover:from-green-700 hover:to-cyan-700 text-white font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-green-500/25"
            >
              <span className="relative z-10">PLAY AGAIN</span>
              <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-cyan-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
            
            <button
              onClick={viewScoreboard}
              className="group relative px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25"
            >
              <span className="relative z-10">SCOREBOARD</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'scoreboard') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(147, 51, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
            backgroundSize: '100px 100px'
          }}></div>
        </div>
        
        {/* Header */}
        <div className="relative z-10 bg-slate-800/50 backdrop-blur-sm border-b border-purple-500/30">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="text-2xl font-bold text-white tracking-wider">LEGION</div>
            <div className="flex space-x-8 text-white/80">
              <span className="hover:text-white transition-colors cursor-pointer">Bracket</span>
              <span className="hover:text-white transition-colors cursor-pointer">Clips</span>
              <span className="hover:text-white transition-colors cursor-pointer">Predictions</span>
            </div>
            <div className="text-white/80">EN</div>
          </div>
        </div>

        {/* Scoreboard content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-6">
          <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 mb-8 tracking-wider">
            LEADERBOARD
          </h1>
          
          <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 w-full max-w-4xl">
            {scoreboard.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏆</div>
                <p className="text-2xl text-gray-300 mb-4">Nog geen scores!</p>
                <p className="text-gray-400">Speel een game om op het scoreboard te komen!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scoreboard.map((entry, index) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between p-4 rounded-lg transition-all duration-300 ${
                      index === 0 
                        ? 'bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-2 border-yellow-500/50' 
                        : index < 3 
                        ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30'
                        : 'bg-slate-700/30 border border-slate-600/30'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`text-2xl font-bold ${
                        index === 0 ? 'text-yellow-400' : 
                        index === 1 ? 'text-gray-300' : 
                        index === 2 ? 'text-orange-400' : 
                        'text-gray-400'
                      }`}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                      </div>
                      <div>
                        <div className="text-xl font-bold text-white">{entry.name}</div>
                        <div className="text-sm text-gray-400">{entry.date}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-green-400">{entry.score}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-8 flex gap-4">
            <button
              onClick={backToMenu}
              className="group relative px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25"
            >
              <span className="relative z-10">BACK TO MENU</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
            
            <button
              onClick={startGame}
              className="group relative px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-green-500/25"
            >
              <span className="relative z-10">PLAY NOW</span>
              <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(147, 51, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
          backgroundSize: '100px 100px'
        }}></div>
      </div>
      
      {/* Header */}
      <div className="relative z-10 bg-slate-800/50 backdrop-blur-sm border-b border-purple-500/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-white tracking-wider">LEGION</div>
          <div className="flex space-x-8 text-white/80">
            <span className="hover:text-white transition-colors cursor-pointer">Bracket</span>
            <span className="hover:text-white transition-colors cursor-pointer">Clips</span>
            <span className="hover:text-white transition-colors cursor-pointer">Predictions</span>
          </div>
          <div className="text-white/80">EN</div>
        </div>
      </div>

      {/* Main game area */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-6">
        {/* Score display */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 mb-8 flex gap-12">
          <div className="text-center">
            <div className="text-4xl font-bold text-green-400">{score}</div>
            <div className="text-sm text-gray-300 uppercase tracking-wider">Score</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-red-400">{timeLeft}</div>
            <div className="text-sm text-gray-300 uppercase tracking-wider">Time Left</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-yellow-400">{highScore}</div>
            <div className="text-sm text-gray-300 uppercase tracking-wider">High Score</div>
          </div>
        </div>

        {/* Game area */}
        <div
          ref={gameAreaRef}
          className="relative bg-slate-900 border-4 border-purple-500 rounded-2xl shadow-2xl cursor-crosshair overflow-hidden"
          style={{ width: '800px', height: '600px' }}
          onClick={handleGameAreaClick}
        >
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="w-full h-full" style={{
              backgroundImage: 'linear-gradient(rgba(147, 51, 234, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(147, 51, 234, 0.3) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}></div>
          </div>
          
          {/* Target */}
          {target && (
            <div
              className="absolute bg-gradient-to-br from-red-500 to-pink-500 rounded-full cursor-pointer transition-all duration-200 hover:scale-110 shadow-2xl shadow-red-500/50 animate-pulse"
              style={{
                left: target.x,
                top: target.y,
                width: target.size,
                height: target.size,
                boxShadow: '0 0 20px rgba(239, 68, 68, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.2)'
              }}
              onClick={handleTargetClick}
            >
              {/* Inner glow effect */}
              <div className="absolute inset-2 bg-gradient-to-br from-red-400 to-pink-400 rounded-full opacity-80"></div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 text-center">
          <p className="text-xl text-gray-300 font-bold tracking-wider">
            🎯 Klik op de rode cirkels om punten te scoren! 🎯
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Targets verdwijnen automatisch na 1 seconde
          </p>
        </div>
      </div>
    </div>
  );
}
