import { useEffect, useState } from 'react';
import { X, Sparkles } from 'lucide-react';

interface MarginOverlayProps {
  quote: string;
  onClose: () => void;
}

export default function MarginOverlay({ quote, onClose }: MarginOverlayProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300); // Wait for transition
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-premium-bg/95 transition-all duration-500 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Glow effect */}
      <div className="absolute w-[400px] h-[400px] rounded-full bg-premium-margin/20 glow-blur top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse-slow"></div>

      <button
        onClick={handleClose}
        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white rounded-full bg-white/5 border border-white/5 hover:border-white/10 transition-all active:scale-95 z-10"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="relative max-w-xl text-center space-y-8 z-10 p-8 border border-white/10 glass-premium rounded-3xl backdrop-blur-xl shadow-2xl">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-premium-margin/20 text-premium-margin border border-premium-margin/30 shadow-inner">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>

        <div className="space-y-4">
          <span className="text-[10px] tracking-[0.2em] font-semibold text-premium-margin uppercase">
            Margin Secured
          </span>
          <h2 className="text-2xl font-light text-white leading-relaxed font-sans px-4">
            「余白（マージン）」を確保しました
          </h2>
        </div>

        <div className="py-6 px-4">
          <p className="text-lg md:text-xl text-gray-200 font-light leading-loose tracking-wide font-sans italic">
            {quote}
          </p>
        </div>

        <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
          休むことは失敗ではありません。今日の余白が、明日からのあなたの「集中と選択」をより豊かにします。カレンダーに余白のドットを記録しました。
        </p>

        <div className="pt-4">
          <button
            onClick={handleClose}
            className="px-8 py-3 text-sm font-semibold text-slate-900 bg-premium-margin rounded-xl hover:bg-premium-margin/90 active:scale-95 transition-all shadow-md shadow-premium-margin/20"
          >
            呼吸を整えて戻る
          </button>
        </div>
      </div>
    </div>
  );
}
