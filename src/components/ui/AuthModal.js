'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Smartphone,
  Mail,
  X,
  KeyRound,
  RotateCw,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import {
  identifyUser,
  requestOtp,
  verifyOtp,
  completeOtpSignup,
} from '@/lib/api';

const EMPTY_OTP = ['', '', '', '', '', ''];

function isLikelyPhone(value) {
  const cleaned = value.trim().replace(/[\s\-().+]/g, '');
  return cleaned.length > 0 && /^\d+$/.test(cleaned) && !value.includes('@');
}

export default function AuthModal() {
  const { authModalOpen, closeAuthModal, completeAuthSession, login } = useAuth();
  const { refreshCart, showToast } = useCart();

  // Steps: 'identify' | 'otp' | 'password' | 'profile'
  const [step, setStep] = useState('identify');
  const [identifierInput, setIdentifierInput] = useState('');
  const [accountMeta, setAccountMeta] = useState({
    identifier: '',
    display: '',
    masked: '',
    channel: 'email',
    exists: false,
    hasPassword: false,
    allowOtp: true,
    nameHint: '',
  });

  // OTP state
  const [otpDigits, setOtpDigits] = useState(EMPTY_OTP);
  const [devOtp, setDevOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const otpRefs = useRef([]);

  // Password state
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // New user profile state
  const [registrationToken, setRegistrationToken] = useState('');
  const [fullName, setFullName] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Status
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const identifierRef = useRef(null);
  const pwdRef = useRef(null);
  const nameRef = useRef(null);

  const resetFlow = useCallback(() => {
    setStep('identify');
    setIdentifierInput('');
    setOtpDigits(EMPTY_OTP);
    setDevOtp('');
    setResendTimer(0);
    setPassword('');
    setShowPwd(false);
    setRegistrationToken('');
    setFullName('');
    setNewPassword('');
    setError('');
    setInfo('');
    setSubmitting(false);
  }, []);

  // Modal lifecycle: ESC close + body scroll lock + autofocus
  useEffect(() => {
    if (!authModalOpen) {
      resetFlow();
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [authModalOpen, closeAuthModal, resetFlow]);

  // Autofocus on step change
  useEffect(() => {
    if (!authModalOpen) return;
    const t = setTimeout(() => {
      if (step === 'identify') identifierRef.current?.focus();
      if (step === 'otp') otpRefs.current[0]?.focus();
      if (step === 'password') pwdRef.current?.focus();
      if (step === 'profile') nameRef.current?.focus();
    }, 60);
    return () => clearTimeout(t);
  }, [authModalOpen, step]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const phoneMode = isLikelyPhone(identifierInput);

  const finalizeLogin = async (token, user, message) => {
    completeAuthSession(token, user);
    await refreshCart();
    showToast(message);
    closeAuthModal();
  };

  const triggerOtpSend = async (targetIdentifier, baseMeta = {}) => {
    const res = await requestOtp(targetIdentifier);
    const data = res.data || {};
    setAccountMeta((prev) => ({
      ...prev,
      ...baseMeta,
      identifier: data.identifier || targetIdentifier,
      display: data.display || baseMeta.display || targetIdentifier,
      masked: data.masked || baseMeta.masked || '',
      channel: data.channel || baseMeta.channel || 'email',
      exists: data.exists ?? baseMeta.exists,
      hasPassword: data.hasPassword ?? baseMeta.hasPassword,
    }));
    setOtpDigits(EMPTY_OTP);
    setDevOtp(data.devOtp || '');
    setResendTimer(data.resendCooldownSeconds || 30);
    setInfo(res.message || 'Verification code sent.');
    setError('');
    setStep('otp');
  };

  // Step 1: Identify email or mobile number
  const handleIdentify = async (e) => {
    e.preventDefault();
    const raw = identifierInput.trim();
    if (!raw) {
      setError('Enter your 10-digit mobile number or email address.');
      return;
    }
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const idRes = await identifyUser(raw);
      const meta = idRes.data;
      setAccountMeta(meta);

      if (!meta.allowOtp && meta.exists && meta.hasPassword) {
        // Password-only accounts (e.g. admin portal accounts) go straight to password step
        setStep('password');
        return;
      }

      // Flipkart / Amazon instant OTP flow for both returning and new shoppers
      await triggerOtpSend(meta.identifier, meta);
    } catch (err) {
      setError(err.message || 'Please enter a valid mobile number or email.');
    } finally {
      setSubmitting(false);
    }
  };

  // Verify 6-digit OTP
  const handleVerifyOtp = useCallback(
    async (codeOverride) => {
      const code = (codeOverride || otpDigits.join('')).replace(/\D/g, '');
      if (code.length !== 6) {
        setError('Please enter all 6 digits of the verification code.');
        return;
      }
      setError('');
      setSubmitting(true);
      try {
        const res = await verifyOtp(accountMeta.identifier, code);
        const data = res.data;
        if (data.isNewUser) {
          setRegistrationToken(data.registrationToken);
          setInfo('');
          setDevOtp('');
          setStep('profile');
        } else {
          const firstName = (data.user?.name || '').split(' ')[0];
          await finalizeLogin(
            data.token,
            data.user,
            firstName ? `Welcome back, ${firstName}` : 'Welcome back to Icon'
          );
        }
      } catch (err) {
        setError(err.message || 'Invalid verification code.');
        setOtpDigits(EMPTY_OTP);
        otpRefs.current[0]?.focus();
      } finally {
        setSubmitting(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [otpDigits, accountMeta.identifier]
  );

  // OTP digit box handlers
  const handleOtpChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Handle pasting multiple digits into any box
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = [...EMPTY_OTP];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpDigits(next);
      setError('');
      const focusIdx = Math.min(chars.length, 5);
      otpRefs.current[focusIdx]?.focus();
      if (chars.length === 6) {
        handleVerifyOtp(next.join(''));
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    setError('');

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    } else if (next.every((d) => d.length === 1)) {
      handleVerifyOtp(next.join(''));
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleAutoFillDevOtp = () => {
    if (!devOtp || devOtp.length !== 6) return;
    const digits = devOtp.split('');
    setOtpDigits(digits);
    setError('');
    otpRefs.current[5]?.focus();
    handleVerifyOtp(devOtp);
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0 || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await triggerOtpSend(accountMeta.identifier, accountMeta);
    } catch (err) {
      setError(err.message || 'Could not resend code right now.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 3: Password login fallback (Amazon style)
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await login(accountMeta.identifier, password);
      await refreshCart();
      const firstName = (user?.name || '').split(' ')[0];
      showToast(firstName ? `Welcome back, ${firstName}` : 'Welcome back to Icon');
      closeAuthModal();
    } catch (err) {
      setError(err.message || 'Incorrect password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Switch from password back to OTP
  const handleSwitchToOtp = async () => {
    setError('');
    setSubmitting(true);
    try {
      await triggerOtpSend(accountMeta.identifier, accountMeta);
    } catch (err) {
      setError(err.message || 'Could not send OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 4: Complete profile for new verified shopper
  const handleCompleteSignup = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await completeOtpSignup({
        registrationToken,
        name: fullName.trim(),
        ...(newPassword ? { password: newPassword } : {}),
      });
      const firstName = (res.data.user?.name || '').split(' ')[0];
      await finalizeLogin(
        res.data.token,
        res.data.user,
        firstName ? `Welcome to Icon, ${firstName}` : 'Account created'
      );
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  // Quick demo sign-in shortcut (Amazon/Flipkart testing convenience)
  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      setIdentifierInput('demo@covera.co');
      const idRes = await identifyUser('demo@covera.co');
      setAccountMeta(idRes.data);
      setPassword('password123');
      setStep('password');
    } catch (err) {
      setError(err.message || 'Demo account unavailable.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeIdentifier = () => {
    setStep('identify');
    setOtpDigits(EMPTY_OTP);
    setDevOtp('');
    setPassword('');
    setError('');
    setInfo('');
  };

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or create Icon account"
    >
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[3px]"
        onClick={closeAuthModal}
      />

      {/* Modal Panel */}
      <div className="relative w-full sm:max-w-[440px] bg-white rounded-t-[26px] sm:rounded-[24px] shadow-2xl overflow-hidden animate-modal-in pb-safe sm:pb-0">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5">
          <span className="w-10 h-1 rounded-full bg-[#dce1da]" />
        </div>

        {/* Header */}
        <div className="px-6 sm:px-7 pt-5 sm:pt-6 pb-4 flex items-start justify-between gap-4 border-b border-[#edf0eb]">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-forest font-semibold mb-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Secure Sign-In
            </p>
            <h2 className="font-serif text-[32px] sm:text-[34px] leading-[1.04] text-[#111311]">
              {step === 'identify' && 'Sign in or register'}
              {step === 'otp' &&
                (accountMeta.exists && accountMeta.nameHint
                  ? `Welcome back, ${accountMeta.nameHint}`
                  : 'Verify your code')}
              {step === 'password' &&
                (accountMeta.nameHint
                  ? `Welcome back, ${accountMeta.nameHint}`
                  : 'Enter password')}
              {step === 'profile' && 'One last step'}
            </h2>
            <p className="mt-1 text-xs text-[#667065]">
              {step === 'identify' && 'Use your mobile number or email to continue instantly.'}
              {step === 'otp' &&
                `Enter the 6-digit code sent to your ${accountMeta.channel === 'phone' ? 'mobile number' : 'email address'
                }.`}
              {step === 'password' && 'Sign in securely with your Icon password.'}
              {step === 'profile' && 'Tell us your name so we can personalize your orders.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="w-8 h-8 rounded-full bg-surface-card hover:bg-sage-wash text-[#1a221b] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 sm:px-7 py-5 sm:py-6">
          {/* Active Identifier Pill (steps 2–4) */}
          {step !== 'identify' && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#f5f7f3] border border-[#e3e8e0] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {accountMeta.channel === 'phone' ? (
                  <Smartphone className="w-4 h-4 text-forest shrink-0" />
                ) : (
                  <Mail className="w-4 h-4 text-forest shrink-0" />
                )}
                <span className="text-[13px] font-medium text-[#1b231c] truncate">
                  {accountMeta.display || accountMeta.identifier}
                </span>
                {step === 'profile' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-forest/10 text-forest text-[10px] font-semibold shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>
              {step !== 'profile' && (
                <button
                  type="button"
                  onClick={handleChangeIdentifier}
                  className="text-xs font-semibold text-forest hover:underline shrink-0"
                >
                  Change
                </button>
              )}
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-badge-sale/10 border border-badge-sale/20 text-badge-sale text-xs font-medium">
              {error}
            </div>
          )}

          {/* STEP 1: IDENTIFY (Amazon / Flipkart single unified entry) */}
          {step === 'identify' && (
            <form onSubmit={handleIdentify} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-identifier"
                  className="block text-xs font-medium text-[#2f372f] mb-1.5"
                >
                  Mobile number or email
                </label>
                <div className="relative flex items-center">
                  {phoneMode && (
                    <span className="absolute left-3.5 text-[13px] font-semibold text-forest border-r border-[#dce2d9] pr-2.5 select-none">
                      +91
                    </span>
                  )}
                  <input
                    id="auth-identifier"
                    ref={identifierRef}
                    type="text"
                    required
                    autoComplete="username"
                    inputMode={phoneMode ? 'tel' : 'email'}
                    value={identifierInput}
                    onChange={(e) => {
                      setIdentifierInput(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="98765 43210 or you@example.com"
                    className={`w-full h-12 ${phoneMode ? 'pl-[62px]' : 'pl-4'
                      } pr-4 rounded-xl border border-[#cdd5ca] bg-white text-[14px] text-[#111311] placeholder:text-[#8d958b] focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending code...' : 'Continue'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>

              {/* Trust Strip */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl bg-[#f6f8f4]">
                  <Lock className="w-3.5 h-3.5 text-forest" />
                  <span className="text-[10.5px] font-medium text-[#3b443b]">
                    SSL Encrypted
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl bg-[#f6f8f4]">
                  <KeyRound className="w-3.5 h-3.5 text-forest" />
                  <span className="text-[10.5px] font-medium text-[#3b443b]">
                    OTP Verified
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl bg-[#f6f8f4]">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                  <span className="text-[10.5px] font-medium text-[#3b443b]">
                    No Spam Ever
                  </span>
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between gap-2 text-[11.5px] text-[#6a7269]">
                <span>New to Icon? We&apos;ll set up your account automatically.</span>
              </div>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={submitting}
                className="w-full py-2 rounded-full border border-[#dbe1d8] hover:border-forest/40 text-xs font-medium text-forest transition-colors"
              >
                Try demo account (demo@covera.co)
              </button>
            </form>
          )}

          {/* STEP 2: 6-DIGIT OTP VERIFICATION */}
          {step === 'otp' && (
            <div className="space-y-4">
              {info && !error && (
                <p className="text-xs text-[#4f594e]">{info}</p>
              )}

              {/* Local Development Helper (only returned by backend when NODE_ENV !== 'production') */}
              {devOtp && (
                <div className="px-3.5 py-2.5 rounded-xl bg-limepill/40 border border-forest/15 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-forest/75">
                      Local Test OTP
                    </p>
                    <p className="text-[15px] font-bold tracking-[0.22em] text-forest">
                      {devOtp}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFillDevOtp}
                    className="px-3 py-1.5 rounded-full bg-forest text-white text-[11px] font-medium hover:bg-forest-light transition-colors shrink-0"
                  >
                    Auto-fill
                  </button>
                </div>
              )}

              {/* 6-digit OTP Boxes */}
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={6}
                    value={digit}
                    aria-label={`Verification digit ${idx + 1}`}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-full h-12 sm:h-13 text-center text-lg font-semibold text-[#111311] rounded-xl border border-[#cdd5ca] bg-white focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/15 transition-all"
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={submitting || otpDigits.some((d) => !d)}
                onClick={() => handleVerifyOtp()}
                className="w-full h-12 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors disabled:opacity-55"
              >
                {submitting ? 'Verifying...' : 'Verify & Continue'}
              </button>

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                <button
                  type="button"
                  disabled={resendTimer > 0 || submitting}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1.5 font-medium text-forest disabled:text-[#7c847b] hover:underline disabled:no-underline"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
                </button>

                {accountMeta.exists && accountMeta.hasPassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep('password');
                    }}
                    className="font-medium text-[#3d463d] hover:text-forest hover:underline"
                  >
                    Use password instead
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: PASSWORD FALLBACK (Amazon style) */}
          {step === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#2f372f] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    ref={pwdRef}
                    required
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your password"
                    className="w-full h-12 pl-4 pr-11 rounded-xl border border-[#cdd5ca] bg-white text-[14px] text-[#111311] focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b736a] hover:text-forest"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>

              {accountMeta.allowOtp && (
                <div className="flex items-center justify-center pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSwitchToOtp}
                    className="text-xs font-semibold text-forest hover:underline"
                  >
                    Get a one-time code (OTP) instead
                  </button>
                </div>
              )}
            </form>
          )}

          {/* STEP 4: COMPLETE NEW USER PROFILE */}
          {step === 'profile' && (
            <form onSubmit={handleCompleteSignup} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs font-medium text-[#2f372f] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="auth-fullname"
                  ref={nameRef}
                  required
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Arjun Nair"
                  className="w-full h-12 px-4 rounded-xl border border-[#cdd5ca] bg-white text-[14px] text-[#111311] focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-new-password"
                  className="block text-xs font-medium text-[#2f372f] mb-1.5"
                >
                  Set a password <span className="text-[#7e867d] font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    id="auth-new-password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters — or skip & use OTP"
                    className="w-full h-12 pl-4 pr-11 rounded-xl border border-[#cdd5ca] bg-white text-[14px] text-[#111311] focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b736a] hover:text-forest"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#747c73]">
                  Skip this if you prefer quick OTP sign-in every time.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors disabled:opacity-60"
              >
                {submitting ? 'Creating account...' : 'Create My Account'}
              </button>
            </form>
          )}
        </div>

        {/* Secure Footer Bar */}
        <div className="px-6 sm:px-7 py-3 bg-[#f7f9f5] border-t border-[#ebf0e8] flex items-center justify-center gap-1.5 text-[11px] text-[#60695f]">
          <Lock className="w-3 h-3 text-forest" />
          <span>By continuing, you agree to Icon&apos;s Terms &amp; Privacy Policy.</span>
        </div>
      </div>
    </div>
  );
}
