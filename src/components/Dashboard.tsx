import { useState } from 'react';
import type { Preset, InboxItem, HistoryItem, TimeCategory } from '../types';
import { Settings, Inbox, BatteryCharging, ChevronRight, CornerRightDown, Smile, PlusCircle } from 'lucide-react';
import HistoryCalendar from './HistoryCalendar';

interface DashboardProps {
  presets: Preset[];
  inboxItems: InboxItem[];
  history: HistoryItem[];
  onSelectPreset: (preset: Preset) => void;
  onOpenPresets: () => void;
  onOpenInbox: () => void;
  onSelectMargin: (quote: string) => void;
}

const MARGIN_QUOTES = [
  '休むことはサボりじゃない。続けるための余白を残すこと。',
  'スキマ時間を攻略するために、あえてスキマを残す。',
  '人間は機械じゃない。揺らぎのある自分を肯定することから次の進化が始まる。',
  '余白があるから、また戻ってこれる。休む日があるから、次の30分をちゃんと使える。',
  '便利さよりも、自分の心が納得するプロセスを歩もう。',
  '今日は充電の日。未来の自分が動きやすくなるための、優しい損切りです。',
];

export default function Dashboard({
  presets,
  inboxItems,
  history,
  onSelectPreset,
  onOpenPresets,
  onOpenInbox,
  onSelectMargin,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TimeCategory>('30');

  const filteredPresets = presets.filter((p) => p.timeCategory === activeTab);

  const handleMarginClick = () => {
    const randomQuote = MARGIN_QUOTES[Math.floor(Math.random() * MARGIN_QUOTES.length)];
    onSelectMargin(randomQuote);
  };

  return (
    <div className="w-full max-w-lg mx-auto py-10 px-4 space-y-8 animate-fade-in relative z-10">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div className="space-y-1 text-left">
          <span className="text-[9px] tracking-[0.25em] font-bold text-premium-accent uppercase">
            Focus 12 System
          </span>
          <h1 className="text-xl md:text-2xl font-semibold text-white tracking-tight leading-none my-0">
            Focus 12: Margin
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Inbox Button */}
          <button
            onClick={onOpenInbox}
            className="relative p-2 text-gray-400 hover:text-white rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-800 transition-all active:scale-95"
            title="よそ見インボックス"
          >
            <Inbox className="w-4.5 h-4.5" />
            {inboxItems.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 text-[9px] font-bold text-black bg-premium-accent rounded-full flex items-center justify-center shadow-lg shadow-premium-accent/40 animate-pulse">
                {inboxItems.length}
              </span>
            )}
          </button>

          {/* Preset Manager Button */}
          <button
            onClick={onOpenPresets}
            className="p-2 text-gray-400 hover:text-white rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-800 transition-all active:scale-95"
            title="プリセット管理"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Main Focus Area */}
      <div className="p-6 border border-white/10 rounded-2xl bg-slate-900/40 glass text-center space-y-6">
        <p className="text-xs text-gray-400 font-light font-sans tracking-wide">
          今のあなたの「持ち時間」は？
        </p>

        {/* Time Tabs */}
        <div className="flex gap-3 bg-slate-950/40 rounded-xl p-1 border border-white/5 shadow-inner">
          {(['5', '15', '30'] as TimeCategory[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all active:scale-95 ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-premium-focus to-premium-accent text-white font-bold shadow-md shadow-premium-accent/10'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab} min
            </button>
          ))}
        </div>

        {/* Action Preset Cards */}
        <div className="space-y-3 pt-2 text-left">
          {filteredPresets.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-gray-500">
                {activeTab}分でできるアクションが登録されていません。
              </p>
              <button
                onClick={onOpenPresets}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-premium-accent rounded-lg hover:bg-premium-accent/80 active:scale-95 transition-all shadow-sm shadow-premium-accent/25"
              >
                <PlusCircle className="w-4.5 h-4.5" />
                アクションを追加する
              </button>
            </div>
          ) : (
            filteredPresets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset)}
                className="w-full p-4 border rounded-xl bg-white/5 border-white/5 hover:border-premium-focus/40 hover:bg-premium-focus/10 transition-all text-left flex items-center justify-between group active:scale-[0.98] shadow-sm hover:shadow-md"
              >
                <div className="flex-1 min-w-0 pr-4 space-y-1">
                  <p className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors truncate">
                    {preset.title}
                  </p>
                  
                  {/* Baton indicator if lastMemo exists */}
                  {preset.lastMemo ? (
                    <div className="flex items-start gap-1 text-[10px] text-premium-accent font-medium mt-1 leading-normal max-w-sm truncate">
                      <CornerRightDown className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="truncate">
                        バトン: {preset.lastMemo.nextStep}
                      </span>
                    </div>
                  ) : (
                    <p className="text-[10px] text-gray-500">
                      前回のメモなし（新規開始）
                    </p>
                  )}
                </div>

                <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-all transform group-hover:translate-x-1 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Strategic Margin Button (あえて残す余白) */}
      <button
        onClick={handleMarginClick}
        className="w-full p-5 border border-premium-margin/20 bg-premium-margin/5 rounded-2xl flex items-center justify-between group transition-all hover:bg-premium-margin/10 hover:border-premium-margin/40 active:scale-[0.98] shadow-sm text-left shadow-premium-margin/5"
      >
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-premium-margin flex items-center gap-1.5 font-sans">
            <BatteryCharging className="w-4 h-4 animate-pulse" />
            今日は潔く諦める（Margin Day）
          </h3>
          <p className="text-[10px] text-gray-400 font-light leading-relaxed">
            頭が回らない日は充電。カレンダーに「余白」を記録し、自己嫌悪をシャットアウト。
          </p>
        </div>
        <Smile className="w-5 h-5 text-premium-margin opacity-60 group-hover:opacity-100 transition-all shrink-0" />
      </button>

      {/* History Calendar Component */}
      <HistoryCalendar history={history} />

      {/* Soft Footer Credit */}
      <div className="text-center pt-2">
        <p className="text-[10px] text-gray-600 font-light tracking-wide">
          "Focus on one thing, secure your margin."
        </p>
      </div>

    </div>
  );
}
