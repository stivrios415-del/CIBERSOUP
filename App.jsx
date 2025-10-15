import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

const Button = ({ children, onClick, className = '', variant = 'default' }) => {
  const baseStyles = "px-6 py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4";
  
  const variants = {
    default: "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/25",
    secondary: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/25",
    ghost: "bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm border border-white/20"
  };
  
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
};

const Shield = ({ className }) => <span className={className}>🛡️</span>;
const Trophy = ({ className }) => <span className={className}>🏆</span>;
const Sparkles = ({ className }) => <span className={className}>✨</span>;

const wordsByLevel = [
  {
    level: 1,
    words: ['HACKER', 'VIRUS', 'RED', 'CLAVE', 'DATOS'],
    gridSize: 8,
    time: 60
  },
  {
    level: 2,
    words: ['FIREWALL', 'MALWARE', 'PHISHING', 'CIFRADO', 'BACKUP'],
    gridSize: 12,
    time: 180
  },
  {
    level: 3,
    words: ['ANTIVIRUS', 'ENCRIPTACION', 'RANSOMWARE', 'PROTOCOLO', 'VULNERABLE'],
    gridSize: 14,
    time: 180
  },
  {
    level: 4,
    words: ['BIOMETRIA', 'HACKTIVISMO', 'CIBERATAQUE', 'RESPALDO', 'ANTISPYWARE'],
    gridSize: 16,
    time: 180
  },
  {
    level: 5,
    words: ['CONCIENCIACION', 'CRIPTOGRAFIA', 'VULNERABILIDAD', 'CERTIFICACION', 'SEGURIDAD'],
    gridSize: 18,
    time: 240
  }
];

function generateWordSearch(words, size) {
  const grid = Array(size).fill(null).map(() => Array(size).fill(''));
  const positions = [];
  
  const directions = [
    [0, 1], [1, 0], [1, 1], [1, -1]
  ];
  
  words.forEach(word => {
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 100) {
      const direction = directions[Math.floor(Math.random() * directions.length)];
      const startRow = Math.floor(Math.random() * size);
      const startCol = Math.floor(Math.random() * size);
      
      const endRow = startRow + direction[0] * (word.length - 1);
      const endCol = startCol + direction[1] * (word.length - 1);
      
      if (endRow >= 0 && endRow < size && endCol >= 0 && endCol < size) {
        let canPlace = true;
        const wordPositions = [];
        
        for (let i = 0; i < word.length; i++) {
          const row = startRow + direction[0] * i;
          const col = startCol + direction[1] * i;
          
          if (grid[row][col] !== '' && grid[row][col] !== word[i]) {
            canPlace = false;
            break;
          }
          wordPositions.push({ row, col });
        }
        
        if (canPlace) {
          for (let i = 0; i < word.length; i++) {
            const row = startRow + direction[0] * i;
            const col = startCol + direction[1] * i;
            grid[row][col] = word[i];
          }
          positions.push({ word, positions: wordPositions });
          placed = true;
        }
      }
      attempts++;
    }
  });
  
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (grid[i][j] === '') {
        grid[i][j] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }
  
  return { grid, positions };
}

