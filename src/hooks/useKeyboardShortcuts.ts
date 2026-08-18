import { useEffect } from 'react';
import { usePolityStore } from '../store/usePolityStore';
import { soundFx } from '../lib/sound';

interface DrillShortcutHandlers {
  onSelectOption?: (index: number) => void;
  onSubmitOrNext?: () => void;
  onToggleExplanation?: () => void;
  onToggleHint?: () => void;
  onToggleBookmark?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onRateSRS?: (grade: 1 | 2 | 3 | 4) => void;
  isAnswered?: boolean;
}

export function useGlobalKeyboardShortcuts(drillHandlers?: DrillShortcutHandlers) {
  const {
    setActiveTab,
    toggleSound,
    setShortcutsOpen,
    isShortcutsOpen
  } = usePolityStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Help Modal Toggle ('?' or Shift + '/')
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        soundFx.playKeyClick();
        setShortcutsOpen(!isShortcutsOpen);
        return;
      }

      // Escape closes modal
      if (e.key === 'Escape') {
        if (isShortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
          return;
        }
      }

      // Audio Mute Toggle ('m' or 'M')
      if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleSound();
        return;
      }

      // Tab Switching (Alt + 0..6)
      if (e.altKey && !e.ctrlKey) {
        if (e.key === '0' || e.key === '`') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('campaign'); return; }
        if (e.key === '1') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('explore'); return; }
        if (e.key === '2') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('drill'); return; }
        if (e.key === '3') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('srs'); return; }
        if (e.key === '4') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('weakness'); return; }
        if (e.key === '5') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('blitz'); return; }
        if (e.key === '6') { e.preventDefault(); soundFx.playKeyClick(); setActiveTab('calculator'); return; }
      }


      // Drill Arena Handlers
      if (drillHandlers) {
        const {
          onSelectOption,
          onSubmitOrNext,
          onToggleExplanation,
          onToggleHint,
          onToggleBookmark,
          onNext,
          onPrev,
          onRateSRS,
          isAnswered
        } = drillHandlers;

        // Space or Enter for primary action (Submit / Next)
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          soundFx.playKeyClick();
          onSubmitOrNext?.();
          return;
        }

        // Toggle Explanation ('e' or 'E')
        if ((e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          soundFx.playKeyClick();
          onToggleExplanation?.();
          return;
        }

        // Toggle Hint ('h' or 'H')
        if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          soundFx.playKeyClick();
          onToggleHint?.();
          return;
        }

        // Bookmark ('f' or 'F' for Favorite/Flag)
        if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          soundFx.playKeyClick();
          onToggleBookmark?.();
          return;
        }

        // Navigation
        if (e.key === 'ArrowRight' || e.key === 'j') {
          e.preventDefault();
          soundFx.playKeyClick();
          onNext?.();
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'k') {
          e.preventDefault();
          soundFx.playKeyClick();
          onPrev?.();
          return;
        }

        // Option selection when question not answered: 1..4 or A..D
        if (!isAnswered) {
          if (e.key === '1' || e.key === 'a' || e.key === 'A') {
            e.preventDefault();
            soundFx.playKeyClick();
            onSelectOption?.(0);
            return;
          }
          if (e.key === '2' || e.key === 'b' || e.key === 'B') {
            e.preventDefault();
            soundFx.playKeyClick();
            onSelectOption?.(1);
            return;
          }
          if (e.key === '3' || e.key === 'c' || e.key === 'C') {
            e.preventDefault();
            soundFx.playKeyClick();
            onSelectOption?.(2);
            return;
          }
          if (e.key === '4' || e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            soundFx.playKeyClick();
            onSelectOption?.(3);
            return;
          }
        } else {
          // If already answered, keys 1..4 can rate SRS card (1: Again, 2: Hard, 3: Good, 4: Easy)
          if (onRateSRS) {
            if (e.key === '1') { e.preventDefault(); onRateSRS(1); return; }
            if (e.key === '2') { e.preventDefault(); onRateSRS(2); return; }
            if (e.key === '3') { e.preventDefault(); onRateSRS(3); return; }
            if (e.key === '4') { e.preventDefault(); onRateSRS(4); return; }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drillHandlers, isShortcutsOpen, setActiveTab, toggleSound, setShortcutsOpen]);
}
