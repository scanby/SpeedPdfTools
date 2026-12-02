import {
  FileArchive,
  FileImage,
  Files,
  FileText,
  Images,
  Layers,
  LayoutGrid,
  Lock,
  Minimize2,
  RotateCw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { PdfToolId } from '../types/speedpdf';

interface WorkspaceSidebarProps {
  activeTool: PdfToolId;
  onSelectTool: (tool: PdfToolId) => void;
  isProcessing?: boolean;
}

interface ToolNavGroup {
  groupLabel: string;
  items: {
    id: PdfToolId;
    label: string;
    subtitle: string;
    icon: typeof Minimize2;
  }[];
}

export const TOOL_GROUPS: ToolNavGroup[] = [
  {
    groupLabel: 'Optimizar y organizar',
    items: [
      {
        id: 'compress',
        label: 'Comprimir PDF',
        subtitle: 'Reducir tamaño local',
        icon: Minimize2,
      },
      {
        id: 'merge',
        label: 'Unir PDFs',
        subtitle: 'Combinar y ordenar',
        icon: Layers,
      },
      {
        id: 'organize',
        label: 'Ordenar PDF',
        subtitle: 'Páginas por color',
        icon: LayoutGrid,
      },
      {
        id: 'rotate',
        label: 'Girar PDF (90°)',
        subtitle: 'Corregir orientación',
        icon: RotateCw,
      },
    ],
  },
  {
    groupLabel: 'Convertir formatos',
    items: [
      {
        id: 'pdf-to-word',
        label: 'PDF a Word (.docx)',
        subtitle: 'Texto y diseño editable',
        icon: FileText,
      },
      {
        id: 'word-to-pdf',
        label: 'Word (.docx) a PDF',
        subtitle: 'Maquetación limpia',
        icon: FileArchive,
      },
      {
        id: 'pdf-to-img',
        label: 'PDF a JPG / PNG',
        subtitle: 'Exportar páginas',
        icon: FileImage,
      },
      {
        id: 'img-to-pdf',
        label: 'JPG / PNG a PDF',
        subtitle: 'Imágenes a documento',
        icon: Images,
      },
      {
        id: 'batch-to-pdf',
        label: 'Lote mixto a PDF',
        subtitle: 'Varios formatos a la vez',
        icon: Files,
      },
    ],
  },
  {
    groupLabel: 'Seguridad y cifrado',
    items: [
      {
        id: 'protect',
        label: 'Proteger PDF',
        subtitle: 'Contraseña y permisos',
        icon: ShieldCheck,
      },
      {
        id: 'unlock',
        label: 'Desproteger PDF',
        subtitle: 'Quitar restricciones y clave',
        icon: Unlock,
      },
      {
        id: 'vault',
        label: 'Bóveda AES-256',
        subtitle: 'Cifrar y descifrar local',
        icon: Lock,
      },
    ],
  },
];

export function WorkspaceSidebar({
  activeTool,
  onSelectTool,
  isProcessing = false,
}: WorkspaceSidebarProps) {
  return (
    <aside className="w-full lg:w-[248px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/40 p-3.5 flex flex-col justify-between gap-5">
      <nav aria-label="Herramientas PDF" className="space-y-5">
        {TOOL_GROUPS.map((group) => (
          <div key={group.groupLabel} className="space-y-1.5">
            <h2 className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {group.groupLabel}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => onSelectTool(item.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 ${
                      isActive
                        ? 'bg-white dark:bg-slate-800/95 border-blue-500/40 dark:border-blue-500/40 text-slate-950 dark:text-white shadow-xs ring-1 ring-blue-500/15'
                        : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-200/60 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium truncate">{item.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden lg:block">
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="hidden lg:block pt-3 border-t border-slate-200 dark:border-slate-800">
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Procesamiento 100% local en tu equipo. Ningún documento se sube a servidores externos.
        </p>
      </div>
    </aside>
  );
}
