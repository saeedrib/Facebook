import { useState } from 'react';
import { Globe, Layers, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../lib/assets';
import {
  loginWithPhoneAndPassword,
  registerWithPhoneAndProfile,
  requestPasswordReset,
} from '../lib/firestoreService';
import { TRANSLATIONS } from '../lib/i18n';
import { useBackNavigation } from '../lib/BackNavigationContext';
import type { GenderOption, LanguageCode } from '../types';
import { SafeImage } from './MediaPrimitives';
import { PWAInstallButton } from './PWAControls';

interface AuthLandingProps {
  language: LanguageCode;
  onToggleLanguage: (lang: LanguageCode) => void;
  onGoogleSignIn: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export function AuthLanding({
  language,
  onToggleLanguage,
  onGoogleSignIn,
  isSigningIn,
  authError,
}: AuthLandingProps) {
  const t = TRANSLATIONS[language];
  const { pushOverlay, dismissOverlay } = useBackNavigation();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');

  const openSubMode = (next: 'register' | 'forgot') => {
    setMode(next);
    pushOverlay('auth-submode', () => setMode('login'));
  };

  const backToLoginMode = () => {
    setMode('login');
    dismissOverlay('auth-submode');
  };
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [gender, setGender] = useState<GenderOption>('male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  const mapAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/operation-not-allowed')) {
      return language === 'ha'
        ? 'Ba a kunna shiga da Lambar Waya/Imel a Firebase Console ba tukuna. Za ka iya amfani da "Shiga da Google" a ƙasa ko ka kunna Email/Password a Firebase Console.'
        : 'Email/Password sign-in is not yet enabled in Firebase Console. Use "Continue with Google" below or enable Email/Password in Firebase Console.';
    }
    if (raw.includes('auth/email-already-in-use')) {
      return language === 'ha'
        ? 'An riga an buɗe asusu da wannan lambar wayar ko imel.'
        : 'An account already exists with this phone number or email.';
    }
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password') || raw.includes('auth/user-not-found')) {
      return language === 'ha'
        ? 'Lambar waya ko kalmar sirri ba daidai ba ne.'
        : 'Incorrect phone number or password.';
    }
    if (raw.includes('auth/weak-password')) {
      return language === 'ha'
        ? 'Kalmar sirri ta yi rauni — sanya aƙalla haruffa 6.'
        : 'Password must be at least 6 characters.';
    }
    return raw;
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    if (!phoneInput.trim() || !passwordInput) return;
    setSubmitting(true);
    try {
      await loginWithPhoneAndPassword(phoneInput, passwordInput);
    } catch (err) {
      setLocalError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);

    if (passwordInput.length < 6) {
      setLocalError(
        language === 'ha'
          ? 'Kalmar sirri ta zama aƙalla haruffa 6.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (passwordInput !== confirmPassword) {
      setLocalError(
        language === 'ha'
          ? 'Kalmomin sirri ba su yi daidai ba.'
          : 'Passwords do not match.'
      );
      return;
    }
    if (!phoneInput.trim() || !firstName.trim() || !lastName.trim() || !dateOfBirth) {
      setLocalError(
        language === 'ha'
          ? 'Da fatan za ka cike duka guraben da ake buƙata.'
          : 'Please complete all required registration fields.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await registerWithPhoneAndProfile({
        firstName,
        lastName,
        phoneNumber: phoneInput,
        recoveryEmail,
        gender,
        dateOfBirth,
        password: passwordInput,
        language,
      });
    } catch (err) {
      setLocalError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setLocalError(
        language === 'ha'
          ? 'Da fatan za ka sanya cikakken adireshin imel don karɓar saƙon sabunta kalmar sirri.'
          : 'Please enter a valid email address to receive the password reset link.'
      );
      return;
    }
    setSubmitting(true);
    try {
      await requestPasswordReset(resetEmail);
      setLocalSuccess(
        language === 'ha'
          ? 'An aika hanyar sabunta kalmar sirri zuwa imel ɗinka. Duba Inbox ko Spam.'
          : 'Password reset link sent to your email. Check your Inbox or Spam folder.'
      );
    } catch (err) {
      setLocalError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const activeError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0F1419] flex flex-col justify-between">
      <header className="w-full max-w-[1200px] mx-auto px-6 py-5 flex items-center justify-between gap-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#1877F2] text-white font-display font-extrabold text-xl flex items-center justify-center">
            A
          </div>
          <span className="font-display font-extrabold text-2xl tracking-tight text-[#1877F2]">
            {t.brandName}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onToggleLanguage('ha')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'ha'
                ? 'bg-[#1877F2] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Hausa
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('en')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'en'
                ? 'bg-[#1877F2] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            English
          </button>
        </div>
      </header>

      <main className="w-full max-w-[1200px] mx-auto px-6 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h1
              className="font-display font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12]"
              style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
            >
              {t.loginHeadline}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {t.loginSubhead}
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181F29] aspect-[16/9]">
            <SafeImage
              src={GENERATED_ASSETS.communityCover}
              alt="All In One community gathering"
              className="w-full h-full object-cover"
              fallbackLabel="All In One Community"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Globe className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span>{t.featurePosts}</span>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Layers className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span>{t.featureFriends}</span>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <MessageCircle className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span>{t.featureChat}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="w-full bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5">
            {activeError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 leading-relaxed"
              >
                {activeError}
              </div>
            )}

            {localSuccess && (
              <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                {localSuccess}
              </div>
            )}

            {mode === 'login' && (
              <>
                <form onSubmit={handlePhoneLogin} className="space-y-3.5">
                  <div>
                    <input
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      required
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                  <div>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      required
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white font-display font-bold text-base transition-colors cursor-pointer"
                  >
                    {submitting ? t.signingIn : t.loginButton}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLocalError(null);
                        setLocalSuccess(null);
                        openSubMode('forgot');
                      }}
                      className="text-sm font-medium text-[#1877F2] hover:underline cursor-pointer"
                    >
                      {t.forgotPassword}
                    </button>
                  </div>
                </form>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                  <span className="text-xs font-medium text-slate-400">{t.orDivider}</span>
                  <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      setLocalSuccess(null);
                      openSubMode('register');
                    }}
                    className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base transition-colors cursor-pointer"
                  >
                    {t.createAccountButton}
                  </button>

                  <button
                    type="button"
                    onClick={onGoogleSignIn}
                    disabled={isSigningIn}
                    className="w-full min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 text-slate-800 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>{isSigningIn ? t.signingIn : t.continueWithGoogle}</span>
                  </button>
                </div>
              </>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    {t.createAccountButton}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      backToLoginMode();
                    }}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
                    aria-label={t.close}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t.firstName}
                    maxLength={40}
                    required
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t.lastName}
                    maxLength={40}
                    required
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder={t.phoneNumber}
                  maxLength={30}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />

                <input
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder={t.recoveryEmailOptional}
                  maxLength={254}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {t.dateOfBirth}
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {t.gender}
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderOption)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                    >
                      <option value="male">{t.genderMale}</option>
                      <option value="female">{t.genderFemale}</option>
                      <option value="other">{t.genderOther}</option>
                    </select>
                  </div>
                </div>

                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={t.passwordLabel}
                  minLength={6}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.confirmPasswordPlaceholder}
                  minLength={6}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-display font-bold text-base transition-colors cursor-pointer"
                >
                  {submitting ? t.signingIn : t.registerSubmit}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLocalError(null);
                    backToLoginMode();
                  }}
                  className="w-full text-center text-sm font-medium text-[#1877F2] hover:underline cursor-pointer"
                >
                  {t.backToLogin}
                </button>
              </form>
            )}

            {mode === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    {t.resetPasswordTitle}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.resetPasswordDesc}
                  </p>
                </div>

                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  {t.sendResetLink}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLocalError(null);
                    setLocalSuccess(null);
                    backToLoginMode();
                  }}
                  className="w-full text-center text-sm font-medium text-[#1877F2] hover:underline cursor-pointer"
                >
                  {t.backToLogin}
                </button>
              </form>
            )}

            <PWAInstallButton language={language} variant="landing" />

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {language === 'ha'
                  ? 'Bayananka na sirri suna cikin cikakken tsaro a All In One.'
                  : 'Your private credentials and profile data are protected on All In One.'}
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-[1200px] mx-auto px-6 py-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>All In One · 2026</span>
        <span>{language === 'ha' ? 'Hausa · English' : 'English · Hausa'}</span>
      </footer>
    </div>
  );
}
