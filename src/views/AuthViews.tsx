import { useEffect, useState } from 'react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { GeolocationToggle } from '../components/GeolocationToggle';
import { IvorianIdField } from '../components/IvorianIdField';
import { ProfileFormValues } from '../components/SharedUI';
import { CLIENT_SIGNUP_STEPS, cropImageToDataUrl, sanitizeDigits } from '../data/proxiData';
import {
  checkRateLimit,
  clearAttempts,
  evaluatePasswordStrength,
  getIdTypeLabel,
  getIdTypeMeta,
  isAllowedCvFile,
  isAllowedImageFile,
  isValidIdNumber,
  MIN_PASSWORD_LENGTH,
  recordFailedAttempt,
  sanitizeFileName,
  timingSafeStringEqual,
  verifyPassword,
} from '../lib/security';
import { signInWithGoogle } from '../lib/firebase';
import { UserAccount, UserRole } from '../types/proxi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PopupFrameProps {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

function CenteredPopupFrame({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-[420px]',
}: PopupFrameProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-5"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="proxi-flask-backdrop absolute inset-0 bg-[#1a0e08]/65 backdrop-blur-xs cursor-pointer"
      />
      <div
        className={`wp-form-popup relative z-10 w-full ${maxWidth} max-h-[88dvh] flex flex-col text-center`}
      >
        <div className="wp-brown-header shrink-0 px-6 py-5 text-center space-y-1">
          <h1 className="font-display text-[22px] sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-[13px] text-white/85 leading-snug max-w-xs mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 bg-white dark:bg-[#1f1c1a]">
          {children}
        </div>

        {onClose && (
          <div className="shrink-0 px-5 py-3 border-t border-[#e5e7eb] dark:border-[#36312d] bg-[#f8f9fb] dark:bg-[#191614]">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-bold text-[#4a2511] dark:text-[#e8c39e] hover:bg-[#4a2511]/8 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Compact step-by-step dot progress indicator:
 * - Renders 1 exact small dot per form step (e.g. 7 steps = 7 dots, 12 steps = 12 dots, 20 steps = 20 dots).
 * - Displays a reassuring countdown message so users know how soon the signup finishes.
 */
function StepIndicator({ total, current }: { total: number; current: number }) {
  const remaining = Math.max(0, total - 1 - current);
  const progressMessage =
    remaining === 0
      ? 'Dernière étape — plus qu’un clic pour terminer.'
      : remaining === 1
        ? 'Plus qu’une étape — c’est presque terminé.'
        : remaining <= 3
          ? `Plus que ${remaining} étapes — c’est bientôt terminé.`
          : `Encore ${remaining} petites étapes rapides.`;

  return (
    <div className="space-y-2">
      <div
        className="flex items-center justify-center gap-1.5 flex-wrap px-2"
        role="progressbar"
        aria-valuenow={current + 1}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Étape ${current + 1} sur ${total}`}
      >
        {Array.from({ length: total }).map((_, idx) => {
          const done = idx < current;
          const active = idx === current;
          return (
            <span
              key={idx}
              aria-hidden="true"
              className={`h-2 rounded-full transition-all duration-200 ${
                active
                  ? 'w-5 bg-[#4a2511] dark:bg-[#e0b084]'
                  : done
                    ? 'w-2 bg-[#16a34a]'
                    : 'w-2 bg-[#dc2626]/30 dark:bg-[#dc2626]/45'
              }`}
            />
          );
        })}
      </div>
      <p className="text-[11px] font-semibold text-[#6b4630] dark:text-[#d9bfa8]">
        {progressMessage}
      </p>
    </div>
  );
}

/**
 * Red-by-default / Green-when-active toggle row used for activation options.
 */
function UpdateDotToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-full flex items-center gap-3 text-left p-3 rounded-xl border transition-colors cursor-pointer ${
        checked
          ? 'bg-[#dcfce7]/70 dark:bg-[#143d25]/60 border-[#16a34a]/50'
          : 'bg-[#fef2f2]/80 dark:bg-[#2d1a1a]/50 border-[#dc2626]/35'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative shrink-0 w-10 h-6 rounded-full transition-colors p-0.5 flex items-center ${
          checked ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
      <span className="flex-1 text-xs font-semibold text-[#2b1810] dark:text-[#f5ede6] leading-snug">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
          checked ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
        }`}
      />
    </button>
  );
}

export interface ClientSignupDraft {
  nom: string;
  tel: string;
  q: string;
  idType?: string;
  cni?: string;
  idPhoto?: string;
  email: string;
  mdp: string;
  rememberDevice: boolean;
}

interface ClientSignupProps {
  step: number;
  draft: ClientSignupDraft;
  gpsActive?: boolean;
  onActivateGps?: (coords?: string) => void;
  onStepChange: (s: number) => void;
  onDraftChange: (patch: Partial<ClientSignupDraft>) => void;
  onComplete: () => void;
  onSkip: () => void;
  onClose?: () => void;
}

export function ClientSignupWizard({
  step,
  draft,
  gpsActive = false,
  onActivateGps,
  onStepChange,
  onDraftChange,
  onComplete,
  onSkip,
  onClose,
}: ClientSignupProps) {
  // 5 required input steps + 1 optional ID step + 1 final summary step = 7 exact steps/dots
  const totalSteps = CLIENT_SIGNUP_STEPS.length + 2;
  const current = CLIENT_SIGNUP_STEPS[step];
  const isIdStep = step === CLIENT_SIGNUP_STEPS.length;
  const isSummaryStep = step === CLIENT_SIGNUP_STEPS.length + 1;
  const [stepError, setStepError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (current) {
      const value = draft[current.key].trim();
      if (!value) {
        setStepError('Ce champ est obligatoire.');
        return;
      }
      if (current.key === 'tel' && sanitizeDigits(value).length < 8) {
        setStepError('Entrez un numéro de téléphone valide (au moins 8 chiffres).');
        return;
      }
      if (current.key === 'email' && !EMAIL_RE.test(value)) {
        setStepError('Entrez une adresse Gmail valide (ex. nom@gmail.com).');
        return;
      }
      if (current.key === 'mdp' && value.length < MIN_PASSWORD_LENGTH) {
        setStepError(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
        return;
      }
      setStepError('');
      onDraftChange({ [current.key]: value });
      onStepChange(step + 1);
      return;
    }

    if (isIdStep) {
      const idVal = (draft.cni || '').trim();
      const idMeta = getIdTypeMeta(draft.idType || 'CNI');
      if (idVal && !isValidIdNumber(idVal)) {
        setStepError('Le numéro de document contient des caractères invalides (4 à 64 caractères).');
        return;
      }
      if (idVal && idMeta.requiresPhoto && !draft.idPhoto) {
        setStepError(
          `Ajoutez une photo à l’appui de votre ${idMeta.shortLabel.toLowerCase()} pour vérification.`,
        );
        return;
      }
      setStepError('');
      onStepChange(step + 1);
      return;
    }

    if (
      !draft.nom.trim() ||
      sanitizeDigits(draft.tel).length < 8 ||
      !draft.q.trim() ||
      !EMAIL_RE.test(draft.email.trim()) ||
      draft.mdp.trim().length < MIN_PASSWORD_LENGTH
    ) {
      setStepError('Veuillez compléter toutes les informations obligatoires.');
      return;
    }
    setStepError('');
    onComplete();
  };

  return (
    <CenteredPopupFrame
      title="Inscription réservateur"
      subtitle={`Étape ${step + 1} sur ${totalSteps}`}
      onClose={onClose || onSkip}
    >
      <StepIndicator total={totalSteps} current={step} />

      <form onSubmit={handleSubmit} autoComplete="on" className="space-y-4 text-center">
        {current && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>
                {current.label} <span className="text-[#c2410c]">*</span>
              </span>
              <div className="relative mt-2">
                <input
                  type={
                    current.key === 'mdp' ? (showPwd ? 'text' : 'password') : current.type
                  }
                  name={
                    current.key === 'tel'
                      ? 'username'
                      : current.key === 'email'
                        ? 'email'
                        : current.key === 'mdp'
                          ? 'password'
                          : current.key
                  }
                  autoComplete={
                    current.key === 'nom'
                      ? 'name'
                      : current.key === 'tel'
                        ? 'tel'
                        : current.key === 'email'
                          ? 'email'
                          : current.key === 'q'
                            ? 'street-address'
                            : 'new-password'
                  }
                  minLength={current.key === 'mdp' ? MIN_PASSWORD_LENGTH : undefined}
                  required
                  value={draft[current.key]}
                  placeholder={current.placeholder}
                  onChange={(e) => {
                    setStepError('');
                    onDraftChange({ [current.key]: e.target.value });
                  }}
                  className={`wp-input text-center ${current.key === 'mdp' ? 'pr-11' : ''}`}
                />
                {current.key === 'mdp' && (
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#6b7280] hover:text-[#4a2511] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </label>
            {current.key === 'mdp' && draft.mdp && (() => {
              const strength = evaluatePasswordStrength(draft.mdp);
              return (
                <p className={`text-[11px] font-semibold ${strength.colorClass}`}>
                  {strength.label}
                </p>
              );
            })()}
            {current.key === 'email' && (
              <p className="text-[11px] text-[#6b7280] dark:text-[#b0a9a3]">
                Votre Gmail permet de retrouver facilement votre compte réservateur.
              </p>
            )}
            {stepError && (
              <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                {stepError}
              </p>
            )}
            {current.key === 'q' && onActivateGps && (
              <GeolocationToggle
                compact
                hideIcons
                centered
                active={gpsActive}
                onActivate={(coords) => {
                  onActivateGps(coords);
                  if (!draft.q.trim() && coords) {
                    onDraftChange({ q: coords });
                  }
                }}
              />
            )}
          </div>
        )}

        {isIdStep && (
          <div className="space-y-3.5 text-center">
            <p className="text-xs text-[#6b7280] dark:text-[#b0a9a3]">
              Optionnel : choisissez n’importe quelle pièce ivoirienne (CNI, CMU, assurance santé, certificat de nationalité, extrait de naissance, permis, passeport…) pour rassurer les prestataires.
            </p>
            <IvorianIdField
              idType={draft.idType || 'CNI'}
              idNumber={draft.cni || ''}
              hasPhoto={Boolean(draft.idPhoto)}
              centered
              required={false}
              requirePhotoWhenNeeded={false}
              onChangeType={(nextType) => {
                setStepError('');
                onDraftChange({ idType: nextType });
              }}
              onChangeNumber={(nextNumber) => {
                setStepError('');
                onDraftChange({ cni: nextNumber });
              }}
              onPhotoSelect={async (f) => {
                if (!f) {
                  onDraftChange({ idPhoto: undefined });
                  return;
                }
                const url = await cropImageToDataUrl(f, 800, 0.75);
                if (url) onDraftChange({ idPhoto: url });
              }}
              onValidationError={setStepError}
            />
            {stepError && (
              <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                {stepError}
              </p>
            )}
          </div>
        )}

        {isSummaryStep && (
          <div className="space-y-3 text-center">
            <h2 className="font-display text-lg font-extrabold text-[#2b1810] dark:text-white">
              Vérifiez vos informations
            </h2>
            <div className="divide-y divide-[#e5e7eb] dark:divide-[#36312d] text-sm text-[#1f1b18] dark:text-[#f4f4f6] bg-[#f8f9fb] dark:bg-[#2a2522] rounded-2xl px-4 py-1 border border-[#d1d5db] dark:border-[#3e3834] text-center">
              <p className="py-2">
                <span className="block text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                  Nom complet
                </span>
                <span className="font-semibold">{draft.nom}</span>
              </p>
              <p className="py-2">
                <span className="block text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                  Téléphone
                </span>
                <span className="font-semibold tabular-nums">{draft.tel}</span>
              </p>
              <p className="py-2">
                <span className="block text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                  Quartier
                </span>
                <span className="font-semibold">{draft.q}</span>
              </p>
              <p className="py-2">
                <span className="block text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                  Gmail
                </span>
                <span className="font-semibold break-all">{draft.email}</span>
              </p>
              {draft.cni && (
                <p className="py-2">
                  <span className="block text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                    {getIdTypeLabel(draft.idType)}
                  </span>
                  <span className="font-semibold">{draft.cni}</span>
                  {draft.idPhoto && (
                    <span className="block text-[10.5px] font-bold text-[#15803d]">
                      Photo à l’appui fournie
                    </span>
                  )}
                </p>
              )}
            </div>

            <UpdateDotToggle
              checked={draft.rememberDevice}
              onChange={(next) => onDraftChange({ rememberDevice: next })}
              label="Mémoriser ma connexion pour me reconnecter plus vite"
            />

            <p className="text-[11px] text-[#15803d] dark:text-[#86efac] font-semibold">
              Compte réservateur gratuit (financé par des publicités discrètes).
            </p>
          </div>
        )}

        {isSummaryStep && stepError && (
          <p role="alert" className="text-xs font-semibold text-[#dc2626]">
            {stepError}
          </p>
        )}

        <div className="flex flex-col gap-2.5 pt-2 items-center">
          <button
            type="submit"
            className="btn-tap-brown w-full text-base cursor-pointer"
          >
            {isSummaryStep
              ? 'Confirmer mon inscription'
              : isIdStep && !draft.cni?.trim() && !draft.idPhoto
                ? 'Passer cette étape'
                : 'Suivant'}
          </button>
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setStepError('');
                onStepChange(step - 1);
              }}
              className="btn-tap-white w-full text-sm cursor-pointer"
            >
              Précédent
            </button>
          )}
        </div>
      </form>

      <button
        type="button"
        onClick={onSkip}
        className="w-full min-h-[40px] rounded-xl bg-transparent text-xs font-semibold text-[#6b7280] dark:text-[#b0a9a3] hover:text-[#4a2511] underline underline-offset-4 cursor-pointer"
      >
        Continuer sans compte
      </button>
    </CenteredPopupFrame>
  );
}

interface ProviderSignupProps {
  categories: string[];
  gpsActive?: boolean;
  onActivateGps?: (coords?: string) => void;
  onCreate: (
    values: ProfileFormValues & { email?: string; rememberDevice?: boolean },
    imageUrl?: string,
    coverImgUrl?: string,
    posterImgUrl?: string,
    extra?: {
      idPhoto?: string;
      cvUrl?: string;
      cvName?: string;
      cvMime?: string;
      subscriptionMethod?: 'Wave' | 'Orange Money' | 'MTN MoMo';
      subscriptionPhone?: string;
      subscriptionRef?: string;
    },
  ) => void;
  onClose?: () => void;
}

// 12 bite-sized steps (max 1–2 fields per screen, 12 exact dots)
const PROVIDER_STEP_TITLES = [
  'Votre identité',
  'Pièce d’identité',
  'Localisation & WhatsApp',
  'Votre métier',
  'Expérience & tarif',
  'Services & présentation',
  'Affiche & photo de profil',
  'Couverture & CV',
  'Votre Gmail',
  'Sécurité du compte',
  'Abonnement 2 000 FCFA',
  'Vérification finale',
];

export function ProviderSignupView({
  categories,
  gpsActive = false,
  onActivateGps,
  onCreate,
  onClose,
}: ProviderSignupProps) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<ProfileFormValues>({
    nom: '',
    tel: '',
    idType: 'CNI',
    cni: '',
    wa: '',
    q: '',
    m: '',
    ans: '',
    prix: '',
    sv: '',
    bio: '',
    mdp: '',
  });
  const [email, setEmail] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [subMethod, setSubMethod] = useState<'Wave' | 'Orange Money' | 'MTN MoMo'>('Wave');
  const [subPhone, setSubPhone] = useState('');
  const [subRef, setSubRef] = useState('');

  const [file, setFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [idPhotoFile, setIdPhotoFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalSteps = PROVIDER_STEP_TITLES.length;

  const validateCurrentStep = (): boolean => {
    setError('');
    if (step === 0) {
      if (!values.nom.trim()) {
        setError('Le nom complet est obligatoire.');
        return false;
      }
      if (sanitizeDigits(values.tel).length < 8) {
        setError('Entrez un numéro de téléphone valide (au moins 8 chiffres).');
        return false;
      }
      return true;
    }
    if (step === 1) {
      const idMeta = getIdTypeMeta(values.idType || 'CNI');
      if (!isValidIdNumber(values.cni || '')) {
        setError(
          `Entrez un numéro valide pour votre ${idMeta.shortLabel.toLowerCase()} (4 à 64 caractères).`,
        );
        return false;
      }
      if (idMeta.requiresPhoto && !idPhotoFile) {
        setError(
          `Une photo nette à l’appui est obligatoire pour votre ${idMeta.shortLabel.toLowerCase()}.`,
        );
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (!values.q.trim()) {
        setError('Le quartier est obligatoire.');
        return false;
      }
      return true;
    }
    if (step === 3) {
      if (!(values.m || '').trim()) {
        setError('Choisissez ou écrivez votre métier principal.');
        return false;
      }
      return true;
    }
    if (step === 4) {
      if (!(values.ans || '').trim() || Number(values.ans) < 0) {
        setError('Indiquez vos années d’expérience (0 si débutant).');
        return false;
      }
      if (!(values.prix || '').trim() || Number(values.prix) <= 0) {
        setError('Le tarif indicatif en FCFA est obligatoire.');
        return false;
      }
      return true;
    }
    if (step === 5) {
      if (!(values.sv || '').trim()) {
        setError('Indiquez au moins un service proposé.');
        return false;
      }
      if (!(values.bio || '').trim()) {
        setError('Ajoutez une courte présentation de votre savoir-faire.');
        return false;
      }
      return true;
    }
    if (step === 6) {
      if (!posterFile) {
        setError(
          'Veuillez ajouter une affiche de votre service (obligatoire pour apparaître à la une).',
        );
        return false;
      }
      return true;
    }
    if (step === 7) {
      return true; // Cover & CV are optional
    }
    if (step === 8) {
      if (!EMAIL_RE.test(email.trim())) {
        setError('Entrez une adresse Gmail valide (ex. nom@gmail.com).');
        return false;
      }
      return true;
    }
    if (step === 9) {
      if (!(values.mdp || '').trim() || (values.mdp || '').trim().length < MIN_PASSWORD_LENGTH) {
        setError(`Le mot de passe est obligatoire (${MIN_PASSWORD_LENGTH} caractères minimum).`);
        return false;
      }
      if ((values.mdp || '').trim() !== confirmPwd.trim()) {
        setError('Les deux mots de passe ne correspondent pas.');
        return false;
      }
      return true;
    }
    if (step === 10) {
      if (sanitizeDigits(subPhone).length < 8) {
        setError('Entrez le numéro Mobile Money utilisé pour le paiement de 2 000 FCFA.');
        return false;
      }
      if (subRef.trim().length < 4) {
        setError('Entrez la référence de transaction (4 caractères minimum).');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < totalSteps - 1) {
      if (validateCurrentStep()) setStep((s) => s + 1);
      return;
    }
    if (!posterFile) {
      setStep(6);
      setError('Veuillez ajouter une affiche de votre service.');
      return;
    }
    setError('');
    setSubmitting(true);
    const readCv = (f: File): Promise<string | null> =>
      new Promise((resolve) => {
        if (f.size > 2 * 1024 * 1024) {
          resolve(null);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(f);
      });
    const [imgUrl, coverImgUrl, posterImgUrl, idPhotoUrl, cvUrl] = await Promise.all([
      file ? cropImageToDataUrl(file, 500, 0.8) : Promise.resolve(null),
      coverFile ? cropImageToDataUrl(coverFile, 900, 0.78) : Promise.resolve(null),
      cropImageToDataUrl(posterFile, 960, 0.8),
      idPhotoFile ? cropImageToDataUrl(idPhotoFile, 850, 0.76) : Promise.resolve(null),
      cvFile ? readCv(cvFile) : Promise.resolve(null),
    ]);
    setSubmitting(false);
    const finalPoster = posterImgUrl || undefined;
    if (!finalPoster) {
      setError('Impossible de lire cette affiche. Essayez une autre image.');
      return;
    }
    onCreate(
      { ...values, email: email.trim(), rememberDevice },
      imgUrl || undefined,
      coverImgUrl || finalPoster,
      finalPoster,
      {
        idPhoto: idPhotoUrl || undefined,
        cvUrl: cvUrl || undefined,
        cvName: cvUrl && cvFile ? sanitizeFileName(cvFile.name, 'cv.pdf') : undefined,
        cvMime: cvUrl && cvFile ? cvFile.type : undefined,
        subscriptionMethod: subMethod,
        subscriptionPhone: subPhone.trim(),
        subscriptionRef: subRef.trim(),
      },
    );
  };

  const req = <span className="text-[#c2410c]">*</span>;
  const quickTrades = categories.slice(0, 8);

  return (
    <CenteredPopupFrame
      title="Inscription prestataire"
      subtitle={`Étape ${step + 1} sur ${totalSteps} — ${PROVIDER_STEP_TITLES[step]}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <StepIndicator total={totalSteps} current={step} />

      <form onSubmit={handleSubmit} autoComplete="on" className="space-y-4 text-center">
        {step === 0 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Nom complet {req}</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                value={values.nom}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, nom: e.target.value }));
                }}
                placeholder="Ex. Kouadio Jean"
                className="wp-input mt-1.5 text-center"
              />
            </label>
            <label className="wp-field-label text-center">
              <span>Téléphone principal {req}</span>
              <input
                type="tel"
                name="username"
                autoComplete="tel"
                required
                value={values.tel}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, tel: e.target.value }));
                }}
                placeholder="Ex. 07 12 34 56 78"
                className="wp-input mt-1.5 text-center tabular-nums"
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3.5">
            <p className="text-xs text-[#6b7280] dark:text-[#b0a9a3]">
              Choisissez la catégorie de pièce que vous possédez (CNI, CMU, assurance santé, certificat de nationalité, extrait de naissance, permis, passeport…).
            </p>
            <IvorianIdField
              idType={values.idType || 'CNI'}
              idNumber={values.cni || ''}
              hasPhoto={Boolean(idPhotoFile)}
              photoName={idPhotoFile?.name}
              required
              centered
              requirePhotoWhenNeeded
              onChangeType={(nextType) => {
                setError('');
                setValues((prev) => ({ ...prev, idType: nextType }));
              }}
              onChangeNumber={(nextNumber) => {
                setError('');
                setValues((prev) => ({ ...prev, cni: nextNumber }));
              }}
              onPhotoSelect={(f) => setIdPhotoFile(f)}
              onValidationError={setError}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Quartier d’intervention {req}</span>
              <input
                type="text"
                autoComplete="street-address"
                required
                value={values.q}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, q: e.target.value }));
                }}
                placeholder="Ex. Angré, Cocody"
                className="wp-input mt-1.5 text-center"
              />
            </label>
            {onActivateGps && (
              <GeolocationToggle
                compact
                hideIcons
                centered
                active={gpsActive}
                onActivate={(coords) => {
                  onActivateGps(coords);
                  if (!values.q.trim() && coords) {
                    setValues((prev) => ({ ...prev, q: coords }));
                  }
                }}
              />
            )}
            <label className="wp-field-label text-center">
              <span>Numéro WhatsApp (optionnel)</span>
              <input
                type="tel"
                value={values.wa || ''}
                onChange={(e) => setValues((prev) => ({ ...prev, wa: e.target.value }))}
                placeholder="Ex. 07 12 34 56 78"
                className="wp-input mt-1.5 text-center tabular-nums"
              />
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Métier principal {req}</span>
              <input
                type="text"
                list="provider-trade-options"
                required
                value={values.m || ''}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, m: e.target.value }));
                }}
                placeholder="Ex. Plombier, Électricien, Maçon…"
                className="wp-input mt-1.5 text-center"
              />
              <datalist id="provider-trade-options">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </label>
            {quickTrades.length > 0 && (
              <div className="space-y-2 text-left">
                <p className="text-[11px] font-bold text-[#6b7280] dark:text-[#b0a9a3]">
                  Propositions rapides :
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {quickTrades.map((cat) => {
                    const selected = (values.m || '').trim().toLowerCase() === cat.toLowerCase();
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setError('');
                          setValues((prev) => ({ ...prev, m: cat }));
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#4a2511] border-[#4a2511] text-white'
                            : 'bg-[#f8f9fb] dark:bg-[#2a2522] border-[#d1d5db] dark:border-[#3e3834] text-[#2b1810] dark:text-[#f4f4f6] hover:border-[#4a2511]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Années d’expérience {req}</span>
              <input
                type="number"
                min={0}
                max={60}
                required
                value={values.ans || ''}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, ans: e.target.value }));
                }}
                placeholder="Ex. 5 (0 si débutant)"
                className="wp-input mt-1.5 text-center tabular-nums"
              />
            </label>
            <label className="wp-field-label text-center">
              <span>Tarif indicatif en FCFA {req}</span>
              <input
                type="number"
                min={500}
                step={500}
                required
                value={values.prix || ''}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, prix: e.target.value }));
                }}
                placeholder="Ex. 10000"
                className="wp-input mt-1.5 text-center tabular-nums"
              />
              <span className="block text-[11px] font-normal text-[#6b7280] dark:text-[#b0a9a3] mt-1">
                Tarif de départ visible sur votre fiche (négociable avec le client).
              </span>
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Services proposés {req}</span>
              <input
                type="text"
                required
                value={values.sv || ''}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, sv: e.target.value }));
                }}
                placeholder="Ex. Dépannage fuite, installation chauffe-eau"
                className="wp-input mt-1.5 text-center"
              />
            </label>
            <label className="wp-field-label text-center">
              <span>Présentation de votre savoir-faire {req}</span>
              <textarea
                required
                rows={4}
                value={values.bio || ''}
                onChange={(e) => {
                  setError('');
                  setValues((prev) => ({ ...prev, bio: e.target.value }));
                }}
                placeholder="Décrivez brièvement votre expérience, votre zone et votre sérieux…"
                className="wp-input mt-1.5 text-center py-3 resize-none"
              />
            </label>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-3.5 text-left">
            <label className="wp-field-label block">
              <span>Affiche du service (à la une) {req}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setPosterFile(f);
                  if (f) setError('');
                }}
                className="mt-1.5 block w-full text-xs text-[var(--mute)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#4a2511] file:text-white hover:file:bg-[#381a0b] cursor-pointer"
              />
              {posterFile && (
                <p className="text-[11px] font-semibold text-[#15803d] mt-1">
                  Affiche ajoutée : {posterFile.name}
                </p>
              )}
              <span className="block text-[11px] font-normal text-[#6b7280] dark:text-[#b0a9a3] mt-1">
                Votre affiche apparaît automatiquement à la une avec votre abonnement mensuel.
              </span>
            </label>
            <label className="wp-field-label block">
              <span>Photo de profil (optionnel)</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1.5 block w-full text-xs text-[var(--mute)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#ede3d7] file:text-[#4a2511] cursor-pointer"
              />
              {file && (
                <p className="text-[11px] font-semibold text-[#15803d] mt-1">
                  Photo ajoutée : {file.name}
                </p>
              )}
            </label>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-3.5 text-left">
            <p className="text-xs text-[#6b7280] dark:text-[#b0a9a3] text-center">
              Ces deux documents sont optionnels mais augmentent la confiance des clients.
            </p>
            <label className="wp-field-label block">
              <span>Photo de couverture (optionnel)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  if (f && !isAllowedImageFile(f)) {
                    setError('Format d’image non autorisé (JPG, PNG ou WebP).');
                    e.target.value = '';
                    return;
                  }
                  setError('');
                  setCoverFile(f);
                }}
                className="mt-1.5 block w-full text-xs text-[var(--mute)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#ede3d7] file:text-[#4a2511] cursor-pointer"
              />
              {coverFile && (
                <p className="text-[11px] font-semibold text-[#15803d] mt-1">
                  Couverture ajoutée : {coverFile.name}
                </p>
              )}
            </label>
            <label className="wp-field-label block">
              <span>CV ou parcours professionnel — PDF ou photo (optionnel)</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  if (f && !isAllowedCvFile(f)) {
                    setError('Format de CV non autorisé (PDF, DOC, DOCX, JPG, PNG ou WebP).');
                    e.target.value = '';
                    return;
                  }
                  if (f && f.size > 2 * 1024 * 1024) {
                    setError('Le CV ne doit pas dépasser 2 Mo.');
                    e.target.value = '';
                    return;
                  }
                  setError('');
                  setCvFile(f);
                }}
                className="mt-1.5 block w-full text-xs text-[var(--mute)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#ede3d7] file:text-[#4a2511] cursor-pointer"
              />
              {cvFile && (
                <p className="text-[11px] font-semibold text-[#15803d] mt-1">
                  CV ajouté : {cvFile.name}
                </p>
              )}
            </label>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Adresse Gmail {req}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setError('');
                  setEmail(e.target.value);
                }}
                placeholder="Ex. nom@gmail.com"
                className="wp-input mt-1.5 text-center"
              />
            </label>
            <p className="text-[11px] text-[#6b7280] dark:text-[#b0a9a3]">
              Votre adresse Gmail est obligatoire pour sécuriser et retrouver votre espace prestataire.
            </p>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-3.5">
            <label className="wp-field-label text-center">
              <span>Mot de passe {req}</span>
              <div className="relative mt-1.5">
                <input
                  type={showPwd ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                  value={values.mdp || ''}
                  onChange={(e) => {
                    setError('');
                    setValues((prev) => ({ ...prev, mdp: e.target.value }));
                  }}
                  placeholder={`${MIN_PASSWORD_LENGTH} caractères minimum`}
                  className="wp-input text-center pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Masquer' : 'Afficher'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#6b7280] cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {values.mdp && (() => {
                const strength = evaluatePasswordStrength(values.mdp);
                return (
                  <span className={`block text-[11px] font-semibold mt-1 ${strength.colorClass}`}>
                    {strength.label}
                  </span>
                );
              })()}
            </label>
            <label className="wp-field-label text-center">
              <span>Confirmer le mot de passe {req}</span>
              <input
                type={showPwd ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                required
                value={confirmPwd}
                onChange={(e) => {
                  setError('');
                  setConfirmPwd(e.target.value);
                }}
                placeholder="Retapez le mot de passe"
                className="wp-input mt-1.5 text-center"
              />
            </label>
            <UpdateDotToggle
              checked={rememberDevice}
              onChange={setRememberDevice}
              label="Mémoriser ma connexion sur cet appareil"
            />
          </div>
        )}

        {step === 10 && (
          <div className="space-y-3.5">
            <div className="p-3.5 rounded-2xl bg-[#f5efe8] dark:bg-[#2e221c] border border-[#d8c9ba] dark:border-[#49372e] text-center space-y-1">
              <p className="font-display text-xl font-extrabold text-[#4a2511] dark:text-[#f0ccb0] tabular-nums">
                2 000 FCFA / mois
              </p>
              <p className="text-[11.5px] text-[#6b4630] dark:text-[#d9bfa8]">
                Inclus : votre affiche et couverture mises à la une automatiquement, votre espace pro et la réception de commandes (aucun boost à payer).
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Wave', 'Orange Money', 'MTN MoMo'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSubMethod(m)}
                  className={`min-h-[42px] px-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                    subMethod === m
                      ? 'bg-[#4a2511] border-[#4a2511] text-white'
                      : 'bg-white dark:bg-[#2a2522] border-[#d1d5db] dark:border-[#3e3834] text-[var(--ink)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <label className="wp-field-label text-center">
              <span>Numéro {subMethod} {req}</span>
              <input
                type="tel"
                required
                value={subPhone}
                onChange={(e) => {
                  setError('');
                  setSubPhone(e.target.value);
                }}
                placeholder="Ex. 07 12 34 56 78"
                className="wp-input mt-1.5 text-center tabular-nums"
              />
            </label>

            <label className="wp-field-label text-center">
              <span>Référence de paiement {req}</span>
              <input
                type="text"
                required
                value={subRef}
                onChange={(e) => {
                  setError('');
                  setSubRef(e.target.value);
                }}
                placeholder="Ex. WAV-123456"
                className="wp-input mt-1.5 text-center"
              />
            </label>

            <p className="text-[10.5px] text-[#6b7280] dark:text-[#b0a9a3] leading-snug">
              Mode local : la référence est enregistrée sur cet appareil. L’encaissement automatique Mobile Money nécessitera un serveur de paiement.
            </p>
          </div>
        )}

        {step === 11 && (
          <div className="space-y-3 text-center">
            <h2 className="font-display text-lg font-extrabold text-[#2b1810] dark:text-white">
              Vérifiez votre fiche prestataire
            </h2>
            <div className="divide-y divide-[#e5e7eb] dark:divide-[#36312d] text-xs sm:text-sm text-[#1f1b18] dark:text-[#f4f4f6] bg-[#f8f9fb] dark:bg-[#2a2522] rounded-2xl px-4 py-1 border border-[#d1d5db] dark:border-[#3e3834]">
              <p className="py-2">
                <span className="block text-[10px] font-bold text-[#6b7280]">
                  Nom et {getIdTypeLabel(values.idType)}
                </span>
                <span className="font-semibold">
                  {values.nom} — {values.cni}
                </span>
                {idPhotoFile && (
                  <span className="block text-[10.5px] font-bold text-[#15803d]">
                    Photo de pièce fournie
                  </span>
                )}
              </p>
              <p className="py-2">
                <span className="block text-[10px] font-bold text-[#6b7280]">Contact</span>
                <span className="font-semibold tabular-nums break-all">
                  {values.tel} — {email}
                </span>
              </p>
              <p className="py-2">
                <span className="block text-[10px] font-bold text-[#6b7280]">Métier et tarif</span>
                <span className="font-semibold">
                  {values.m} ({values.q}) — {values.prix} FCFA
                </span>
              </p>
              <p className="py-2">
                <span className="block text-[10px] font-bold text-[#6b7280]">Abonnement</span>
                <span className="font-semibold text-[#15803d] dark:text-[#86efac]">
                  2 000 FCFA / mois — {subMethod} ({subRef})
                </span>
              </p>
            </div>
            <p className="text-[11px] font-semibold flex items-center justify-center gap-1.5 text-[#6b7280] dark:text-[#b0a9a3]">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full ${
                  rememberDevice ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                }`}
              />
              {rememberDevice ? 'Connexion mémorisée sur cet appareil.' : 'Connexion non mémorisée.'}
            </p>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="text-xs font-semibold text-[#dc2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn-tap-brown w-full text-base cursor-pointer"
          >
            {step < totalSteps - 1
              ? step === 7 && !coverFile && !cvFile
                ? 'Passer cette étape'
                : 'Suivant'
              : submitting
                ? 'Création en cours...'
                : 'Confirmer mon inscription'}
          </button>
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep((s) => s - 1);
              }}
              className="btn-tap-white w-full text-sm cursor-pointer"
            >
              Précédent
            </button>
          )}
        </div>
      </form>
    </CenteredPopupFrame>
  );
}

interface LoginViewProps {
  accounts: Partial<Record<UserRole, UserAccount>>;
  requiredRole?: UserRole;
  notice?: string;
  onSwitchRole?: (role: UserRole) => void;
  onLoginSuccess: (
    account: UserAccount,
    enteredPassword?: string,
    rememberDevice?: boolean,
  ) => void;
  onGoogleLogin?: (
    role: UserRole,
    profile: { email: string; displayName: string; photoURL?: string },
  ) => void;
  onGoSignup: (targetRole: UserRole) => void;
  onClose?: () => void;
}

export function LoginView({
  accounts,
  requiredRole = 'c',
  onSwitchRole,
  onLoginSuccess,
  onGoogleLogin,
  onGoSignup,
  onClose,
}: LoginViewProps) {
  const activeRole: UserRole = requiredRole;
  const isProviderLogin = activeRole === 'p';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [lockSec, setLockSec] = useState(0);
  const rateScope = `login_${activeRole}`;

  useEffect(() => {
    const status = checkRateLimit(rateScope);
    setLockSec(status.blocked ? status.remainingSec : 0);
  }, [rateScope]);

  useEffect(() => {
    if (lockSec <= 0) return;
    const id = window.setInterval(() => {
      const status = checkRateLimit(rateScope);
      setLockSec(status.blocked ? status.remainingSec : 0);
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockSec, rateScope]);

  const handleRoleSwitch = (nextRole: UserRole) => {
    if (nextRole === activeRole) return;
    setError('');
    setPassword('');
    setIdentifier('');
    onSwitchRole?.(nextRole);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = checkRateLimit(rateScope);
    if (limit.blocked) {
      setLockSec(limit.remainingSec);
      setError(`Trop de tentatives. Patientez ${limit.remainingSec} s avant de réessayer.`);
      return;
    }

    const raw = identifier.trim();
    const digits = sanitizeDigits(raw);
    const isEmail = raw.includes('@');
    const enteredPwd = password.trim();

    if (!isEmail && digits.length < 8) {
      setError('Entrez un numéro de téléphone valide ou votre adresse Gmail.');
      return;
    }
    if (isEmail && !EMAIL_RE.test(raw)) {
      setError('Entrez une adresse Gmail valide.');
      return;
    }
    if (!enteredPwd) {
      setError('Entrez votre mot de passe pour vous connecter.');
      return;
    }

    const matchedAny = Object.values(accounts).find((acc): acc is UserAccount => {
      if (!acc) return false;
      if (isEmail) {
        return (acc.email || '').trim().toLowerCase() === raw.toLowerCase();
      }
      return Boolean(digits) && sanitizeDigits(acc.tel) === digits;
    });

    if (!matchedAny) {
      const rl = recordFailedAttempt(rateScope);
      setLockSec(rl.blocked ? rl.remainingSec : 0);
      setError(
        rl.blocked
          ? `Trop de tentatives. Connexion bloquée ${rl.remainingSec} s par sécurité.`
          : isProviderLogin
            ? 'Identifiant ou mot de passe incorrect.'
            : 'Identifiant ou mot de passe incorrect.',
      );
      return;
    }

    // Strict role access check: reject mismatched account type
    if (matchedAny.role !== activeRole) {
      setError(
        isProviderLogin
          ? 'Ce compte est un compte réservateur (particulier). Sélectionnez l’onglet « Réservateur » pour y accéder.'
          : 'Ce compte est un compte prestataire. Sélectionnez l’onglet « Prestataire » pour y accéder.',
      );
      return;
    }

    setChecking(true);
    try {
      let valid = false;
      if (matchedAny.mdpHash && matchedAny.mdpSalt) {
        valid = await verifyPassword(enteredPwd, matchedAny.mdpHash, matchedAny.mdpSalt);
      } else if (matchedAny.mdp) {
        // Legacy plaintext account verification (migrated to salted hash on login)
        valid = timingSafeStringEqual(matchedAny.mdp, enteredPwd);
      } else {
        if (enteredPwd.length < MIN_PASSWORD_LENGTH) {
          setError(`Définissez un mot de passe d’au moins ${MIN_PASSWORD_LENGTH} caractères pour sécuriser ce compte.`);
          return;
        }
        valid = true;
      }

      if (!valid) {
        const rl = recordFailedAttempt(rateScope);
        setLockSec(rl.blocked ? rl.remainingSec : 0);
        setError(
          rl.blocked
            ? `Trop de tentatives. Connexion bloquée ${rl.remainingSec} s par sécurité.`
            : `Mot de passe incorrect. ${rl.attemptsLeft} essai${rl.attemptsLeft > 1 ? 's' : ''} restant${rl.attemptsLeft > 1 ? 's' : ''}.`,
        );
        return;
      }

      clearAttempts(rateScope);
      setError('');
      onLoginSuccess(matchedAny, enteredPwd);
    } finally {
      setChecking(false);
    }
  };

  return (
    <CenteredPopupFrame
      title={isProviderLogin ? 'Connexion prestataire' : 'Connexion réservateur'}
      subtitle={
        isProviderLogin
          ? 'Espace réservé aux prestataires pour accéder à votre tableau de bord.'
          : 'Espace réservé aux particuliers pour réserver et suivre vos services.'
      }
      onClose={onClose}
    >
      {/* Clear role switcher between Réservateur and Prestataire */}
      <div
        role="tablist"
        aria-label="Type de compte"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f1ede9] dark:bg-[#2a2522] border border-[#e2d8ce] dark:border-[#3e3834]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isProviderLogin}
          onClick={() => handleRoleSwitch('c')}
          className={`min-h-[38px] px-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
            !isProviderLogin
              ? 'bg-[#4a2511] text-white shadow-xs'
              : 'text-[#6b4630] dark:text-[#d9bfa8] hover:text-[#4a2511]'
          }`}
        >
          Réservateur
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isProviderLogin}
          onClick={() => handleRoleSwitch('p')}
          className={`min-h-[38px] px-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
            isProviderLogin
              ? 'bg-[#4a2511] text-white shadow-xs'
              : 'text-[#6b4630] dark:text-[#d9bfa8] hover:text-[#4a2511]'
          }`}
        >
          Prestataire
        </button>
      </div>

      <form onSubmit={handleSubmit} autoComplete="on" className="space-y-4 text-center">

        <label className="wp-field-label text-center">
          <span>
            Téléphone ou Gmail <span className="text-[#c2410c]">*</span>
          </span>
          <input
            type="text"
            name="username"
            autoComplete="username"
            required
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              setError('');
            }}
            placeholder="07 12 34 56 78 ou nom@gmail.com"
            className="wp-input mt-2 text-center"
          />
        </label>

        <label className="wp-field-label text-center">
          <span>
            Mot de passe <span className="text-[#c2410c]">*</span>
          </span>
          <div className="relative mt-2">
            <input
              type={showPwd ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Votre mot de passe"
              className="wp-input text-center pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#6b7280] hover:text-[#4a2511] cursor-pointer"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </label>

        <button
          type="submit"
          disabled={checking || lockSec > 0}
          className="btn-tap-brown w-full text-base cursor-pointer disabled:opacity-60"
        >
          {lockSec > 0
            ? `Bloqué (${lockSec} s)`
            : checking
              ? 'Vérification…'
              : isProviderLogin
                ? 'Accéder à mon espace prestataire'
                : 'Accéder à mon espace réservateur'}
        </button>

        {lockSec > 0 && (
          <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#b45309] dark:text-[#fcd34d]">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Protection active contre les tentatives répétées.
          </p>
        )}

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5"
          >
            {error}
          </p>
        )}
      </form>

      {onGoogleLogin && (
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={checking}
            onClick={async () => {
              setError('');
              setChecking(true);
              try {
                const cred = await signInWithGoogle();
                const u = cred.user;
                onGoogleLogin(activeRole, {
                  email: u.email || '',
                  displayName: u.displayName || (isProviderLogin ? 'Prestataire' : 'Particulier'),
                  photoURL: u.photoURL || undefined,
                });
              } catch {
                setError('Connexion Google annulée ou impossible pour le moment.');
              } finally {
                setChecking(false);
              }
            }}
            className="w-full min-h-[44px] px-4 rounded-xl border border-[#d1d5db] dark:border-[#3e3834] bg-white dark:bg-[#2a2522] hover:bg-[#f8f5f1] dark:hover:bg-[#352d28] text-sm font-bold text-[#1f1b18] dark:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            Continuer avec Google
          </button>
        </div>
      )}

      <div className="pt-2 border-t border-[#e5e7eb] dark:border-[#36312d] space-y-2.5">
        <p className="text-xs text-[#6b7280] dark:text-[#b0a9a3]">
          {isProviderLogin ? 'Pas encore inscrit comme prestataire ?' : 'Pas encore inscrit comme réservateur ?'}
        </p>
        <button
          type="button"
          onClick={() => onGoSignup(activeRole)}
          className="btn-tap-white w-full text-sm cursor-pointer"
        >
          {isProviderLogin ? 'Créer un compte prestataire' : 'Créer un compte réservateur'}
        </button>
      </div>
    </CenteredPopupFrame>
  );
}

export function RolePickerView({
  onSelectRole,
  onClose,
}: {
  onSelectRole: (role: UserRole) => void;
  onClose?: () => void;
}) {
  return (
    <CenteredPopupFrame
      title="S’inscrire"
      subtitle="Choisissez précisément le type de compte que vous souhaitez créer."
      onClose={onClose}
    >
      <div className="space-y-3 text-left">
        <button
          type="button"
          onClick={() => onSelectRole('c')}
          className="btn-tap-brown w-full flex-col !items-start !gap-1 px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="font-display text-base font-extrabold leading-tight flex items-center justify-between w-full gap-2">
            <span>Réservateur (Particulier)</span>
            <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
              Gratuit
            </span>
          </span>
          <span className="text-[11.5px] font-medium text-white/85 leading-snug">
            Je cherche et je réserve un prestataire ou un professionnel près de moi (avec publicités discrètes).
          </span>
        </button>
        <button
          type="button"
          onClick={() => onSelectRole('p')}
          className="btn-tap-white w-full flex-col !items-start !gap-1 px-4 py-3.5 text-left cursor-pointer"
        >
          <span className="font-display text-base font-extrabold leading-tight flex items-center justify-between w-full gap-2">
            <span>Prestataire (Artisan / Pro)</span>
            <span className="text-[11px] font-bold bg-[#4a2511]/10 dark:bg-white/10 text-[#4a2511] dark:text-[#f0ccb0] px-2 py-0.5 rounded-full">
              2 000 FCFA / mois
            </span>
          </span>
          <span className="text-[11.5px] font-medium text-[#6b4630] dark:text-[#d9bfa8] leading-snug">
            Je propose mes services, je publie mon affiche à la une et je reçois des commandes (sans boost supplémentaire).
          </span>
        </button>
      </div>
    </CenteredPopupFrame>
  );
}
