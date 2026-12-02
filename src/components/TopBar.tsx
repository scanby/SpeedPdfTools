import { FolderCog, FolderPlus, Moon, RefreshCw, ShieldCheck, Sun } from 'lucide-react';
import { CURRENT_APP_VERSION } from '../core/updater';

interface TopBarProps {
  theme: 'dark' | 'light';
  onSetTheme: (theme: 'dark' | 'light') => void;
  onTriggerFilePicker: () => void;
  onOpenUpdates: () => void;
  onOpenWindowsIntegration: () => void;
  windowsShellActive?: boolean | null;
  isProcessing?: boolean;
}

export function TopBar({
  theme,
  onSetTheme,
  onTriggerFilePicker,
  onOpenUpdates,
  onOpenWindowsIntegration,
  windowsShellActive,
  isProcessing = false,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-display font-bold text-xs shadow-xs">
              SP
            </span>
            <span className="text-base font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
              SPEED.PDF
            </span>
          </div>

          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-medium rounded-md bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 tabular-nums">
            v{CURRENT_APP_VERSION}
          </span>

          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/60">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>100% Local</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenWindowsIntegration}
            title="Integración con Explorador de Windows"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <FolderCog className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="hidden lg:inline">Windows</span>
            {windowsShellActive !== null && windowsShellActive !== undefined && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  windowsShellActive ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenUpdates}
            title="Buscar actualizaciones"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="hidden lg:inline">Actualizaciones</span>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onTriggerFilePicker}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <FolderPlus className="w-4 h-4 shrink-0" />
            <span>Cargar archivos</span>
          </button>
        </div>
      </div>
    </header>
  );
}
