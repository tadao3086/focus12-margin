import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Preset, InboxItem, HistoryItem, TimeCategory } from './types';
import Dashboard from './components/Dashboard';
import Timer from './components/Timer';
import PresetManager from './components/PresetManager';
import Inbox from './components/Inbox';
import MarginOverlay from './components/MarginOverlay';

const DEFAULT_PRESETS: Preset[] = [
  { id: 'p1', timeCategory: '5', title: '投稿ネタを1個メモする', lastMemo: null },
  { id: 'p2', timeCategory: '5', title: 'AIに今モヤモヤしている悩みを投げるだけ', lastMemo: null },
  { id: 'p3', timeCategory: '15', title: 'ChatGPTで企画アイデアの壁打ち相談', lastMemo: null },
  { id: 'p4', timeCategory: '15', title: '記事のタイトルを3案だけ出す', lastMemo: null },
  { id: 'p5', timeCategory: '30', title: 'X長文ポストの下書きを1本書き切る', lastMemo: null },
  { id: 'p6', timeCategory: '30', title: '教材やNoteの構成案を1記事分読み下す', lastMemo: null },
];

function App() {
  // Persistent States
  const [presets, setPresets] = useLocalStorage<Preset[]>('f12_presets', DEFAULT_PRESETS);
  const [inboxItems, setInboxItems] = useLocalStorage<InboxItem[]>('f12_inbox', []);
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('f12_history', []);

  // Screen / Modal States
  const [currentPreset, setCurrentPreset] = useState<Preset | null>(null);
  const [marginQuote, setMarginQuote] = useState<string | null>(null);
  const [showPresetManager, setShowPresetManager] = useState(false);
  const [showInbox, setShowInbox] = useState(false);

  // 1. Preset Handlers
  const handleAddPreset = (category: TimeCategory, title: string) => {
    const newPreset: Preset = {
      id: `p_${Date.now()}`,
      timeCategory: category,
      title,
      lastMemo: null,
    };
    setPresets((prev) => [...prev, newPreset]);
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdatePreset = (id: string, title: string) => {
    setPresets((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title } : p))
    );
  };

  // 2. Timer Handlers
  const handleTimerComplete = (
    presetId: string,
    memo: { completedWhat: string; nextStep: string; bottlenecks: string },
    actualTimeSpent: number
  ) => {
    const today = new Date().toISOString().split('T')[0];

    // Update Preset with Baton Memo
    setPresets((prev) =>
      prev.map((p) =>
        p.id === presetId
          ? {
              ...p,
              lastMemo: {
                ...memo,
                updatedAt: new Date().toISOString(),
              },
            }
          : p
      )
    );

    // Save History (Focus Record)
    const activePreset = presets.find((p) => p.id === presetId);
    const newHistoryItem: HistoryItem = {
      id: `h_${Date.now()}`,
      date: today,
      type: 'focus',
      presetTitle: activePreset?.title || 'アクション',
      timeSpent: actualTimeSpent,
    };

    setHistory((prev) => [...prev, newHistoryItem]);
    setCurrentPreset(null);
  };

  // 3. Margin Day Handler
  const handleSelectMargin = (quote: string) => {
    const today = new Date().toISOString().split('T')[0];

    // Save History (Margin Record)
    const newHistoryItem: HistoryItem = {
      id: `h_${Date.now()}`,
      date: today,
      type: 'margin',
      quote,
    };

    setHistory((prev) => {
      // Allow only 1 Margin record per day to avoid spamming
      const hasTodayMargin = prev.some((h) => h.date === today && h.type === 'margin');
      if (hasTodayMargin) return prev;
      return [...prev, newHistoryItem];
    });

    setMarginQuote(quote);
  };

  // 4. Inbox Handlers
  const handleAddInboxItem = (text: string) => {
    const newItem: InboxItem = {
      id: `i_${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
    };
    setInboxItems((prev) => [newItem, ...prev]);
  };

  const handlePromoteInboxItem = (
    id: string,
    category: TimeCategory,
    newTitle: string
  ) => {
    // Delete from Inbox
    setInboxItems((prev) => prev.filter((item) => item.id !== id));
    // Add as Preset
    handleAddPreset(category, newTitle);
  };

  const handleDeleteInboxItem = (id: string) => {
    setInboxItems((prev) => prev.filter((item) => item.id !== id));
  };

  // 5. Data Backup Handlers
  const handleExportData = () => {
    const dataStr = JSON.stringify({
      presets,
      inboxItems,
      history
    }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `focus12_margin_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.presets && parsed.inboxItems && parsed.history) {
          setPresets(parsed.presets);
          setInboxItems(parsed.inboxItems);
          setHistory(parsed.history);
          alert('データの復元が完了しました！');
        } else {
          alert('データ形式が正しくありません。バックアップファイルを確認してください。');
        }
      } catch (e) {
        alert('ファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-premium-bg flex flex-col relative overflow-hidden">
      
      {/* Decorative Ornaments (呼吸する穏やかな光) */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-premium-focus/10 glow-blur -top-12 -left-12 animate-pulse-slow z-0" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-premium-accent/5 glow-blur -bottom-20 -right-20 animate-pulse-slow z-0" />

      {/* Main Content routing */}
      {currentPreset ? (
        <Timer
          preset={currentPreset}
          onAddInboxItem={handleAddInboxItem}
          onTimerComplete={handleTimerComplete}
          onCancel={() => setCurrentPreset(null)}
        />
      ) : (
        <Dashboard
          presets={presets}
          inboxItems={inboxItems}
          history={history}
          onSelectPreset={setCurrentPreset}
          onOpenPresets={() => setShowPresetManager(true)}
          onOpenInbox={() => setShowInbox(true)}
          onSelectMargin={handleSelectMargin}
        />
      )}

      {/* Preset Manager Modal */}
      {showPresetManager && (
        <PresetManager
          presets={presets}
          onAddPreset={handleAddPreset}
          onDeletePreset={handleDeletePreset}
          onUpdatePreset={handleUpdatePreset}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onClose={() => setShowPresetManager(false)}
        />
      )}

      {/* Inbox Modal */}
      {showInbox && (
        <Inbox
          items={inboxItems}
          onPromoteItem={handlePromoteInboxItem}
          onDeleteItem={handleDeleteInboxItem}
          onClose={() => setShowInbox(false)}
        />
      )}

      {/* Margin Day Screen */}
      {marginQuote && (
        <MarginOverlay
          quote={marginQuote}
          onClose={() => setMarginQuote(null)}
        />
      )}
    </div>
  );
}

export default App;
