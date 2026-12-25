import { CheckCircle2, Download, Loader2, X } from 'lucide-react';
import type { ExportProgress } from '../engine/videoExporter';

interface ExportModalProps {
  open: boolean;
  isExporting: boolean;
  progress: ExportProgress | null;
  error: string | null;
  downloadUrl: string | null;
  filename: string;
  onCancel: () => void;
  onClose: () => void;
}

export function ExportModal({
  open,
  isExporting,
  progress,
  error,
  downloadUrl,
  filename,
  onCancel,
  onClose,
}: ExportModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#2C3344] bg-[#151821] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">Export Video</h3>
          <button
            type="button"
            onClick={isExporting ? onCancel : onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-[#232836] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="space-y-4">
            <p className="text-sm text-rose-300">{error}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#242A3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#30384D]"
              >
                Close
              </button>
            </div>
          </div>
        ) : downloadUrl && !isExporting ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <p className="text-sm leading-relaxed text-slate-300">
                Your animated video is ready with music, sound effects, captions, and any generated
                voiceovers baked in.
              </p>
            </div>
            <video
              src={downloadUrl}
              controls
              className="aspect-video w-full rounded-xl border border-[#2A3040] bg-black"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#2C3344] px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
              >
                Done
              </button>
              <a
                href={downloadUrl}
                download={filename}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-[#111318] transition-colors hover:bg-amber-300"
              >
                <Download className="h-4 w-4" />
                Download .webm
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400 shrink-0" />
              <span className="truncate">{progress?.statusText || 'Preparing renderer…'}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#242936]">
              <div
                className="h-full rounded-full bg-amber-400 transition-[width] duration-150"
                style={{ width: `${progress?.percent ?? 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="tabular-nums">{progress?.percent ?? 0}%</span>
              <span>1280 × 720 · 30 fps · Keep tab active</span>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-[#2C3344] px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
