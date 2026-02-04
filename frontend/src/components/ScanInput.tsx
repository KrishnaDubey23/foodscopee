'use client';

import { useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';

type ScanInputProps = {
  onImageSelect: (file: File) => void;
  onManualSubmit: (ingredients: string[]) => void;
  disabled?: boolean;
};

export function ScanInput({ onImageSelect, onManualSubmit, disabled }: ScanInputProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [manualText, setManualText] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    onImageSelect(file);
  };

  const clearPreview = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleManual = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualText.trim();
    if (!trimmed) return;
    const ingredients = trimmed
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (ingredients.length) onManualSubmit(ingredients);
  };

  return (
    <div className="space-y-6">
      {/* Camera / Upload */}
      <div className="card">
        <h3 className="font-semibold text-slate-900 dark:text-white">Scan product</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Take a photo or upload an image of the ingredients list.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFile}
          className="sr-only"
          id="camera-upload"
          disabled={disabled}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <label
            htmlFor="camera-upload"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Camera className="h-5 w-5" />
            Camera / Upload
          </label>
        </div>
        {preview && (
          <div className="relative mt-4 inline-block">
            <img
              src={preview}
              alt="Preview"
              className="max-h-40 rounded-lg border border-slate-200 object-contain dark:border-slate-600"
            />
            <button
              type="button"
              onClick={clearPreview}
              className="absolute -right-2 -top-2 rounded-full bg-slate-800 p-1 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Manual input */}
      <div className="card">
        <h3 className="font-semibold text-slate-900 dark:text-white">Or type ingredients</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Paste or type ingredients separated by commas or new lines.
        </p>
        <form onSubmit={handleManual} className="mt-4">
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="e.g. Wheat flour, sugar, palm oil, salt..."
            className="input min-h-[120px] resize-y"
            rows={4}
            disabled={disabled}
          />
          <button type="submit" disabled={disabled || !manualText.trim()} className="btn-primary mt-3">
            Analyze ingredients
          </button>
        </form>
      </div>
    </div>
  );
}
