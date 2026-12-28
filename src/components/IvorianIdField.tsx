import { useState } from 'react';
import { Camera, CheckCircle2, FileBadge2, ShieldCheck } from 'lucide-react';
import {
  getIdTypeMeta,
  isAllowedImageFile,
  IVORIAN_ID_CATEGORIES,
} from '../lib/security';

interface IvorianIdFieldProps {
  idType?: string;
  idNumber?: string;
  hasPhoto?: boolean;
  photoName?: string;
  required?: boolean;
  centered?: boolean;
  requirePhotoWhenNeeded?: boolean;
  onChangeType: (nextType: string) => void;
  onChangeNumber: (nextNumber: string) => void;
  onPhotoSelect?: (file: File | null) => void;
  onValidationError?: (msg: string) => void;
}

export function IvorianIdField({
  idType = 'CNI',
  idNumber = '',
  hasPhoto = false,
  photoName,
  required = false,
  centered = false,
  requirePhotoWhenNeeded = true,
  onChangeType,
  onChangeNumber,
  onPhotoSelect,
  onValidationError,
}: IvorianIdFieldProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const found = IVORIAN_ID_CATEGORIES.find((g) =>
      g.options.some((o) => o.value === idType),
    );
    return found?.category || IVORIAN_ID_CATEGORIES[0].category;
  });
  const [localError, setLocalError] = useState('');

  const meta = getIdTypeMeta(idType);
  const photoIsRequired = requirePhotoWhenNeeded && meta.requiresPhoto && required;
  const activeGroup =
    IVORIAN_ID_CATEGORIES.find((g) => g.category === selectedCategory) ||
    IVORIAN_ID_CATEGORIES[0];

  const handleCategoryPick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setLocalError('');
    onValidationError?.('');
    const group = IVORIAN_ID_CATEGORIES.find((g) => g.category === categoryName);
    if (group && !group.options.some((o) => o.value === idType)) {
      onChangeType(group.options[0].value);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (!f) {
      setLocalError('');
      onPhotoSelect?.(null);
      return;
    }
    if (!isAllowedImageFile(f)) {
      const msg = 'Format non autorisé. Choisissez une image JPG, PNG ou WebP.';
      setLocalError(msg);
      onValidationError?.(msg);
      e.target.value = '';
      return;
    }
    if (f.size > 6 * 1024 * 1024) {
      const msg = 'La photo de la pièce ne doit pas dépasser 6 Mo.';
      setLocalError(msg);
      onValidationError?.(msg);
      e.target.value = '';
      return;
    }
    setLocalError('');
    onValidationError?.('');
    onPhotoSelect?.(f);
  };

  const reqStar = <span className="text-[#c2410c]">*</span>;

  return (
    <div className="space-y-3 text-left">
      <div className="space-y-1.5">
        <span className="wp-field-label flex items-center gap-1.5 justify-center sm:justify-start">
          <FileBadge2 className="w-3.5 h-3.5 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
          Catégorie de pièce d’identité ivoirienne {required && reqStar}
        </span>
        <div
          role="radiogroup"
          aria-label="Catégorie de pièce"
          className="flex flex-wrap gap-1.5"
        >
          {IVORIAN_ID_CATEGORIES.map((group) => {
            const active = group.category === activeGroup.category;
            return (
              <button
                key={group.category}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleCategoryPick(group.category)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4a2511] border-[#4a2511] text-white'
                    : 'bg-[#f8f5f1] dark:bg-[#2a2522] border-[#d8c9ba] dark:border-[#3e3834] text-[#4a2511] dark:text-[#e8c39e] hover:border-[#4a2511]'
                }`}
              >
                {group.category.split('&')[0].trim()}
              </button>
            );
          })}
        </div>
      </div>

      <label className="wp-field-label block">
        <span>
          Type de document {required && reqStar}
        </span>
        <select
          value={idType}
          onChange={(e) => {
            const nextVal = e.target.value;
            onChangeType(nextVal);
            const matchGroup = IVORIAN_ID_CATEGORIES.find((g) =>
              g.options.some((o) => o.value === nextVal),
            );
            if (matchGroup) setSelectedCategory(matchGroup.category);
            setLocalError('');
            onValidationError?.('');
          }}
          className="wp-input mt-1.5 text-sm font-semibold"
        >
          {IVORIAN_ID_CATEGORIES.map((group) => (
            <optgroup key={group.category} label={group.category}>
              {group.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="block text-[11px] font-normal text-[#6b7280] dark:text-[#b0a9a3] mt-1">
          {meta.hint}
        </span>
      </label>

      <label className="wp-field-label block">
        <span>
          Numéro — {meta.shortLabel} {required && reqStar}
        </span>
        <input
          type="text"
          value={idNumber}
          required={required}
          maxLength={64}
          onChange={(e) => {
            setLocalError('');
            onValidationError?.('');
            onChangeNumber(e.target.value);
          }}
          placeholder={meta.placeholder}
          className={`wp-input mt-1.5 ${centered ? 'text-center' : ''}`}
        />
      </label>

      {onPhotoSelect && (
        <label className="wp-field-label block">
          <span className="flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
            Photo à l’appui ({meta.shortLabel}){' '}
            {photoIsRequired ? (
              reqStar
            ) : meta.requiresPhoto ? (
              <span className="text-[10.5px] font-semibold text-[#b45309] dark:text-[#fcd34d]">
                (recommandée)
              </span>
            ) : (
              <span className="text-[10.5px] font-normal text-[var(--mute)]">(optionnel)</span>
            )}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="mt-1.5 block w-full text-xs text-[var(--mute)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#ede3d7] file:text-[#4a2511] cursor-pointer"
          />
          {hasPhoto && (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#15803d] dark:text-[#86efac] mt-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Photo ajoutée{photoName ? ` : ${photoName}` : ''}
            </span>
          )}
        </label>
      )}

      <p className="flex items-start gap-1.5 text-[10.5px] text-[#15803d] dark:text-[#86efac] bg-[#f0fdf4] dark:bg-[#102619] border border-[#bbf7d0] dark:border-[#1f4d32] rounded-xl px-3 py-2 leading-snug">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Confidentialité garantie : le numéro et la photo de votre document ne sont jamais affichés publiquement.
        </span>
      </p>

      {localError && (
        <p role="alert" className="text-xs font-semibold text-[#dc2626]">
          {localError}
        </p>
      )}
    </div>
  );
}
