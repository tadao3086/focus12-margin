import { useState, type FormEvent, useRef } from 'react';
import type { Preset, TimeCategory } from '../types';
import { X, Plus, Trash2, Edit2, Check, Download, Upload } from 'lucide-react';

interface PresetManagerProps {
  presets: Preset[];
  onAddPreset: (category: TimeCategory, title: string) => void;
  onDeletePreset: (id: string) => void;
  onUpdatePreset: (id: string, title: string) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onClose: () => void;
}

export default function PresetManager({
  presets,
  onAddPreset,
  onDeletePreset,
  onUpdatePreset,
  onExportData,
  onImportData,
  onClose,
}: PresetManagerProps) {
  const [activeTab, setActiveTab] = useState<TimeCategory>('30');
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPresets = presets.filter((p) => p.timeCategory === activeTab);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddPreset(activeTab, newTitle.trim());
    setNewTitle('');
  };

  const startEdit = (preset: Preset) => {
    setEditingId(preset.id);
    setEditingTitle(preset.title);
  };

  const handleUpdate = (id: string) => {
    if (!editingTitle.trim()) return;
    onUpdatePreset(id, editingTitle.trim());
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportData(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden border border-white/10 rounded-2xl bg-slate-900/90 glass-premium animate-slide-up">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-medium text-white font-sans">環境設定とアクション編集</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 transition-colors rounded-full hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Time Tabs */}
        <div className="flex border-b border-white/5 bg-slate-950/40">
          {(['5', '15', '30'] as TimeCategory[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setEditingId(null);
              }}
              className={`flex-1 py-3 text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'border-b-2 border-premium-accent text-white bg-white/5'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab} 分
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Add Form */}
          <form onSubmit={handleAdd} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={`${activeTab}分でできる、小さな行動を登録...`}
              className="flex-1 px-4 py-2 text-sm text-white placeholder-gray-500 border rounded-lg bg-slate-950/60 border-white/10 focus:outline-none focus:border-premium-accent"
              maxLength={40}
            />
            <button
              type="submit"
              className="flex items-center justify-center px-4 py-2 text-sm font-medium text-black transition-all rounded-lg bg-premium-accent hover:bg-premium-accent/80 active:scale-95"
            >
              <Plus className="w-4 h-4 mr-1" />
              追加
            </button>
          </form>

          {/* Preset List */}
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {filteredPresets.length === 0 ? (
              <p className="py-8 text-sm text-center text-gray-500">
                登録されているプリセットはありません。
              </p>
            ) : (
              filteredPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between p-3 border rounded-xl bg-white/5 border-white/5 hover:border-white/10 transition-all"
                >
                  {editingId === preset.id ? (
                    <div className="flex items-center flex-1 gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="flex-1 px-2 py-1 text-sm text-white rounded bg-slate-950 border border-white/20 focus:outline-none focus:border-premium-accent"
                        maxLength={40}
                      />
                      <button
                        onClick={() => handleUpdate(preset.id)}
                        className="p-1 text-green-400 hover:text-green-300 transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-medium text-gray-200 truncate">
                        {preset.title}
                      </p>
                      {preset.lastMemo && (
                        <p className="text-xs text-premium-accent mt-0.5 truncate">
                          引き継ぎバトンあり
                        </p>
                      )}
                    </div>
                  )}

                  {editingId !== preset.id && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(preset)}
                        className="p-1.5 text-gray-400 hover:text-white transition-colors"
                        title="編集"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeletePreset(preset.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                        title="削除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Data Backup Section */}
        <div className="mx-6 p-4 rounded-xl bg-slate-950/40 border border-white/5 space-y-3">
          <div>
            <h4 className="text-xs font-semibold text-white">データのバックアップと復元</h4>
            <p className="text-[10px] text-gray-500 mt-0.5">
              1年以上、一生の相棒として使い続けるための安心バックアップ機能。
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onExportData}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-300 border border-white/10 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              エクスポート (保存)
            </button>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-300 border border-white/10 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 transition-all"
            >
              <Upload className="w-3.5 h-3.5" />
              インポート (復元)
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 mt-4 border-t border-white/5 bg-slate-950/20">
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
