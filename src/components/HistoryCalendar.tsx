import { useState } from 'react';
import type { HistoryItem } from '../types';
import { Calendar, Info, Award, ChevronLeft, ChevronRight } from 'lucide-react';

interface HistoryCalendarProps {
  history: HistoryItem[];
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export default function HistoryCalendar({ history }: HistoryCalendarProps) {
  // Current viewing month state (defaults to today's year and month)
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<HistoryItem | null>(null);

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth(); // 0-indexed

  // Navigation handlers
  const handlePrevMonth = () => {
    setViewDate(new Date(viewYear, viewMonth - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewYear, viewMonth + 1, 1));
    setSelectedDay(null);
  };

  // Calendar logic
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // Weekday index of 1st day
  const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate(); // Number of days in viewMonth

  // Generate array for calendar cells (blanks + days)
  const blanks = Array.from({ length: firstDayIndex }, () => null);
  const monthDays = Array.from({ length: totalDays }, (_, i) => i + 1);
  const calendarCells = [...blanks, ...monthDays];

  // Helper to match history items with a specific day
  const getDayRecords = (day: number) => {
    // Format date string as YYYY-MM-DD in local time
    const y = viewYear;
    const m = (viewMonth + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    return history.filter((h) => h.date === dateStr);
  };

  // Statistics calculation for the viewed month
  const viewedMonthRecords = history.filter((h) => {
    const recordDate = new Date(h.date);
    return recordDate.getFullYear() === viewYear && recordDate.getMonth() === viewMonth;
  });

  const focusCount = viewedMonthRecords.filter((h) => h.type === 'focus').length;
  const marginCount = viewedMonthRecords.filter((h) => h.type === 'margin').length;
  const totalRecords = viewedMonthRecords.length;
  const marginRatio = totalRecords > 0 ? Math.round((marginCount / totalRecords) * 100) : 0;

  return (
    <div className="p-6 border border-white/10 rounded-2xl bg-slate-900/40 glass animate-fade-in">
      
      {/* Month Navigator Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-medium text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-premium-accent" />
          軌跡と余白のカレンダー
        </h3>

        <div className="flex items-center gap-2 bg-slate-950/40 rounded-lg p-0.5 border border-white/5">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 text-gray-400 hover:text-white rounded transition-colors hover:bg-white/5 active:scale-95"
            title="前月"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-xs font-semibold text-white px-2 min-w-[76px] text-center">
            {viewYear}年 {viewMonth + 1}月
          </span>

          <button
            onClick={handleNextMonth}
            className="p-1.5 text-gray-400 hover:text-white rounded transition-colors hover:bg-white/5 active:scale-95"
            title="翌月"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Month Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="p-2.5 rounded-xl bg-slate-950/30 border border-white/5 text-center">
          <p className="text-[9px] text-gray-500 uppercase tracking-wider">集中スコア</p>
          <p className="text-base font-semibold text-white mt-0.5">{focusCount} 回</p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950/30 border border-white/5 text-center">
          <p className="text-[9px] text-gray-500 uppercase tracking-wider">余白確保</p>
          <p className="text-base font-semibold text-premium-margin mt-0.5">{marginCount} 日</p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950/30 border border-white/5 text-center">
          <p className="text-[9px] text-gray-500 uppercase tracking-wider">余白比率</p>
          <p className="text-base font-semibold text-premium-accent mt-0.5">{marginRatio}%</p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex flex-col items-center">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-2.5 w-full max-w-[280px] text-center mb-1.5">
          {WEEKDAYS.map((day, idx) => (
            <span
              key={day}
              className={`text-[10px] font-bold ${
                idx === 0 ? 'text-red-400/80' : idx === 6 ? 'text-sky-400/80' : 'text-gray-500'
              }`}
            >
              {day}
            </span>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-2.5 w-full max-w-[280px] text-center">
          {calendarCells.map((cell, idx) => {
            if (cell === null) {
              return <div key={`blank-${idx}`} className="w-8 h-8" />;
            }

            const day = cell;
            const records = getDayRecords(day);
            const isToday =
              today.getFullYear() === viewYear &&
              today.getMonth() === viewMonth &&
              today.getDate() === day;

            let bgClass = 'bg-white/5 hover:bg-white/10 border border-white/5';
            let dotClass = '';
            
            if (records.length > 0) {
              const hasFocus = records.some((r) => r.type === 'focus');
              const hasMargin = records.some((r) => r.type === 'margin');
              
              if (hasFocus && hasMargin) {
                bgClass = 'bg-gradient-to-br from-premium-focus/40 to-premium-margin/30 border border-white/20 hover:brightness-110';
                dotClass = 'bg-gradient-to-r from-sky-400 to-premium-margin';
              } else if (hasFocus) {
                bgClass = 'bg-premium-focus/25 border border-premium-focus/40 text-white hover:bg-premium-focus/35';
                dotClass = 'bg-sky-400';
              } else if (hasMargin) {
                bgClass = 'bg-premium-margin/15 border border-premium-margin/30 text-premium-margin hover:bg-premium-margin/25';
                dotClass = 'bg-premium-margin';
              }
            }

            return (
              <button
                key={`day-${day}`}
                onClick={() => {
                  if (records.length > 0) {
                    setSelectedDay(records[0]);
                  } else {
                    setSelectedDay(null);
                  }
                }}
                className={`w-8 h-8 rounded-lg flex flex-col items-center justify-center text-[10px] font-medium transition-all duration-200 cursor-pointer relative active:scale-90 ${bgClass} ${
                  isToday ? 'ring-1.5 ring-premium-accent/50' : ''
                }`}
              >
                <span>{day}</span>
                {dotClass && (
                  <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${dotClass}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected day details card */}
        <div className="w-full mt-5 h-[72px] flex items-center justify-center">
          {selectedDay ? (
            <div className="w-full p-3.5 rounded-xl bg-slate-950/60 border border-white/5 text-left text-xs animate-fade-in flex items-start gap-2.5">
              <Info className="w-4 h-4 text-premium-accent shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-300">
                    {selectedDay.date}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-medium ${
                      selectedDay.type === 'focus'
                        ? 'bg-premium-focus/20 text-sky-300'
                        : 'bg-premium-margin/20 text-premium-margin'
                    }`}
                  >
                    {selectedDay.type === 'focus' ? '集中' : '余白'}
                  </span>
                </div>
                <p className="text-gray-400 mt-1 truncate">
                  {selectedDay.type === 'focus' ? (
                    <>
                      タスク: <strong className="text-white">{selectedDay.presetTitle}</strong> (
                      {selectedDay.timeSpent}分)
                    </>
                  ) : (
                    <>
                      余白の誓い: <span className="italic">「{selectedDay.quote}」</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-xs text-gray-500 flex items-center gap-1.5 justify-center">
              <Award className="w-4 h-4 text-gray-600 animate-pulse" />
              <span>ドットのある日をタップすると、引き継ぎや余白の記録を確認できます</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
