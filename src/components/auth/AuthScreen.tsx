import { useState, FormEvent } from 'react';
import { Leaf, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { UserAccount } from '../../types';
import { toDateInputValue } from '../../utils/dateUtils';

interface AuthScreenProps {
  existingAccounts: UserAccount[];
  onLogin: (account: UserAccount) => void;
  onRegister: (account: UserAccount) => void;
  onNotify: (message: string, tone: 'success' | 'error' | 'info') => void;
}

export function AuthScreen({
  existingAccounts,
  onLogin,
  onRegister,
  onNotify,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('alessa.rahman@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [kitchenName, setKitchenName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const normalizedEmail = loginEmail.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }

    const found = existingAccounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );

    if (!found || found.password !== loginPassword) {
      setLoginError('Email or password does not match our demo account records.');
      return;
    }

    onLogin(found);
    onNotify(`Welcome back, ${found.fullName.split(' ')[0]}.`, 'success');
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRegError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = regEmail.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setRegError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setRegError('Please enter a valid email address.');
      return;
    }
    if (existingAccounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
      setRegError('An account with this email already exists. Please sign in.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }

    const newAccount: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: phone.trim() || 'Not provided',
      password: regPassword,
      kitchenName: kitchenName.trim() || `${trimmedName.split(' ')[0]}'s Kitchen`,
      joinedDate: toDateInputValue(new Date()),
    };

    onRegister(newAccount);
    onNotify('Account created. Welcome to DapurKu.', 'success');
  };

  return (
    <div className="min-h-screen bg-warm-white flex flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden bg-white border border-border-soft shadow-sm">
        {/* Left Calm Editorial Panel */}
        <div className="bg-forest text-white p-8 sm:p-10 flex flex-col justify-between gap-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">DapurKu</span>
            </div>

            <h1 className="mt-8 text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-balance">
              Keep every shelf fresh, organized, and ready to cook.
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/80 max-w-sm">
              Track household food items, monitor upcoming expiry dates, manage food allergies, and discover recipes from what is already in your kitchen.
            </p>
          </div>

          <div className="border-t border-white/15 pt-5 text-xs text-white/75 space-y-1.5">
            <p className="font-semibold text-white/95">Interactive UI/UX Prototype</p>
            <p>All records are stored locally in your browser using sample data.</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          {/* Segmented Mode Switch */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-warm-white p-1 border border-border-soft mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setLoginError('');
              }}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-forest shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setRegError('');
              }}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-forest shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Create account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
              <div>
                <h2 className="text-xl font-bold text-ink">Welcome back</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Sign in to access your kitchen inventory.
                </p>
              </div>

              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-ink mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 px-4 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-ink mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full min-h-[46px] rounded-2xl border border-border-soft bg-warm-white/60 pl-4 pr-11 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-ink-subtle hover:text-ink cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="rounded-xl bg-status-expired-bg px-3.5 py-2.5 text-xs font-medium text-status-expired" role="alert">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-dark active:scale-[0.99] transition-all cursor-pointer"
              >
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-ink-subtle pt-1">
                Demo account pre-filled: alessa.rahman@example.com · password123
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
              <div>
                <h2 className="text-xl font-bold text-ink">Create your account</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Set up your personal kitchen profile in seconds.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-name" className="block text-sm font-medium text-ink mb-1">
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Farah Nadia"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="reg-kitchen" className="block text-sm font-medium text-ink mb-1">
                    Kitchen label
                  </label>
                  <input
                    id="reg-kitchen"
                    type="text"
                    value={kitchenName}
                    onChange={(e) => setKitchenName(e.target.value)}
                    placeholder="My Kitchen"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-ink mb-1">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="farah@example.com"
                  className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-ink mb-1">
                  Phone number (optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+60 12-000 0000"
                  className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-medium text-ink mb-1">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-medium text-ink mb-1">
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:border-forest transition-colors"
                    required
                  />
                </div>
              </div>

              {regError && (
                <p className="rounded-xl bg-status-expired-bg px-3.5 py-2.5 text-xs font-medium text-status-expired" role="alert">
                  {regError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-dark active:scale-[0.99] transition-all cursor-pointer"
              >
                <span>Create account</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