function App() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [gameState, setGameState] = useState('menu'); // menu, playing, victory
  const [grid, setGrid] = useState([]);
  const [wordPositions, setWordPositions] = useState([]);
  const [foundWords, setFoundWords] = useState([]);
  const [selectedCells, setSelectedCells] = useState([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showRobot, setShowRobot] = useState(false);
  const [robotMessage, setRobotMessage] = useState('');
  const [score, setScore] = useState(0);

  const startLevel = (levelIndex) => {
    const level = wordsByLevel[levelIndex];
    const { grid: newGrid, positions } = generateWordSearch(level.words, level.gridSize);
    setGrid(newGrid);
    setWordPositions(positions);
    setFoundWords([]);
    setSelectedCells([]);
    setTimeLeft(level.time);
    setGameState('playing');
    setCurrentLevel(levelIndex);
  };

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'playing' && timeLeft === 0) {
      setGameState('gameOver');
    }
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (gameState === 'playing' && foundWords.length === wordsByLevel[currentLevel].words.length) {
      setGameState('victory');
      setScore(score + timeLeft * 10 + foundWords.length * 50);
      setRobotMessage(`¡Nivel ${currentLevel + 1} Completado!`);
      setShowRobot(true);
    }
  }, [foundWords, gameState, currentLevel]);

  const handleMouseDown = (row, col) => {
    if (gameState !== 'playing') return;
    setIsSelecting(true);
    setSelectedCells([{ row, col }]);
  };

  const handleMouseEnter = (row, col) => {
    if (gameState !== 'playing' || !isSelecting || selectedCells.length === 0) return;
    
    const first = selectedCells[0];
    const rowDir = Math.sign(row - first.row);
    const colDir = Math.sign(col - first.col);
    
    const newCells = [];
    const steps = Math.max(Math.abs(row - first.row), Math.abs(col - first.col));
    
    for (let i = 0; i <= steps; i++) {
      newCells.push({
        row: first.row + rowDir * i,
        col: first.col + colDir * i
      });
    }
    
    setSelectedCells(newCells);
  };

  const handleMouseUp = () => {
    if (gameState !== 'playing') return;
    
    if (selectedCells.length > 1) {
      checkWord();
    }
    setIsSelecting(false);
    setSelectedCells([]);
  };

  const checkWord = () => {
    const selectedWord = selectedCells.map(cell => grid[cell.row][cell.col]).join('');
    const reversedWord = selectedWord.split('').reverse().join('');
    
    const foundWord = wordPositions.find(wp => 
      (wp.word === selectedWord || wp.word === reversedWord) && 
      !foundWords.includes(wp.word)
    );
    
    if (foundWord) {
      setFoundWords([...foundWords, foundWord.word]);
      setRobotMessage('¡Palabra Correcta! +50 puntos');
      setShowRobot(true);
      setScore(score + 50);
      setTimeout(() => setShowRobot(false), 2000);
    }
  };

  const isCellSelected = (row, col) => {
    return selectedCells.some(cell => cell.row === row && cell.col === col);
  };

  const isCellFound = (row, col) => {
    return wordPositions.some(wp => 
      foundWords.includes(wp.word) && 
      wp.positions.some(pos => pos.row === row && pos.col === col)
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const nextLevel = () => {
    if (currentLevel < wordsByLevel.length - 1) {
      startLevel(currentLevel + 1);
    } else {
      setGameState('menu');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Pantalla de Menú */}
        <AnimatePresence>
          {gameState === 'menu' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="text-center"
            >
              <motion.div
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                className="mb-8"
              >
                <div className="flex items-center justify-center gap-4 mb-4">
                  <Shield className="text-4xl" />
                  <h1 className="text-6xl font-bold text-white">Sopa de Letras</h1>
                  <Shield className="text-4xl" />
                </div>
                <p className="text-2xl text-cyan-300">Ciberseguridad</p>
              </motion.div>

              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white/10 backdrop-blur-lg rounded-3xl p-12 max-w-4xl mx-auto border border-white/20"
              >
                <Sparkles className="text-6xl mx-auto mb-6" />
                <h2 className="text-4xl font-bold text-white mb-6">¡Bienvenidos Chicos!</h2>
                <p className="text-xl text-gray-300 mb-8">
                  Encuentra las palabras relacionadas con ciberseguridad antes de que se agote el tiempo.
                  Demuestra tus conocimientos y conviértete en un experto derechos reservados.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                  {wordsByLevel.map((level, index) => (
                    <motion.div
                      key={level.level}
                      whileHover={{ scale: 1.05 }}
                      className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm border border-white/20"
                    >
                      <h3 className="text-xl font-bold text-white mb-2">Nivel {level.level}</h3>
                      <p className="text-cyan-300 mb-1 text-sm">{level.words.length} palabras</p>
                      <p className="text-gray-300 text-xs mb-1">Grid: {level.gridSize}x{level.gridSize}</p>
                      <p className="text-gray-300 text-xs mb-2">Tiempo: {formatTime(level.time)}</p>
                      <Button
                        onClick={() => startLevel(index)}
                        className="w-full text-sm py-2"
                      >
                        Nivel {level.level}
                      </Button>
                    </motion.div>
                  ))}
                </div>

                <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20">
                  <h3 className="text-2xl font-bold text-white mb-4">Puntuación Total</h3>
                  <p className="text-4xl font-bold text-cyan-400">{score} puntos</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Juego en Progreso */}
        <AnimatePresence>
          {gameState === 'playing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-[1fr,300px] gap-6"
            >
              {/* Header del Juego */}
              <motion.div
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                className="lg:col-span-2 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Shield className="text-3xl" />
                    <div>
                      <h1 className="text-3xl font-bold text-white">Nivel {currentLevel + 1}</h1>
                      <p className="text-cyan-300">Ciberseguridad - {wordsByLevel[currentLevel].gridSize}x{wordsByLevel[currentLevel].gridSize}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-6">
                    <div className="text-center">
                      <p className="text-sm text-cyan-300">Tiempo</p>
                      <p className={`text-2xl font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-green-400'}`}>
                        {formatTime(timeLeft)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-cyan-300">Puntos</p>
                      <p className="text-2xl font-bold text-white">{score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-cyan-300">Encontradas</p>
                      <p className="text-2xl font-bold text-white">
                        {foundWords.length}/{wordsByLevel[currentLevel].words.length}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Grid de la Sopa de Letras */}
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
              >
                <div 
                  className="grid gap-1 mx-auto mb-4"
                  style={{ 
                    gridTemplateColumns: `repeat(${grid.length}, minmax(0, 1fr))`,
                    maxWidth: '600px'
                  }}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  {grid.map((row, rowIndex) =>
                    row.map((letter, colIndex) => (
                      <motion.div
                        key={`${rowIndex}-${colIndex}`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className={`
                          aspect-square flex items-center justify-center
                          text-lg font-bold rounded-lg cursor-pointer
                          transition-all duration-200 border-2
                          ${isCellFound(rowIndex, colIndex) 
                            ? 'bg-green-500 text-white border-green-400 shadow-lg shadow-green-500/50' 
                            : isCellSelected(rowIndex, colIndex)
                            ? 'bg-cyan-400 text-blue-900 border-cyan-300 shadow-lg shadow-cyan-400/50'
                            : 'bg-white/20 text-white border-white/30 hover:bg-white/30'
                          }
                        `}
                        onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                        onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                      >
                        {letter}
                      </motion.div>
                    ))
                  )}
                </div>
                
                <Button
                  onClick={() => setGameState('menu')}
                  variant="ghost"
                  className="w-full"
                >
                  Volver al Menú
                </Button>
              </motion.div>

              {/* Lista de Palabras */}
              <motion.div
                initial={{ x: 50 }}
                animate={{ x: 0 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
              >
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="text-2xl" />
                  Palabras por Encontrar
                </h2>
                <div className="space-y-3">
                  {wordsByLevel[currentLevel].words.map((word) => (
                    <motion.div
                      key={word}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className={`
                        p-3 rounded-xl font-semibold transition-all duration-300 border-2
                        ${foundWords.includes(word)
                          ? 'bg-green-500 text-white border-green-400 shadow-lg line-through'
                          : 'bg-white/20 text-white border-white/20'
                        }
                      `}
                    >
                      {word}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pantalla de Victoria */}
        <AnimatePresence>
          {gameState === 'victory' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-3xl p-12 text-center max-w-md border-4 border-white"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 360]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Trophy className="text-8xl mx-auto mb-6" />
                </motion.div>
                <h2 className="text-5xl font-bold text-white mb-4">¡Victoria!</h2>
                <p className="text-2xl text-white mb-4">
                  Nivel {currentLevel + 1} Completado
                </p>
                <p className="text-xl text-white mb-2">
                  Puntos ganados: +{timeLeft * 10 + foundWords.length * 50}
                </p>
                <p className="text-2xl font-bold text-white mb-6">
                  Puntuación Total: {score}
                </p>
                
                <div className="space-y-4">
                  {currentLevel < wordsByLevel.length - 1 ? (
                    <Button
                      onClick={nextLevel}
                      className="w-full text-lg py-4"
                    >
                      {currentLevel === wordsByLevel.length - 2 ? 'Nivel Final' : 'Siguiente Nivel'}
                    </Button>
                  ) : (
                    <div className="text-center mb-4">
                      <p className="text-3xl text-white mb-2">¡Felicidades!</p>
                      <p className="text-xl text-white">Has completado todos los niveles</p>
                    </div>
                  )}
                  <Button
                    onClick={() => setGameState('menu')}
                    variant="ghost"
                    className="w-full text-lg py-4"
                  >
                    Volver al Menú
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Robot Animado */}
        <AnimatePresence>
          {showRobot && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40"
            >
              <div className="bg-gradient-to-br from-cyan-400 to-blue-500 rounded-3xl p-8 shadow-2xl border-4 border-white">
                <motion.div
                  animate={{ 
                    y: [0, -20, 0],
                  }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="text-center"
                >
                  <div className="text-6xl mb-4">🤖</div>
                  <p className="text-2xl font-bold text-white">
                    {robotMessage}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;