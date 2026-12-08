import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Lock, Play, RotateCw, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import { DragEvent, useMemo, useState } from 'react';
import {
  BatchConvertMode,
  CompressionPreset,
  CompressionSettings,
  ImageExportSettings,
  ImageToPdfSettings,
  OrganizerPageItem,
  OrganizerSourceFile,
  PdfToolId,
  ProtectPdfSettings,
  UnlockPdfSettings,
  WordConversionSettings,
} from '../types/speedpdf';
import { getFileColorTheme } from './OrganizePagesGrid';

const ORG_FILE_DRAG_MIME = 'application/x-speedpdf-org-file';

interface ToolSettingsPanelProps {
  activeTool: PdfToolId;
  hasFiles: boolean;
  fileCount: number;
  isProcessing: boolean;
  compression: CompressionSettings;
  onChangeCompression: (next: CompressionSettings) => void;
  mergeOutputName: string;
  onChangeMergeOutputName: (val: string) => void;
  mergeStripMetadata: boolean;
  onChangeMergeStripMetadata: (val: boolean) => void;
  organizeOutputName: string;
  onChangeOrganizeOutputName: (val: string) => void;
  organizeStripMetadata: boolean;
  onChangeOrganizeStripMetadata: (val: boolean) => void;
  organizerPageCount: number;
  organizerFileCount: number;
  organizerFiles: OrganizerSourceFile[];
  organizerPages: OrganizerPageItem[];
  onReorderOrganizerFile: (fromId: string, toId: string) => void;
  onMoveOrganizerFileStep: (id: string, delta: -1 | 1) => void;
  onRemoveOrganizerFile: (id: string) => void;
  rotateStripMetadata: boolean;
  onChangeRotateStripMetadata: (val: boolean) => void;
  onRotateAll: (deltaDegrees: number) => void;
  onResetRotations: () => void;
  imageExport: ImageExportSettings;
  onChangeImageExport: (next: ImageExportSettings) => void;
  imageToPdf: ImageToPdfSettings;
  onChangeImageToPdf: (next: ImageToPdfSettings) => void;
  wordSettings: WordConversionSettings;
  onChangeWordSettings: (next: WordConversionSettings) => void;
  protectSettings: ProtectPdfSettings;
  onChangeProtectSettings: (next: ProtectPdfSettings) => void;
  unlockSettings: UnlockPdfSettings;
  onChangeUnlockSettings: (next: UnlockPdfSettings) => void;
  vaultMode: 'encrypt' | 'decrypt';
  onChangeVaultMode: (mode: 'encrypt' | 'decrypt') => void;
  batchConvertMode: BatchConvertMode;
  onChangeBatchConvertMode: (mode: BatchConvertMode) => void;
  batchOutputName: string;
  onChangeBatchOutputName: (val: string) => void;
  encryptOutput: boolean;
  onChangeEncryptOutput: (val: boolean) => void;
  vaultPassword: string;
  onChangeVaultPassword: (val: string) => void;
  onExecute: () => void;
}

const COMPRESSION_PRESETS: {
  id: CompressionPreset;
  label: string;
  desc: string;
  dpi: number;
  quality: number;
  structuralOnly: boolean;
}[] = [
  {
    id: 'extreme',
    label: 'Extrema',
    desc: '96 DPI · Máximo ahorro',
    dpi: 96,
    quality: 0.55,
    structuralOnly: false,
  },
  {
    id: 'balanced',
    label: 'Equilibrada',
    desc: '144 DPI · Lectura nítida',
    dpi: 144,
    quality: 0.75,
    structuralOnly: false,
  },
  {
    id: 'high',
    label: 'Alta calidad',
    desc: '200 DPI · Gráficos finos',
    dpi: 200,
    quality: 0.88,
    structuralOnly: false,
  },
  {
    id: 'lossless',
    label: 'Sin pérdida',
    desc: 'Mantiene texto vectorial',
    dpi: 150,
    quality: 0.9,
    structuralOnly: true,
  },
];

