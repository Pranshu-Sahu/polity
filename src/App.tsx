import React from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ShortcutsModal } from './components/layout/ShortcutsModal';
import { CampaignRoadmap } from './components/campaign/CampaignRoadmap';
import { ConceptList } from './components/concept/ConceptList';
import { DrillArena } from './components/drill/DrillArena';
import { SrsQueueView } from './components/srs/SrsQueueView';
import { WeaknessRadar } from './components/weakness/WeaknessRadar';
import { ExamSimulation } from './components/exam/ExamSimulation';
import { ArticleMappingTool } from './components/tools/ArticleMappingTool';
import { usePolityStore } from './store/usePolityStore';
import { useGlobalKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export const App: React.FC = () => {
  const { activeTab, setShortcutsOpen } = usePolityStore();

  // Enable global shortcuts
  useGlobalKeyboardShortcuts();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Navbar */}
      <Navbar />

      {/* Module Navigation Tabs */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl w-full mx-auto">
        {activeTab === 'campaign' && <CampaignRoadmap />}
        {activeTab === 'explore' && <ConceptList />}
        {activeTab === 'drill' && <DrillArena />}
        {activeTab === 'srs' && <SrsQueueView />}
        {activeTab === 'weakness' && <WeaknessRadar />}
        {activeTab === 'blitz' && <ExamSimulation />}
        {activeTab === 'calculator' && <ArticleMappingTool />}
      </main>


      {/* Keyboard Shortcuts Cheat Sheet Modal */}
      <ShortcutsModal />

      {/* Minimal Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono">
            <span className="font-bold text-slate-400">PolityRecall Engine</span>
            <span>•</span>
            <span>Indian Polity Part VI & State Constitutional Framework</span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span>
              Press <kbd className="kbd-badge text-[10px]" onClick={() => setShortcutsOpen(true)}>?</kbd> for Keyboard Reference
            </span>
            <span>•</span>
            <span>SuperMemo SM-2 Powered</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
