import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Minus, 
  X, 
  Divide, 
  RotateCcw, 
  Trophy, 
  Timer, 
  CheckCircle2, 
  XCircle,
  Play,
  Settings2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Operation = 'add' | 'subtract' | 'multiply' | 'divide' | 'mixed';
type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'menu' | 'playing' | 'finished';

interface Question {
  num1: number;
  num2: number;
  op: string;
  answer: number;
}

const DIFFICULTY_CONFIG = {
  easy: { range: 10, time: 30 },
  medium: { range: 50, time: 45 },
  hard: { range: 100, time: 60 },
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [operation, setOperation] = useState<Operation>('add');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const generateQuestion = useCallback(() => {
    const config = DIFFICULTY_CONFIG[difficulty];
    let op = operation;
    if (op === 'mixed') {
      const ops: Operation[] = ['add', 'subtract', 'multiply', 'divide'];
      op = ops[Math.floor(Math.random() * ops.length)];
    }

    let n1 = Math.floor(Math.random() * config.range) + 1;
    let n2 = Math.floor(Math.random() * config.range) + 1;
    let ans = 0;
    let opSymbol = '';

    switch (op) {
      case 'add':
        ans = n1 + n2;
        opSymbol = '+';
        break;
      case 'subtract':
        if (n1 < n2) [n1, n2] = [n2, n1];
        ans = n1 - n2;
        opSymbol = '-';
        break;
      case 'multiply':
        // For easy/medium, keep multiplication range smaller
        const mRange = difficulty === 'hard' ? config.range : 12;
        n1 = Math.floor(Math.random() * mRange) + 1;
        n2 = Math.floor(Math.random() * mRange) + 1;
        ans = n1 * n2;
        opSymbol = '×';
        break;
      case 'divide':
        // Ensure clean division
        const dRange = difficulty === 'hard' ? config.range : 12;
        n2 = Math.floor(Math.random() * dRange) + 1;
        ans = Math.floor(Math.random() * dRange) + 1;
        n1 = n2 * ans;
        opSymbol = '÷';
        break;
    }

    setCurrentQuestion({ num1: n1, num2: n2, op: opSymbol, answer: ans });
    setUserAnswer('');
    setFeedback(null);
  }, [difficulty, operation]);

  const startGame = () => {
    setScore(0);
    setTotalQuestions(0);
    setTimeLeft(DIFFICULTY_CONFIG[difficulty].time);
    setGameState('playing');
    generateQuestion();
  };

  const handleAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !userAnswer) return;

    const isCorrect = parseInt(userAnswer) === currentQuestion.answer;
    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback('correct');
      setTimeout(() => {
        setTotalQuestions(t => t + 1);
        generateQuestion();
      }, 500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setUserAnswer('');
      }, 500);
    }
  };

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('finished');
    }
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (gameState === 'playing' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [gameState, currentQuestion]);

  return (
    <div className="min-h-screen bg-emerald-50 text-emerald-950 font-sans selection:bg-emerald-200 overflow-hidden relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-200/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200/30 rounded-full blur-3xl animate-pulse delay-700" />
      <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-yellow-200/30 rounded-full blur-3xl animate-pulse delay-1000" />

      <main className="container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-screen relative z-10">
        <AnimatePresence mode="wait">
          {gameState === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md"
            >
              <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4 text-emerald-600">
                    <Play className="w-8 h-8 fill-current" />
                  </div>
                  <CardTitle className="text-3xl font-bold tracking-tight text-emerald-800">Vibrant Math Quest</CardTitle>
                  <CardDescription className="text-emerald-600/80">Test your arithmetic skills in a fun way!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                      <Settings2 className="w-4 h-4" /> Select Operation
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['add', 'subtract', 'multiply', 'divide', 'mixed'] as Operation[]).map((op) => (
                        <Button
                          key={op}
                          variant={operation === op ? 'default' : 'outline'}
                          className={cn(
                            "capitalize transition-all duration-300",
                            operation === op ? "bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-200" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          )}
                          onClick={() => setOperation(op)}
                        >
                          {op === 'mixed' ? 'Mixed' : op}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                      <Trophy className="w-4 h-4" /> Difficulty
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                        <Button
                          key={diff}
                          variant={difficulty === diff ? 'default' : 'outline'}
                          className={cn(
                            "capitalize transition-all duration-300",
                            difficulty === diff 
                              ? diff === 'easy' ? "bg-emerald-500 hover:bg-emerald-600" : diff === 'medium' ? "bg-blue-500 hover:bg-blue-600" : "bg-yellow-500 hover:bg-yellow-600"
                              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          )}
                          onClick={() => setDifficulty(diff)}
                        >
                          {diff}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    className="w-full h-12 text-lg font-bold bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-200 transition-all active:scale-95"
                    onClick={startGame}
                  >
                    Start Quest
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {gameState === 'playing' && currentQuestion && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="w-full max-w-lg"
            >
              <div className="mb-8 flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                  <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                    <Timer className="w-4 h-4 text-blue-500" />
                    <span className={cn("font-mono font-bold", timeLeft < 10 ? "text-red-500 animate-pulse" : "text-blue-700")}>
                      {timeLeft}s
                    </span>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span className="font-bold text-emerald-700">{score}</span>
                  </div>
                </div>
                <Badge variant="outline" className="bg-emerald-100/50 border-emerald-200 text-emerald-700 capitalize">
                  {difficulty} • {operation}
                </Badge>
              </div>

              <Progress 
                value={(timeLeft / DIFFICULTY_CONFIG[difficulty].time) * 100} 
                className="h-2 mb-8 bg-emerald-100"
              />

              <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden">
                <CardContent className="pt-12 pb-12 text-center relative">
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.5 }}
                        className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
                      >
                        {feedback === 'correct' ? (
                          <CheckCircle2 className="w-32 h-32 text-emerald-500/40" />
                        ) : (
                          <XCircle className="w-32 h-32 text-red-500/40" />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-center justify-center gap-8 text-6xl md:text-8xl font-black text-emerald-900 mb-12">
                    <motion.span
                      key={`${currentQuestion.num1}-${currentQuestion.num2}`}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                    >
                      {currentQuestion.num1}
                    </motion.span>
                    <span className="text-blue-500">{currentQuestion.op}</span>
                    <motion.span
                      key={`${currentQuestion.num2}-${currentQuestion.num1}`}
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                    >
                      {currentQuestion.num2}
                    </motion.span>
                  </div>

                  <form onSubmit={handleAnswer} className="max-w-xs mx-auto">
                    <Input
                      ref={inputRef}
                      type="number"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="?"
                      className="h-20 text-4xl text-center font-bold border-4 border-emerald-100 focus-visible:ring-emerald-500 focus-visible:border-emerald-500 rounded-2xl bg-emerald-50/50"
                    />
                    <Button type="submit" className="hidden">Submit</Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md"
            >
              <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md text-center">
                <CardHeader>
                  <div className="mx-auto w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mb-4 text-yellow-600">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <CardTitle className="text-4xl font-black text-emerald-800">Quest Complete!</CardTitle>
                  <CardDescription className="text-emerald-600">You did an amazing job!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-emerald-50 p-6 rounded-2xl border-2 border-emerald-100">
                      <p className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-1">Score</p>
                      <p className="text-4xl font-black text-emerald-900">{score}</p>
                    </div>
                    <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-100">
                      <p className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-1">Accuracy</p>
                      <p className="text-4xl font-black text-blue-900">
                        {totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0}%
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-emerald-600/70 italic">
                      {score > 20 ? "You're a math wizard! 🧙‍♂️" : score > 10 ? "Great progress! Keep it up! 🚀" : "Keep practicing, you're getting better! 🌱"}
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button 
                    className="w-full h-12 text-lg font-bold bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-200"
                    onClick={startGame}
                  >
                    Try Again
                  </Button>
                  <Button 
                    variant="ghost"
                    className="w-full text-emerald-600 hover:bg-emerald-50"
                    onClick={() => setGameState('menu')}
                  >
                    Back to Menu
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Elements for extra vibrancy */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className={cn(
              "absolute rounded-full opacity-20",
              i % 3 === 0 ? "bg-emerald-400" : i % 3 === 1 ? "bg-blue-400" : "bg-yellow-400"
            )}
            style={{
              width: Math.random() * 100 + 50,
              height: Math.random() * 100 + 50,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, Math.random() * 100 - 50],
              x: [0, Math.random() * 100 - 50],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}
