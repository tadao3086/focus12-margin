import { useState } from 'react';
import type { InboxItem, TimeCategory } from '../types';
import { X, Trash2, FolderPlus } from 'lucide-react';

interface InboxProps {
  items: InboxItem[];
  onPromoteItem: (id: string, category: TimeCategory, newTitle: string) => void;
  onDeleteItem: (id: string) => void;
  onClose: () => void;
}

export default function Inbox({
  items,
  onPromoteItem,
  onDeleteItem,
  onClose,
}: InboxProps) {
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [promoteCategory, setPromoteCategory] = useState<TimeCategory>('30');
  const [promoteTitle, setPromoteTitle] = useState('');

  const startPromotion = (item: InboxItem) => {
    setPromotingId(item.id);
    setPromoteTitle(item.text);
    setPromoteCategory('30');
  };

  const handlePromote = (id: string) => {
    if (!promoteTitle.trim()) return;
    onPromoteItem(id, promoteCategory, promoteTitle.trim());
    setPromotingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden border border-white/10 rounded-2xl bg-slate-900/90 glass-premium animate-slide-up">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div>
            <h2 className="text-xl font-medium text-white font-sans flex items-center gap-2">
              よそ見インボックス
              {items.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-premium-accent/20 text-premium-accent">
                  {items.length}
                </span>
              )}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              集中セッション中に一時退避した脳内ノイズを整理・昇格させます
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 transition-colors rounded-full hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[400px]">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-500">よそ見インボックスは空っぽです。</p>
              <p className="text-xs text-gray-600 mt-1">
                作業中に思いついたノイズを逃がすと、ここに溜まります。
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 border rounded-xl bg-white/5 border-white/5 space-y-3 transition-all hover:border-white/10"
                >
                  {promotingId === item.id ? (
                    /* Promotion UI */
                    <div className="space-y-3 animate-fade-in">
                      <div className="space-y-1">
                        <label className="text-xs text-gray-400">やることのタイトル</label>
                        <input
                          type="text"
                          value={promoteTitle}
                          onChange={(e) => setPromoteTitle(e.target.value)}
                          className="w-full px-3 py-1.5 text-sm text-white rounded bg-slate-950 border border-white/10 focus:outline-none focus:border-premium-accent"
                          maxLength={40}
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex-1 space-y-1">
                          <label className="text-xs text-gray-400">割り当て時間</label>
                          <div className="flex bg-slate-950/60 rounded-lg p-0.5 border border-white/5">
                            {(['5', '15', '30'] as TimeCategory[]).map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setPromoteCategory(cat)}
                                className={`flex-1 py-1 text-xs font-medium rounded transition-all ${
                                  promoteCategory === cat
                                    ? 'bg-premium-accent text-black font-semibold shadow-sm'
                                    : 'text-gray-400 hover:text-gray-200'
                                }`}
                              >
                                {cat}分
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-1.5 self-end">
                          <button
                            onClick={() => setPromotingId(null)}
                            className="px-3 py-1.5 text-xs text-gray-400 border border-white/10 rounded-lg hover:bg-white/5 transition-colors"
                          >
                            戻る
                          </button>
                          <button
                            onClick={() => handlePromote(item.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-black bg-premium-accent rounded-lg hover:bg-premium-accent/80 transition-colors"
                          >
                            昇格する
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Display UI */
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-200 break-words leading-relaxed">
                          {item.text}
                        </p>
                        <p className="text-[10px] text-gray-500 mt-1">
                          逃がした日時: {new Date(item.createdAt).toLocaleString('ja-JP')}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startPromotion(item)}
                          className="p-1.5 text-gray-400 hover:text-premium-accent hover:bg-premium-accent/10 rounded-lg transition-all"
                          title="プリセットへ昇格"
                        >
                          <FolderPlus className="w-4.5 h-4.5" />
                        </button>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                          title="削除"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-white/5 bg-slate-950/20">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-gray-300 transition-all border rounded-lg border-white/10 hover:bg-white/5 active:scale-95"
          >
            閉じる
          </button>
        </div>

      </div>
    </div>
  );
}