export function ToolSettingsPanel({
  activeTool,
  hasFiles,
  fileCount,
  isProcessing,
  compression,
  onChangeCompression,
  mergeOutputName,
  onChangeMergeOutputName,
  mergeStripMetadata,
  onChangeMergeStripMetadata,
  organizeOutputName,
  onChangeOrganizeOutputName,
  organizeStripMetadata,
  onChangeOrganizeStripMetadata,
  organizerPageCount,
  organizerFileCount,
  organizerFiles,
  organizerPages,
  onReorderOrganizerFile,
  onMoveOrganizerFileStep,
  onRemoveOrganizerFile,
  rotateStripMetadata,
  onChangeRotateStripMetadata,
  onRotateAll,
  onResetRotations,
  imageExport,
  onChangeImageExport,
  imageToPdf,
  onChangeImageToPdf,
  wordSettings,
  onChangeWordSettings,
  protectSettings,
  onChangeProtectSettings,
  unlockSettings,
  onChangeUnlockSettings,
  vaultMode,
  onChangeVaultMode,
  batchConvertMode,
  onChangeBatchConvertMode,
  batchOutputName,
  onChangeBatchOutputName,
  encryptOutput,
  onChangeEncryptOutput,
  vaultPassword,
  onChangeVaultPassword,
  onExecute,
}: ToolSettingsPanelProps) {
  const [showUnlockPassword, setShowUnlockPassword] = useState(false);
  const [showProtectPassword, setShowProtectPassword] = useState(false);
  const [showVaultPassword, setShowVaultPassword] = useState(false);
  const [confirmOpenPassword, setConfirmOpenPassword] = useState('');
  const [draggedOrgFileId, setDraggedOrgFileId] = useState<string | null>(null);
  const [dropOrgFileId, setDropOrgFileId] = useState<string | null>(null);

  const activePagesByOrgFile = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of organizerPages) {
      map.set(p.sourceFileId, (map.get(p.sourceFileId) ?? 0) + 1);
    }
    return map;
  }, [organizerPages]);

  const isInternalOrgFileDrag = (e: DragEvent<HTMLElement>) =>
    Boolean(draggedOrgFileId) || e.dataTransfer.types.includes(ORG_FILE_DRAG_MIME);

  const handleOrgFileDragStart = (e: DragEvent<HTMLDivElement>, id: string) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, input, select, textarea, a, label')) {
      e.preventDefault();
      return;
    }
    setDraggedOrgFileId(id);
    setDropOrgFileId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData(ORG_FILE_DRAG_MIME, id);
  };

  const handleOrgFileDragOver = (e: DragEvent<HTMLDivElement>, id: string) => {
    if (!isInternalOrgFileDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dropOrgFileId !== id) {
      setDropOrgFileId(id);
    }
  };

  const handleOrgFileDrop = (e: DragEvent<HTMLDivElement>, targetId: string) => {
    if (!isInternalOrgFileDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    const sourceId = draggedOrgFileId || e.dataTransfer.getData(ORG_FILE_DRAG_MIME);
    if (sourceId && sourceId !== targetId) {
      onReorderOrganizerFile(sourceId, targetId);
    }
    setDraggedOrgFileId(null);
    setDropOrgFileId(null);
  };

  const handleOrgFileDragEnd = () => {
    setDraggedOrgFileId(null);
    setDropOrgFileId(null);
  };

  const applyPreset = (preset: (typeof COMPRESSION_PRESETS)[number]) => {
    onChangeCompression({
      ...compression,
      preset: preset.id,
      dpi: preset.dpi,
      jpegQuality: preset.quality,
      structuralOnly: preset.structuralOnly,
    });
  };

  const actionLabel = (() => {
    switch (activeTool) {
      case 'compress':
        return fileCount > 1 ? `Comprimir ${fileCount} PDFs` : 'Comprimir PDF';
      case 'merge':
        return `Unir ${fileCount} archivos PDF`;
      case 'organize':
        return organizerPageCount > 0
          ? `Generar PDF ordenado (${organizerPageCount} págs.)`
          : 'Generar PDF ordenado';
      case 'rotate':
        return fileCount > 1 ? `Guardar ${fileCount} PDFs girados` : 'Girar PDF 90°';
      case 'batch-to-pdf':
        return batchConvertMode === 'single-pdf'
          ? `Convertir ${fileCount} archivos en 1 PDF`
          : `Generar ${fileCount} PDFs por separado`;
      case 'pdf-to-img':
        return 'Convertir PDF a imágenes';
      case 'img-to-pdf':
        return `Crear PDF desde ${fileCount} ${fileCount === 1 ? 'imagen' : 'imágenes'}`;
      case 'pdf-to-word':
        return 'Convertir PDF a Word (.docx)';
      case 'word-to-pdf':
        return 'Convertir Word a PDF';
      case 'protect':
        return fileCount > 1 ? `Proteger ${fileCount} PDFs` : 'Proteger PDF';
      case 'unlock':
        return fileCount > 1 ? `Desproteger ${fileCount} PDFs` : 'Desproteger PDF';
      case 'vault':
        return vaultMode === 'encrypt' ? 'Cifrar archivo localmente' : 'Descifrar archivo local';
    }
  })();

  const protectOpenMismatch =
    activeTool === 'protect' &&
    protectSettings.openPassword.trim().length > 0 &&
    confirmOpenPassword.length > 0 &&
    protectSettings.openPassword !== confirmOpenPassword;

  const protectMissingPassword =
    activeTool === 'protect' &&
    protectSettings.openPassword.trim().length === 0 &&
    protectSettings.ownerPassword.trim().length === 0;

  const needsVaultPassword =
    (activeTool === 'vault' || encryptOutput) && vaultPassword.trim().length < 4;

  const isDisabled =
    isProcessing ||
    (activeTool === 'organize' ? organizerPageCount === 0 : !hasFiles) ||
    (activeTool === 'merge' && fileCount < 2) ||
    (activeTool === 'protect' && (protectMissingPassword || protectOpenMismatch)) ||
    needsVaultPassword;

  const disabledHint = (() => {
    if (isProcessing) return null;
    if (activeTool === 'organize' && organizerPageCount === 0) return null;
    if (activeTool !== 'organize' && !hasFiles) return null;
    if (activeTool === 'merge' && fileCount < 2) {
      return 'Carga al menos 2 archivos PDF para unir.';
    }
    if (activeTool === 'protect' && protectOpenMismatch) {
      return 'Las contraseñas de apertura no coinciden.';
    }
    if (activeTool === 'protect' && protectMissingPassword) {
      return 'Ingresa una contraseña de apertura o de permisos.';
    }
    if (needsVaultPassword) {
      return 'La contraseña local AES-256 requiere al menos 4 caracteres.';
    }
    return null;
  })();

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-5 space-y-5">
      <div className="pb-3.5 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
          Ajustes y ejecución
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Configura los parámetros locales antes de procesar
        </p>
      </div>

      {activeTool === 'compress' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {COMPRESSION_PRESETS.map((preset) => {
              const active = compression.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-sm font-medium">{preset.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {preset.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {!compression.structuralOnly && (
            <div className="grid grid-cols-1 gap-3.5 pt-1">
              <label className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Resolución de muestreo (DPI)
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {compression.dpi} DPI
                  </span>
                </div>
                <input
                  type="range"
                  min={72}
                  max={300}
                  step={12}
                  value={compression.dpi}
                  onChange={(e) =>
                    onChangeCompression({
                      ...compression,
                      preset: 'custom',
                      dpi: Number(e.target.value),
                    })
                  }
                  className="w-full accent-blue-600"
                />
              </label>

              <label className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Calidad de compresión JPEG
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {Math.round(compression.jpegQuality * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={95}
                  step={5}
                  value={Math.round(compression.jpegQuality * 100)}
                  onChange={(e) =>
                    onChangeCompression({
                      ...compression,
                      preset: 'custom',
                      jpegQuality: Number(e.target.value) / 100,
                    })
                  }
                  className="w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compression.structuralOnly}
                onChange={(e) =>
                  onChangeCompression({
                    ...compression,
                    preset: e.target.checked ? 'lossless' : 'custom',
                    structuralOnly: e.target.checked,
                  })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Solo optimización estructural (conserva texto vectorial seleccionable)</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compression.stripMetadata}
                onChange={(e) =>
                  onChangeCompression({ ...compression, stripMetadata: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Eliminar metadatos privados (autor, software, fechas)</span>
            </label>
          </div>
        </div>
      )}

      {activeTool === 'merge' && (
        <div className="grid grid-cols-1 gap-3.5">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Nombre del PDF unificado
            </span>
            <input
              type="text"
              value={mergeOutputName}
              onChange={(e) => onChangeMergeOutputName(e.target.value)}
              placeholder="documentos_unidos"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={mergeStripMetadata}
                onChange={(e) => onChangeMergeStripMetadata(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Limpiar metadatos de origen al fusionar</span>
            </label>
          </div>
        </div>
      )}

      {activeTool === 'organize' && (
        <div className="grid grid-cols-1 gap-3.5">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Nombre del PDF organizado
            </span>
            <input
              type="text"
              value={organizeOutputName}
              onChange={(e) => onChangeOrganizeOutputName(e.target.value)}
              placeholder="documento_ordenado"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <div className="flex flex-col justify-end gap-2 pb-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={organizeStripMetadata}
                onChange={(e) => onChangeOrganizeStripMetadata(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Limpiar metadatos de origen al exportar</span>
            </label>
            {organizerFileCount > 0 && (
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Se exportarán {organizerPageCount} {organizerPageCount === 1 ? 'página' : 'páginas'} desde {organizerFileCount}{' '}
                {organizerFileCount === 1 ? 'archivo PDF' : 'archivos PDF'} en el orden exacto de la cuadrícula.
              </span>
            )}
          </div>

          {organizerFiles.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Orden por archivo ({organizerFiles.length})
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mueve bloques completos
                </span>
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {organizerFiles.map((sf, idx) => {
                  const color = getFileColorTheme(sf.colorIndex);
                  const activeCount = activePagesByOrgFile.get(sf.id) ?? 0;
                  const isDragged = draggedOrgFileId === sf.id;
                  const isDropTarget = dropOrgFileId === sf.id && draggedOrgFileId !== sf.id;

                  return (
                    <div
                      key={sf.id}
                      draggable={organizerFiles.length > 1}
                      onDragStart={(e) => handleOrgFileDragStart(e, sf.id)}
                      onDragOver={(e) => handleOrgFileDragOver(e, sf.id)}
                      onDrop={(e) => handleOrgFileDrop(e, sf.id)}
                      onDragEnd={handleOrgFileDragEnd}
                      className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-all select-none ${
                        organizerFiles.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                      } ${color.legendCard} ${
                        isDragged
                          ? 'opacity-45 scale-[0.98]'
                          : isDropTarget
                          ? 'ring-2 ring-blue-500/80'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {organizerFiles.length > 1 && (
                          <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        )}
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 rounded-sm border shrink-0 ${color.swatchBg}`}
                        />
                        <span className="text-[11px] font-mono font-bold tabular-nums opacity-75 shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate" title={sf.name}>
                            {sf.name}
                          </div>
                          <div className="text-[11px] opacity-80 tabular-nums">
                            {activeCount}/{sf.pageCount} pág(s)
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMoveOrganizerFileStep(sf.id, -1)}
                          title="Subir archivo en el orden"
                          aria-label={`Subir ${sf.name}`}
                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === organizerFiles.length - 1}
                          onClick={() => onMoveOrganizerFileStep(sf.id, 1)}
                          title="Bajar archivo en el orden"
                          aria-label={`Bajar ${sf.name}`}
                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveOrganizerFile(sf.id)}
                          title="Quitar archivo"
                          aria-label={`Quitar ${sf.name}`}
                          className="p-1 rounded hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTool === 'rotate' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasFiles}
              onClick={() => onRotateAll(90)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Girar todos +90° (derecha)</span>
            </button>
            <button
              type="button"
              disabled={!hasFiles}
              onClick={() => onRotateAll(180)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span>Girar todos 180°</span>
            </button>
            <button
              type="button"
              disabled={!hasFiles}
              onClick={() => onRotateAll(270)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span>Girar todos -90° (izquierda)</span>
            </button>
            <button
              type="button"
              disabled={!hasFiles}
              onClick={onResetRotations}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <span>Restablecer (0°)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={rotateStripMetadata}
                onChange={(e) => onChangeRotateStripMetadata(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Limpiar metadatos al guardar</span>
            </label>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              Las tarjetas giradas conservan su vista previa exacta; si alguna sigue en 0°, se aplicará +90° por defecto.
            </span>
          </div>
        </div>
      )}

      {activeTool === 'pdf-to-img' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Formato de salida
            </span>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(['jpeg', 'png'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChangeImageExport({ ...imageExport, format: fmt })}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md uppercase transition-colors ${
                    imageExport.format === fmt
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {fmt === 'jpeg' ? 'JPG' : 'PNG'}
                </button>
              ))}
            </div>
          </div>

          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Resolución</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {imageExport.dpi} DPI
              </span>
            </div>
            <select
              value={imageExport.dpi}
              onChange={(e) => onChangeImageExport({ ...imageExport, dpi: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value={150}>150 DPI (Estándar)</option>
              <option value={220}>220 DPI (Alta nitidez · Recomendado)</option>
              <option value={300}>300 DPI (Impresión profesional)</option>
            </select>
          </label>

          {imageExport.format === 'jpeg' && (
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Calidad JPG
              </span>
              <select
                value={imageExport.quality}
                onChange={(e) =>
                  onChangeImageExport({ ...imageExport, quality: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value={0.85}>85% (Ligero)</option>
                <option value={0.94}>94% (Alta fidelidad · Recomendado)</option>
                <option value={0.98}>98% (Máxima nitidez)</option>
              </select>
            </label>
          )}

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={imageExport.bundleAsZip}
                onChange={(e) =>
                  onChangeImageExport({ ...imageExport, bundleAsZip: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Empaquetar páginas en archivo ZIP</span>
            </label>
          </div>
        </div>
      )}

      {activeTool === 'img-to-pdf' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Tamaño de página
            </span>
            <select
              value={imageToPdf.pageSize}
              onChange={(e) =>
                onChangeImageToPdf({
                  ...imageToPdf,
                  pageSize: e.target.value as ImageToPdfSettings['pageSize'],
                })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="a4">A4 estándar</option>
              <option value="letter">Carta (Letter)</option>
              <option value="fit">Ajustar a cada imagen</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Orientación
            </span>
            <select
              value={imageToPdf.orientation}
              onChange={(e) =>
                onChangeImageToPdf({
                  ...imageToPdf,
                  orientation: e.target.value as ImageToPdfSettings['orientation'],
                })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="auto">Automática por imagen</option>
              <option value="portrait">Vertical</option>
              <option value="landscape">Horizontal</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Margen interior
            </span>
            <select
              value={imageToPdf.marginPt}
              onChange={(e) =>
                onChangeImageToPdf({ ...imageToPdf, marginPt: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value={0}>Sin margen (0 pt)</option>
              <option value={18}>Margen estrecho (18 pt)</option>
              <option value={36}>Margen estándar (36 pt)</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Calidad de imagen
            </span>
            <select
              value={imageToPdf.jpegQuality}
              onChange={(e) =>
                onChangeImageToPdf({ ...imageToPdf, jpegQuality: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value={0.95}>Original / Sin recomprimir (Recomendado)</option>
              <option value={0.9}>Alta calidad (90%)</option>
              <option value={0.8}>Equilibrada (80%)</option>
            </select>
          </label>
        </div>
      )}

      {(activeTool === 'pdf-to-word' || activeTool === 'word-to-pdf') && (
        <div className="space-y-4">
          {activeTool === 'pdf-to-word' && (
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onChangeWordSettings({ ...wordSettings, fidelityMode: 'editable' })
                }
                className={`p-3 rounded-lg border text-left transition-colors ${
                  wordSettings.fidelityMode === 'editable'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="text-sm font-medium">Texto editable (columnas, tablas y estilos)</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reconstruye orden de lectura por columnas, tablas reales, márgenes, colores e imágenes embebidas
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeWordSettings({ ...wordSettings, fidelityMode: 'visual' })
                }
                className={`p-3 rounded-lg border text-left transition-colors ${
                  wordSettings.fidelityMode === 'visual'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="text-sm font-medium">Diseño exacto 1:1 (fidelidad visual)</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Conserva tablas complejas, gráficos y diseño idéntico al PDF original (210 DPI)
                </div>
              </button>
            </div>
          )}

          {(activeTool === 'word-to-pdf' || wordSettings.fidelityMode !== 'visual') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tamaño base de página
                </span>
                <select
                  value={wordSettings.pageSize}
                  onChange={(e) =>
                    onChangeWordSettings({
                      ...wordSettings,
                      pageSize: e.target.value as 'a4' | 'letter',
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">Carta (8.5 × 11 in)</option>
                </select>
              </label>

              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Cuerpo tipográfico
                </span>
                <select
                  value={wordSettings.fontSize}
                  onChange={(e) =>
                    onChangeWordSettings({ ...wordSettings, fontSize: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value={10}>10 pt (Compacto)</option>
                  <option value={11}>11 pt (Estándar)</option>
                  <option value={12}>12 pt (Lectura amplia)</option>
                </select>
              </label>

              {activeTool === 'pdf-to-word' && (
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wordSettings.preservePageBreaks}
                      onChange={(e) =>
                        onChangeWordSettings({
                          ...wordSettings,
                          preservePageBreaks: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                    />
                    <span>Conservar saltos de página originales</span>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTool === 'batch-to-pdf' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeBatchConvertMode('single-pdf')}
              className={`p-3 rounded-lg border text-left transition-colors ${
                batchConvertMode === 'single-pdf'
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-sm font-medium">Convertir todos en un solo PDF</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Une PDFs, Word (.docx) e imágenes en un documento continuo
              </div>
            </button>

            <button
              type="button"
              onClick={() => onChangeBatchConvertMode('separate-pdfs')}
              className={`p-3 rounded-lg border text-left transition-colors ${
                batchConvertMode === 'separate-pdfs'
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-sm font-medium">Generar cada archivo en un PDF por separado</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Convierte cada archivo seleccionado manteniendo su nombre individual
              </div>
            </button>
          </div>

          {batchConvertMode === 'single-pdf' && (
            <label className="block max-w-md space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nombre del PDF unificado
              </span>
              <input
                type="text"
                value={batchOutputName}
                onChange={(e) => onChangeBatchOutputName(e.target.value)}
                placeholder="lote_convertido_unificado"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          )}
        </div>
      )}

      {activeTool === 'protect' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>
              Aplica cifrado estándar PDF (RC4-128) directamente sobre el archivo .pdf. Cualquier visor (Adobe Acrobat, Chrome, Edge) pedirá la contraseña al abrir o aplicará las restricciones configuradas.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Contraseña para abrir el PDF
              </span>
              <div className="relative">
                <input
                  type={showProtectPassword ? 'text' : 'password'}
                  value={protectSettings.openPassword}
                  onChange={(e) =>
                    onChangeProtectSettings({ ...protectSettings, openPassword: e.target.value })
                  }
                  placeholder="Ingresa la contraseña..."
                  autoComplete="new-password"
                  className="w-full pl-3 pr-9 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowProtectPassword((prev) => !prev)}
                  aria-label={showProtectPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showProtectPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Confirmar contraseña de apertura
              </span>
              <input
                type={showProtectPassword ? 'text' : 'password'}
                value={confirmOpenPassword}
                onChange={(e) => setConfirmOpenPassword(e.target.value)}
                placeholder="Repite la contraseña (opcional)"
                autoComplete="new-password"
                className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                  protectOpenMismatch
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-slate-300 dark:border-slate-700 focus:ring-blue-600'
                }`}
              />
              {protectOpenMismatch && (
                <span className="block text-[11px] text-red-600 dark:text-red-400">
                  Las contraseñas no coinciden.
                </span>
              )}
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Clave de permisos (opcional)
              </span>
              <input
                type={showProtectPassword ? 'text' : 'password'}
                value={protectSettings.ownerPassword}
                onChange={(e) =>
                  onChangeProtectSettings({ ...protectSettings, ownerPassword: e.target.value })
                }
                placeholder="Vacío = usar la misma clave"
                autoComplete="new-password"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={protectSettings.allowPrinting}
                onChange={(e) =>
                  onChangeProtectSettings({ ...protectSettings, allowPrinting: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Permitir imprimir</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={protectSettings.allowCopying}
                onChange={(e) =>
                  onChangeProtectSettings({ ...protectSettings, allowCopying: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Permitir copiar texto e imágenes</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={protectSettings.allowModifying}
                onChange={(e) =>
                  onChangeProtectSettings({ ...protectSettings, allowModifying: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Permitir editar o anotar</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={protectSettings.stripMetadata}
                onChange={(e) =>
                  onChangeProtectSettings({ ...protectSettings, stripMetadata: e.target.checked })
                }
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>Limpiar metadatos privados</span>
            </label>
          </div>
        </div>
      )}

      {activeTool === 'unlock' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <Unlock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>
              Elimina bloqueos de edición, copia, impresión o firma automáticamente. Si el PDF además solicita contraseña al abrirlo, ingrésala debajo para generar una copia libre.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Contraseña de apertura (si el PDF la solicita)
              </span>
              <div className="relative">
                <input
                  type={showUnlockPassword ? 'text' : 'password'}
                  value={unlockSettings.password}
                  onChange={(e) =>
                    onChangeUnlockSettings({ ...unlockSettings, password: e.target.value })
                  }
                  placeholder="Opcional (vacío si solo tiene restricciones)"
                  autoComplete="off"
                  className="w-full pl-3 pr-9 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowUnlockPassword((prev) => !prev)}
                  aria-label={showUnlockPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showUnlockPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nitidez al reconstruir páginas protegidas
              </span>
              <select
                value={unlockSettings.dpi}
                onChange={(e) => {
                  const dpi = Number(e.target.value);
                  const jpegQuality = dpi >= 300 ? 0.95 : dpi >= 200 ? 0.93 : 0.88;
                  onChangeUnlockSettings({ ...unlockSettings, dpi, jpegQuality });
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value={150}>150 DPI (Estándar y ligero)</option>
                <option value={200}>200 DPI (Alta nitidez · Recomendado)</option>
                <option value={300}>300 DPI (Calidad de impresión)</option>
              </select>
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={unlockSettings.stripMetadata}
              onChange={(e) =>
                onChangeUnlockSettings({ ...unlockSettings, stripMetadata: e.target.checked })
              }
              className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
            />
            <span>Eliminar metadatos privados y rastros de seguridad al desproteger</span>
          </label>
        </div>
      )}

      {activeTool === 'vault' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 max-w-md">
            <button
              type="button"
              onClick={() => onChangeVaultMode('encrypt')}
              className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-colors ${
                vaultMode === 'encrypt'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Cifrar en bóveda (.speedvault)
            </button>
            <button
              type="button"
              onClick={() => onChangeVaultMode('decrypt')}
              className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-colors ${
                vaultMode === 'decrypt'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Descifrar archivo (.speedvault)
            </button>
          </div>
        </div>
      )}

      {/* Local AES-256-GCM Encryption Security Footer */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3.5">
        <div className="flex flex-col gap-2.5">
          {activeTool !== 'vault' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={encryptOutput}
                onChange={(e) => onChangeEncryptOutput(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Cifrar resultado con AES-256 local (.speedvault)</span>
            </label>
          )}

          {(activeTool === 'vault' || encryptOutput) && (
            <div className="relative">
              <input
                type={showVaultPassword ? 'text' : 'password'}
                value={vaultPassword}
                onChange={(e) => onChangeVaultPassword(e.target.value)}
                placeholder="Contraseña local (mín. 4 caracteres)"
                aria-label="Contraseña de cifrado local"
                autoComplete="off"
                className="pl-3 pr-9 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 w-full focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowVaultPassword((prev) => !prev)}
                aria-label={showVaultPassword ? 'Ocultar contraseña local' : 'Mostrar contraseña local'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showVaultPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {disabledHint && (
            <span className="text-[11px] text-amber-700 dark:text-amber-300">
              {disabledHint}
            </span>
          )}
          <button
            type="button"
            disabled={isDisabled}
            onClick={onExecute}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span>{isProcessing ? 'Procesando...' : actionLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
