import { useState, useEffect, useRef, useCallback } from 'react';
import {
  AppMode,
  ConverterCategory,
  HistoryItem,
  ICON_MAP,
  NAV_SECTIONS,
  NavSection,
} from './constants/calculatorData';
import { MainCalculator } from './components/MainCalculator';
import { ProgrammerCalculator } from './components/ProgrammerCalculator';
import { DateCalculator } from './components/DateCalculator';
import { GenericConverter } from './components/GenericConverter';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export function App() {
  const [activeMode, setActiveMode] = useState<AppMode>('Standard');
  const [activeSection, setActiveSection] = useState<NavSection>('Calculator');
  const [navOpen, setNavOpen] = useState(false);
  const [isWide, setIsWide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 700 : true
  );
  const [historyOpen, setHistoryOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 700 : true
  );
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);

  const navRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const historyBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleResize = () => {
      const wide = window.innerWidth > 700;
      setIsWide((prevWide) => {
        if (wide !== prevWide) {
          if (wide) {
            setHistoryOpen(true);
          } else {
            setHistoryOpen(false);
          }
        }
        return wide;
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;

      if (
        navOpen &&
        navRef.current &&
        !navRef.current.contains(target) &&
        menuBtnRef.current &&
        !menuBtnRef.current.contains(target)
      ) {
        setNavOpen(false);
      }

      if (
        !isWide &&
        historyOpen &&
        historyRef.current &&
        !historyRef.current.contains(target) &&
        historyBtnRef.current &&
        !historyBtnRef.current.contains(target)
      ) {
        setHistoryOpen(false);
      }
    };

    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, [navOpen, isWide, historyOpen]);

  const handleAddHistory = useCallback((expression: string, result: string) => {
    setHistoryData((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression,
        result,
      },
    ]);
  }, []);

  const clearHistory = () => {
    setHistoryData([]);
  };

  const switchMode = (mode: AppMode, section: NavSection) => {
    setActiveMode(mode);
    setActiveSection(section);
    setNavOpen(false);
  };

  const renderContent = () => {
    if (activeMode === 'Standard' || activeMode === 'Scientific') {
      return (
        <MainCalculator
          key={activeMode}
          mode={activeMode}
          onAddHistory={handleAddHistory}
        />
      );
    }
    if (activeMode === 'Programmer') {
      return <ProgrammerCalculator />;
    }
    if (activeMode === 'Date calculation') {
      return <DateCalculator />;
    }
    if (activeSection === 'Converter') {
      return <GenericConverter category={activeMode as ConverterCategory} />;
    }
    return null;
  };

  return (
    <div className="h-screen w-screen bg-[#1E1E1E] text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-[48px] shrink-0 flex items-center justify-between px-2.5 py-1">
        <div className="flex items-center">
          <button
            ref={menuBtnRef}
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setNavOpen((o) => !o)}
            className="w-10 h-10 rounded-[6px] flex items-center justify-center text-[24px] text-white hover:bg-[#3A3A3A] transition-colors cursor-pointer"
          >
            ≡
          </button>
          <h1 className="ml-3 text-[18px] font-bold text-white">{activeMode}</h1>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            ref={historyBtnRef}
            type="button"
            aria-label="Toggle history panel"
            onClick={() => setHistoryOpen((o) => !o)}
            className={`w-10 h-10 rounded-[6px] flex items-center justify-center text-[22px] hover:bg-[#3A3A3A] transition-colors cursor-pointer ${
              isWide ? 'text-[#A0A0A0]' : 'text-white'
            }`}
          >
            ⟲
          </button>
        </div>
      </header>

      {/* Body Area */}
      <div className="relative flex-1 flex min-h-0 overflow-hidden">
        {/* Navigation Sidebar (Overlay) */}
        {navOpen && (
          <aside
            ref={navRef}
            className="absolute left-0 top-0 bottom-0 w-[240px] bg-[#252526] z-30 overflow-y-auto shadow-2xl border-r border-[#333333] py-2"
          >
            {NAV_SECTIONS.map(({ section, items }) => (
              <div key={section} className="mb-2">
                <div className="px-3 pt-3 pb-1 text-[14px] font-bold text-white">
                  {section}
                </div>
                {items.map((item) => {
                  const icon = ICON_MAP[item] ?? '•';
                  const isActive = activeMode === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => switchMode(item, section)}
                      className={`w-[calc(100%-10px)] mx-1.5 my-0.5 px-3 py-2 rounded-[6px] flex items-center text-left text-[15px] text-white transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#3A3A3A] font-semibold'
                          : 'hover:bg-[#3A3A3A]'
                      }`}
                    >
                      <span className="w-7 inline-block text-center shrink-0">
                        {icon}
                      </span>
                      <span className="ml-2 truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>
        )}

        {/* Active Calculator / Converter Frame */}
        <main className="flex-1 min-w-0 h-full overflow-y-auto">
          {renderContent()}
        </main>

        {/* History Sidebar (Docked when wide, Overlay when narrow) */}
        {historyOpen && (
          <aside
            ref={historyRef}
            className={
              isWide
                ? 'w-[280px] shrink-0 bg-[#252526] ml-1 flex flex-col border-l border-[#2D2D2D]'
                : 'absolute right-0 top-0 bottom-0 w-[280px] bg-[#252526] z-20 flex flex-col shadow-2xl border-l border-[#333333]'
            }
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <span className="text-[16px] font-bold text-[#4CC2FF]">History</span>
              <button
                type="button"
                onClick={clearHistory}
                className="px-2 py-1 rounded-[6px] text-[12px] text-white hover:bg-[#3A3A3A] transition-colors cursor-pointer"
              >
                🗑 Clear
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-4">
              {historyData.length === 0 ? (
                <p className="text-center text-[14px] text-[#A0A0A0] py-6">
                  There&apos;s no history yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {historyData.map((item) => (
                    <div key={item.id} className="text-right py-1 px-1">
                      <div className="text-[12px] text-[#A0A0A0] break-all">
                        {item.expression}
                      </div>
                      <div className="text-[20px] font-bold text-white break-all">
                        {item.result}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
      <OfflineIndicator />
    </div>
  );
}

export default App;
