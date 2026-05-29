import { useState, useEffect, useRef, type FormEvent } from 'react';
import type { Preset, TimerPhase } from '../types';
import { Play, Pause, AlertTriangle, ArrowRight, CornerRightDown, BrainCircuit, FastForward } from 'lucide-react';

interface TimerProps {
  preset: Preset;
  onAddInboxItem: (text: string) => void;
  onTimerComplete: (
    presetId: string,
    memo: { completedWhat: string; nextStep: string; bottlenecks: string },
    actualTimeSpent: number
  ) => void;
  onCancel: () => void;
}

export default function Timer({
  preset,
  onAddInboxItem,
  onTimerComplete,
  onCancel,
}: TimerProps) {
  // Determine duration based on category
  const getDurations = () => {
    switch (preset.timeCategory) {
      case '5':
        return { focus: 4 * 60, memo: 1 * 60, total: 5 };
      case '15':
        return { focus: 12 * 60, memo: 3 * 60, total: 15 };
      case '30':
      default:
        return { focus: 25 * 60, memo: 5 * 60, total: 30 };
    }
  };

  const durations = getDurations();

  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [timeLeft, setTimeLeft] = useState(durations.focus);
  const [isRunning, setIsRunning] = useState(true);
  const [isSimulatedFast, setIsSimulatedFast] = useState(false); // Debug 100x speed
  
  // Escape Mind (よそ見メモ) State
  const [showEscapeModal, setShowEscapeModal] = useState(false);
  const [escapeText, setEscapeText] = useState('');
  
  // Future Memo State
  const [completedWhat, setCompletedWhat] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [bottlenecks, setBottlenecks] = useState('');

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sound cues (Using browser synthesis to avoid assets path issue)
  const playBeep = (freq = 440, duration = 0.3) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.log('Audio Context not allowed yet', e);
    }
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      const speed = isSimulatedFast ? 10 : 1000; // 100x fast if simulated
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, speed);
    } else if (timeLeft === 0) {
      if (phase === 'focus') {
        // Switch to memo phase
        playBeep(523.25, 0.5); // C5 note
        setTimeout(() => playBeep(659.25, 0.5), 200); // E5 note
        setPhase('memo');
        setTimeLeft(durations.memo);
      } else {
        // Final completion
        handleComplete();
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isRunning, timeLeft, phase, isSimulatedFast]);

  const handleEscapeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!escapeText.trim()) return;
    onAddInboxItem(escapeText.trim());
    setEscapeText('');
    setShowEscapeModal(false);
    setIsRunning(true);
  };

  const handleComplete = () => {
    playBeep(880, 0.5); // A5 note
    const actualTimeSpent = durations.total;
    onTimerComplete(
      preset.id,
      {
        completedWhat: completedWhat.trim() || '作業完了',
        nextStep: nextStep.trim() || '未設定',
        bottlenecks: bottlenecks.trim() || 'なし',
      },
      actualTimeSpent
    );
  };

  const skipToMemo = () => {
    if (phase === 'focus') {
      setPhase('memo');
      setTimeLeft(durations.memo);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent =
    ((phase === 'focus' ? durations.focus - timeLeft : durations.memo - timeLeft) /
      (phase === 'focus' ? durations.focus : durations.memo)) *
    100;

  return (
    <div className="fixed inset-0 z-40 bg-premium-bg flex flex-col items-center justify-center p-6 animate-fade-in overflow-y-auto">
      {/* Background Pulse Glow */}
      <div
        className={`absolute w-[500px] h-[500px] rounded-full glow-blur top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors duration-1000 ${
          phase === 'focus' ? 'bg-premium-focus/20 animate-pulse-slow' : 'bg-premium-accent/15'
        }`}
      />

      {/* Top Header Controls (こっそりデバッグモード付) */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white rounded-lg border border-white/5 bg-white/5 transition-all active:scale-95"
        >
          セッションを中断
        </button>

        <div className="flex items-center gap-3">
          {/* 100x Debug switch */}
          <button
            onClick={() => setIsSimulatedFast((prev) => !prev)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[10px] font-semibold transition-all ${
              isSimulatedFast
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'border-white/5 bg-white/5 text-gray-500 hover:text-gray-300'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            100倍速デバッグ
          </button>
        </div>
      </div>

      <div className="w-full max-w-2xl text-center space-y-8 z-10 py-12">
        {/* Task Title Indicator */}
        <div className="space-y-2">
          <span className="text-[10px] tracking-[0.2em] font-bold text-premium-accent uppercase">
            {phase === 'focus' ? 'Focus Phase (集中)' : 'Baton Phase (引き継ぎ入力)'}
          </span>
          <h2 className="text-2xl md:text-3xl font-medium text-white max-w-lg mx-auto truncate font-sans px-4">
            {preset.title}
          </h2>
          
          {/* Last Time Memo (未来へのバトン) */}
          {preset.lastMemo && phase === 'focus' && (
            <div className="max-w-md mx-auto p-3.5 rounded-xl border border-premium-accent/20 bg-premium-accent/5 text-left text-xs animate-fade-in">
              <p className="text-[10px] font-semibold text-premium-accent mb-1 flex items-center gap-1">
                <CornerRightDown className="w-3.5 h-3.5" />
                前回の自分からのバトン
              </p>
              <p className="text-gray-300 leading-relaxed">
                前回済: {preset.lastMemo.completedWhat} ｜ 次回: <strong className="text-white">{preset.lastMemo.nextStep}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Circular Progress & Timer */}
        <div className="relative w-72 h-72 mx-auto flex items-center justify-center">
          {/* Outer Ring Progress SVG */}
          <svg className="w-full h-full transform -rotate-90 absolute">
            <circle
              cx="144"
              cy="144"
              r="130"
              className="stroke-slate-950/40"
              strokeWidth="6"
              fill="none"
            />
            <circle
              cx="144"
              cy="144"
              r="130"
              className={`transition-all duration-300 ${
                phase === 'focus' ? 'stroke-premium-focus' : 'stroke-premium-accent'
              }`}
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 130}
              strokeDashoffset={2 * Math.PI * 130 * (1 - progressPercent / 100)}
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Time text inside ring */}
          <div className="text-center space-y-1">
            <p className="text-6xl font-light text-white font-mono tracking-tight">
              {formatTime(timeLeft)}
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-widest">
              {phase === 'focus' ? '集中セッション' : '引き継ぎメモ記入'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setIsRunning((prev) => !prev)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${
                isRunning
                  ? 'bg-slate-900/60 border-white/10 text-white hover:bg-slate-800'
                  : 'bg-premium-accent border-premium-accent text-black hover:bg-premium-accent/80'
              } active:scale-95`}
              title={isRunning ? '一時停止' : '再開'}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            {phase === 'focus' && (
              <button
                onClick={skipToMemo}
                className="px-5 py-2.5 text-xs font-semibold text-gray-400 hover:text-white rounded-lg border border-white/5 bg-slate-900/20 transition-all hover:bg-slate-800 active:scale-95"
              >
                引き継ぎへ進む
              </button>
            )}
          </div>

          {/* Escape Mind (よそ見メモ) Trigger */}
          {phase === 'focus' && (
            <button
              onClick={() => {
                setIsRunning(false);
                setShowEscapeModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-premium-margin border border-premium-margin/20 bg-premium-margin/5 rounded-full hover:bg-premium-margin/10 transition-all active:scale-95 mt-4"
            >
              <BrainCircuit className="w-4 h-4" />
              よそ見・割り込みタスクを逃がす
            </button>
          )}
        </div>

        {/* Memo Input Fields (引き継ぎフェーズの時に表示されるフォーム) */}
        {phase === 'memo' && (
          <div className="w-full max-w-md mx-auto p-6 rounded-2xl border border-white/10 glass-premium text-left space-y-4 animate-slide-up">
            <h4 className="text-sm font-semibold text-premium-accent flex items-center gap-1.5">
              <CornerRightDown className="w-4 h-4" />
              未来の自分への引き継ぎバトン
            </h4>
            
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  1. 今回どこまで進んだ？ (雑でOK)
                </label>
                <input
                  type="text"
                  value={completedWhat}
                  onChange={(e) => setCompletedWhat(e.target.value)}
                  placeholder="例: 冒頭3案作成した"
                  className="w-full px-3 py-2 text-xs text-white rounded-lg bg-slate-950/60 border border-white/5 focus:outline-none focus:border-premium-accent"
                  maxLength={40}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  2. 次回は何から再開する？
                </label>
                <input
                  type="text"
                  value={nextStep}
                  onChange={(e) => setNextStep(e.target.value)}
                  placeholder="例: ネタの選定と下書き"
                  className="w-full px-3 py-2 text-xs text-white rounded-lg bg-slate-950/60 border border-white/5 focus:outline-none focus:border-premium-accent"
                  maxLength={40}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  3. 迷った・詰まったポイントはある？
                </label>
                <input
                  type="text"
                  value={bottlenecks}
                  onChange={(e) => setBottlenecks(e.target.value)}
                  placeholder="例: タイトル案がイマイチ"
                  className="w-full px-3 py-2 text-xs text-white rounded-lg bg-slate-950/60 border border-white/5 focus:outline-none focus:border-premium-accent"
                  maxLength={40}
                />
              </div>

              <button
                onClick={handleComplete}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-black bg-premium-accent rounded-lg hover:bg-premium-accent/80 transition-all active:scale-95 shadow-md shadow-premium-accent/25"
              >
                メモを保存して完了
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Escape Mind Modal (よそ見メモ入力画面) */}
      {showEscapeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm p-6 border border-white/10 rounded-2xl bg-slate-900/90 glass-premium animate-slide-up">
            <div className="flex items-center gap-2 text-amber-400 mb-3">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-semibold text-white">
                割り込みタスクを一時退避
              </h3>
            </div>
            
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              今やりたくなった事や思いついた別のアイデアをメモして脳から追い出します。メモされた内容は、タイマー終了後にインボックスで整理できます。
            </p>

            <form onSubmit={handleEscapeSubmit} className="space-y-4">
              <input
                type="text"
                autoFocus
                value={escapeText}
                onChange={(e) => setEscapeText(e.target.value)}
                placeholder="例: サムネイルも直したい、教材Aを読む"
                className="w-full px-3 py-2 text-xs text-white rounded-lg bg-slate-950/80 border border-white/10 focus:outline-none focus:border-premium-accent"
                maxLength={40}
              />

              <div className="flex justify-end gap-2 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setShowEscapeModal(false);
                    setIsRunning(true);
                  }}
                  className="px-4 py-2 text-gray-400 hover:text-white rounded-lg border border-white/5 hover:bg-white/5 transition-all"
                >
                  集中に戻る
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-black bg-premium-margin rounded-lg hover:bg-premium-margin/90 transition-all shadow-md shadow-premium-margin/20"
                >
                  メモして追い出す
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
