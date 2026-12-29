import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import {
  X,
  Camera,
  Upload,
  ScanLine,
  RotateCcw,
  Check,
  FileText,
} from 'lucide-react';
import {
  FOOD_CATEGORIES,
  FOOD_UNITS,
  FoodCategory,
  FoodItem,
  SimulatedScanPreset,
} from '../../types';
import { SIMULATED_SCAN_PRESETS } from '../../data/mockData';
import { getOffsetDateString } from '../../utils/dateUtils';

interface LabelScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmAdd: (itemData: Omit<FoodItem, 'id' | 'addedAt'>) => void;
}

type ScanStep = 'capture' | 'scanning' | 'review';

export function LabelScannerModal({
  isOpen,
  onClose,
  onConfirmAdd,
}: LabelScannerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState<ScanStep>('capture');
  const [selectedPreset, setSelectedPreset] = useState<SimulatedScanPreset>(
    SIMULATED_SCAN_PRESETS[0]
  );
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [rawExtractedText, setRawExtractedText] = useState('');

  // Editable review form (never auto-saved)
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [category, setCategory] = useState<FoodCategory>('Dairy Products and Eggs');
  const [expiryDate, setExpiryDate] = useState(getOffsetDateString(5));
  const [reviewError, setReviewError] = useState('');

  if (!isOpen) return null;

  const resetScanner = () => {
    setStep('capture');
    setUploadedPreviewUrl(null);
    setUploadedFileName(null);
    setRawExtractedText('');
    setReviewError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    resetScanner();
    onClose();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setReviewError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setReviewError('');
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runSimulatedExtraction = (preset: SimulatedScanPreset) => {
    setSelectedPreset(preset);
    setStep('scanning');
    setReviewError('');

    // Simulate OCR delay locally using preset mock extraction
    window.setTimeout(() => {
      setRawExtractedText(
        uploadedFileName
          ? `[Simulated preview for "${uploadedFileName}"]\n${preset.rawText}`
          : preset.rawText
      );
      setName(preset.extracted.name);
      setQuantity(String(preset.extracted.quantity));
      setUnit(preset.extracted.unit);
      setCategory(preset.extracted.category);
      setExpiryDate(getOffsetDateString(preset.extracted.expiryOffsetDays));
      setStep('review');
    }, 1100);
  };

  const handleConfirmSave = (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');

    const trimmedName = name.trim();
    const numericQty = Number(quantity);

    if (trimmedName.length < 2) {
      setReviewError('Please enter a valid food name before confirming.');
      return;
    }
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setReviewError('Quantity must be greater than zero.');
      return;
    }
    if (!expiryDate) {
      setReviewError('Please confirm an expiry date.');
      return;
    }

    onConfirmAdd({
      name: trimmedName,
      quantity: numericQty,
      unit,
      category,
      expiryDate,
      notes: 'Added after reviewing simulated label scan.',
    });
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-ink/50 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
      onClick={handleClose}
    >
      <div
        className="animate-modal-up w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-soft sm:hidden" />

        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="scanner-modal-title" className="text-xl font-bold text-ink">
              Food label scanner
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Simulated text extraction prototype — review and confirm before saving.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-ink-subtle hover:bg-warm-white hover:text-ink transition-colors cursor-pointer"
            aria-label="Close scanner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {(step === 'capture' || step === 'scanning') && (
          <div className="space-y-5">
            {/* Simulated Camera Viewfinder */}
            <div className="relative overflow-hidden rounded-3xl bg-[#1E2C23] aspect-[4/3] max-h-[260px] w-full flex items-center justify-center">
              {uploadedPreviewUrl ? (
                <img
                  src={uploadedPreviewUrl}
                  alt="Selected food label preview"
                  className="h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="flex flex-col items-center text-center px-6 text-white/85">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 mb-3">
                    <Camera className="h-7 w-7" />
                  </div>
                  <p className="text-sm font-semibold">Camera frame preview</p>
                  <p className="mt-1 text-xs text-white/65 max-w-[260px]">
                    Upload a packaging photo or select a sample label below to simulate text extraction.
                  </p>
                </div>
              )}

              {/* Viewfinder corner brackets */}
              <div className="pointer-events-none absolute inset-6">
                <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-white/80 rounded-br-lg" />
              </div>

              {step === 'scanning' && (
                <div className="absolute inset-0 bg-[#1E2C23]/55 flex flex-col items-center justify-center text-white">
                  <div className="animate-scan-sweep absolute left-6 right-6 top-6 h-0.5 bg-[#9ED3A3] shadow-[0_0_12px_rgba(158,211,163,0.9)]" />
                  <ScanLine className="h-8 w-8 mb-2" />
                  <p className="text-sm font-semibold">Simulating label reading...</p>
                  <p className="mt-1 text-xs text-white/75">Mock extraction in progress</p>
                </div>
              )}
            </div>

            {/* Image Selection Control */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                id="label-file-upload"
              />
              <button
                type="button"
                disabled={step === 'scanning'}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-warm-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige-light transition-colors cursor-pointer disabled:opacity-50"
              >
                <Upload className="h-4 w-4 text-forest shrink-0" />
                <span className="truncate">
                  {uploadedFileName ? `Selected: ${uploadedFileName}` : 'Choose label image'}
                </span>
              </button>

              {uploadedPreviewUrl && (
                <button
                  type="button"
                  disabled={step === 'scanning'}
                  onClick={resetScanner}
                  className="min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-white px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Sample Label Presets */}
            <div>
              <p className="text-xs font-semibold text-ink-muted mb-2.5">
                Choose sample label for simulated extraction
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SIMULATED_SCAN_PRESETS.map((preset) => {
                  const isSelected = selectedPreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={step === 'scanning'}
                      onClick={() => setSelectedPreset(preset)}
                      className={`min-h-[48px] rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                        isSelected
                          ? 'border-forest bg-sage-light text-forest'
                          : 'border-border-soft bg-white text-ink hover:border-sage'
                      }`}
                    >
                      <div className="text-sm font-semibold leading-tight">{preset.label}</div>
                      <div className="mt-0.5 text-xs opacity-75">
                        {preset.extracted.quantity} {preset.extracted.unit} · +{preset.extracted.expiryOffsetDays}d
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {reviewError && (
              <p className="rounded-xl bg-status-expired-bg px-3.5 py-2.5 text-xs font-medium text-status-expired" role="alert">
                {reviewError}
              </p>
            )}

            <button
              type="button"
              disabled={step === 'scanning'}
              onClick={() => runSimulatedExtraction(selectedPreset)}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer disabled:opacity-60"
            >
              <ScanLine className="h-4 w-4" />
              <span>Simulate label extraction</span>
            </button>
          </div>
        )}

        {step === 'review' && (
          <form onSubmit={handleConfirmSave} className="space-y-4" noValidate>
            {/* Extracted raw text preview */}
            <div className="rounded-2xl bg-warm-white border border-border-soft p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-forest mb-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span>Simulated extracted text (demo data)</span>
              </div>
              <pre className="text-xs leading-relaxed text-ink-muted whitespace-pre-wrap font-sans">
                {rawExtractedText}
              </pre>
            </div>

            <p className="text-xs text-ink-muted">
              Nothing has been saved yet. Review or edit the fields below, then confirm to add this item to your inventory.
            </p>

            <div>
              <label htmlFor="scan-name" className="block text-sm font-medium text-ink mb-1">
                Food name
              </label>
              <input
                id="scan-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink focus:bg-white focus:border-forest transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="scan-qty" className="block text-sm font-medium text-ink mb-1">
                  Quantity
                </label>
                <input
                  id="scan-qty"
                  type="number"
                  min="0.1"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink tabular-nums focus:bg-white focus:border-forest transition-colors"
                  required
                />
              </div>
              <div>
                <label htmlFor="scan-unit" className="block text-sm font-medium text-ink mb-1">
                  Unit
                </label>
                <select
                  id="scan-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink focus:bg-white focus:border-forest transition-colors"
                >
                  {FOOD_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="scan-category" className="block text-sm font-medium text-ink mb-1">
                  Category
                </label>
                <select
                  id="scan-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FoodCategory)}
                  className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink focus:bg-white focus:border-forest transition-colors"
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="scan-expiry" className="block text-sm font-medium text-ink mb-1">
                  Expiry date
                </label>
                <input
                  id="scan-expiry"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink tabular-nums focus:bg-white focus:border-forest transition-colors"
                  required
                />
              </div>
            </div>

            {reviewError && (
              <p className="rounded-xl bg-status-expired-bg px-3.5 py-2.5 text-xs font-medium text-status-expired" role="alert">
                {reviewError}
              </p>
            )}

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={resetScanner}
                className="w-full sm:w-auto min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-warm-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Scan again</span>
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[46px] flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Confirm & add item</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
