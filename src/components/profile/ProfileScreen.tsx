import { useState, FormEvent } from 'react';
import {
  UserRound,
  LogOut,
  ShieldAlert,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Lock,
} from 'lucide-react';
import { AllergyEntry, UserAccount } from '../../types';
import { COMMON_ALLERGENS } from '../../data/mockData';
import { formatFullDate } from '../../utils/dateUtils';

interface ProfileScreenProps {
  user: UserAccount;
  allergies: AllergyEntry[];
  onUpdateProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'email' | 'phone' | 'kitchenName'>>) => void;
  onChangePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  onLogoutRequest: () => void;
  onAddAllergy: (entry: Omit<AllergyEntry, 'id'>) => { ok: boolean; error?: string };
  onUpdateAllergy: (id: string, entry: Omit<AllergyEntry, 'id'>) => { ok: boolean; error?: string };
  onDeleteAllergyRequest: (entry: AllergyEntry) => void;
}

export function ProfileScreen({
  user,
  allergies,
  onUpdateProfile,
  onChangePassword,
  onLogoutRequest,
  onAddAllergy,
  onUpdateAllergy,
  onDeleteAllergyRequest,
}: ProfileScreenProps) {
  // Profile edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [kitchenName, setKitchenName] = useState(user.kitchenName);
  const [profileError, setProfileError] = useState('');

  // Change password state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Allergy form state
  const [allergyName, setAllergyName] = useState('');
  const [allergySeverity, setAllergySeverity] = useState<AllergyEntry['severity']>('Moderate');
  const [allergyNotes, setAllergyNotes] = useState('');
  const [allergyError, setAllergyError] = useState('');
  const [editingAllergyId, setEditingAllergyId] = useState<string | null>(null);

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    if (fullName.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    onUpdateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || 'Not provided',
      kitchenName: kitchenName.trim() || 'My Kitchen',
    });
    setEditingProfile(false);
  };

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    const result = onChangePassword(currentPassword, newPassword);
    if (!result.ok) {
      setPasswordError(result.error || 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowPasswordForm(false);
  };

  const handleAllergySubmit = (e: FormEvent) => {
    e.preventDefault();
    setAllergyError('');
    const trimmed = allergyName.trim();
    if (trimmed.length < 2) {
      setAllergyError('Please enter an allergy name (e.g., Shellfish, Dairy).');
      return;
    }

    const payload = {
      name: trimmed,
      severity: allergySeverity,
      notes: allergyNotes.trim() || undefined,
    };

    const result = editingAllergyId
      ? onUpdateAllergy(editingAllergyId, payload)
      : onAddAllergy(payload);

    if (!result.ok) {
      setAllergyError(result.error || 'Could not save allergy entry.');
      return;
    }

    setAllergyName('');
    setAllergySeverity('Moderate');
    setAllergyNotes('');
    setEditingAllergyId(null);
  };

  const startEditAllergy = (entry: AllergyEntry) => {
    setEditingAllergyId(entry.id);
    setAllergyName(entry.name);
    setAllergySeverity(entry.severity);
    setAllergyNotes(entry.notes || '');
    setAllergyError('');
  };

  const cancelEditAllergy = () => {
    setEditingAllergyId(null);
    setAllergyName('');
    setAllergySeverity('Moderate');
    setAllergyNotes('');
    setAllergyError('');
  };

  const handleQuickAddAllergen = (name: string) => {
    setAllergyError('');
    const result = onAddAllergy({ name, severity: 'Moderate' });
    if (!result.ok) {
      setAllergyError(result.error || `${name} is already saved.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Profile & allergies
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your account details, password, and food allergy filters.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogoutRequest}
          className="min-h-[44px] self-start sm:self-auto flex items-center gap-2 rounded-2xl border border-[#EBCBC7] bg-status-expired-bg px-4 py-2.5 text-sm font-semibold text-status-expired hover:bg-[#F6DFDC] transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Module 1: Account Management */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-forest text-white text-lg font-bold">
                  {initials || <UserRound className="h-6 w-6" />}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-ink truncate">{user.fullName}</h2>
                  <p className="text-xs text-ink-muted truncate">{user.kitchenName}</p>
                </div>
              </div>

              {!editingProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setFullName(user.fullName);
                    setEmail(user.email);
                    setPhone(user.phone);
                    setKitchenName(user.kitchenName);
                    setProfileError('');
                    setEditingProfile(true);
                  }}
                  className="min-h-[40px] flex items-center gap-1.5 rounded-xl border border-border-soft px-3 text-xs font-semibold text-forest hover:bg-sage-light transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {editingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-3.5" noValidate>
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-medium text-ink-muted mb-1">
                    Full name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="prof-kitchen" className="block text-xs font-medium text-ink-muted mb-1">
                    Kitchen label
                  </label>
                  <input
                    id="prof-kitchen"
                    type="text"
                    value={kitchenName}
                    onChange={(e) => setKitchenName(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="block text-xs font-medium text-ink-muted mb-1">
                    Email address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-medium text-ink-muted mb-1">
                    Phone number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                  />
                </div>

                {profileError && (
                  <p className="rounded-xl bg-status-expired-bg px-3 py-2 text-xs font-medium text-status-expired" role="alert">
                    {profileError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="min-h-[42px] rounded-xl border border-border-soft px-4 text-xs font-semibold text-ink hover:bg-warm-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-forest px-4 text-xs font-semibold text-white hover:bg-forest-dark cursor-pointer"
                  >
                    Save profile
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-border-soft text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-ink-muted">Email</dt>
                  <dd className="font-medium text-ink text-right truncate">{user.email}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-ink-muted">Phone</dt>
                  <dd className="font-medium text-ink tabular-nums text-right">{user.phone}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-ink-muted">Member since</dt>
                  <dd className="font-medium text-ink tabular-nums text-right">
                    {formatFullDate(user.joinedDate)}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Change Password */}
          <section className="rounded-3xl bg-white border border-border-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-forest" />
                <h2 className="text-base font-semibold text-ink">Password</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm((prev) => !prev);
                  setPasswordError('');
                }}
                className="min-h-[38px] text-xs font-semibold text-forest hover:underline cursor-pointer"
              >
                {showPasswordForm ? 'Close' : 'Change password'}
              </button>
            </div>

            {showPasswordForm ? (
              <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3" noValidate>
                <div>
                  <label htmlFor="pw-current" className="block text-xs font-medium text-ink-muted mb-1">
                    Current password
                  </label>
                  <input
                    id="pw-current"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="pw-new" className="block text-xs font-medium text-ink-muted mb-1">
                    New password
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="pw-confirm" className="block text-xs font-medium text-ink-muted mb-1">
                    Confirm new password
                  </label>
                  <input
                    id="pw-confirm"
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-warm-white/60 px-3.5 text-sm text-ink focus:bg-white focus:border-forest"
                    required
                  />
                </div>

                {passwordError && (
                  <p className="rounded-xl bg-status-expired-bg px-3 py-2 text-xs font-medium text-status-expired" role="alert">
                    {passwordError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-2xl bg-forest px-4 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer"
                >
                  Update password
                </button>
              </form>
            ) : (
              <p className="mt-2 text-xs text-ink-muted">
                Updated locally for this prototype session. Demo default is password123.
              </p>
            )}
          </section>
        </div>

        {/* Module 6: Food Allergy Profile */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-border-soft p-5 sm:p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-forest" />
              <h2 className="text-lg font-bold text-ink">Food allergy profile</h2>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Saved allergies automatically hide matching recipes in Recipe Recommendations. Duplicate entries are blocked.
            </p>
          </div>

          {/* Add / Edit Allergy Form */}
          <form
            onSubmit={handleAllergySubmit}
            className="rounded-2xl bg-warm-white border border-border-soft p-4 space-y-3"
            noValidate
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">
                {editingAllergyId ? 'Edit allergy entry' : 'Add a food allergy'}
              </h3>
              {editingAllergyId && (
                <button
                  type="button"
                  onClick={cancelEditAllergy}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel edit</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label htmlFor="allergy-name" className="block text-xs font-medium text-ink-muted mb-1">
                  Allergen name
                </label>
                <input
                  id="allergy-name"
                  type="text"
                  value={allergyName}
                  onChange={(e) => {
                    setAllergyName(e.target.value);
                    setAllergyError('');
                  }}
                  placeholder="e.g., Shellfish, Dairy, Gluten"
                  className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest"
                  required
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="allergy-severity" className="block text-xs font-medium text-ink-muted mb-1">
                  Severity
                </label>
                <select
                  id="allergy-severity"
                  value={allergySeverity}
                  onChange={(e) =>
                    setAllergySeverity(e.target.value as AllergyEntry['severity'])
                  }
                  className="w-full min-h-[44px] rounded-2xl border border-border-soft bg-white px-3.5 text-sm text-ink focus:border-forest"
                >
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Severe">Severe</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="allergy-notes" className="block text-xs font-medium text-ink-muted mb-1">
                Notes (optional)
              </label>
              <input
                id="allergy-notes"
                type="text"
                value={allergyNotes}
                onChange={(e) => setAllergyNotes(e.target.value)}
                placeholder="Avoid cross-contamination, sauces, or oils"
                className="w-full min-h-[42px] rounded-2xl border border-border-soft bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest"
              />
            </div>

            {allergyError && (
              <p className="rounded-xl bg-status-expired-bg px-3 py-2 text-xs font-medium text-status-expired" role="alert">
                {allergyError}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark transition-colors cursor-pointer"
            >
              {editingAllergyId ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Save changes</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Add allergy</span>
                </>
              )}
            </button>
          </form>

          {/* Quick-add Common Allergens */}
          {!editingAllergyId && (
            <div>
              <p className="text-xs font-medium text-ink-muted mb-2">Quick-add common allergens</p>
              <div className="flex flex-wrap gap-2">
                {COMMON_ALLERGENS.map((item) => {
                  const alreadySaved = allergies.some(
                    (a) => a.name.trim().toLowerCase() === item.toLowerCase()
                  );
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={alreadySaved}
                      onClick={() => handleQuickAddAllergen(item)}
                      className={`min-h-[36px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                        alreadySaved
                          ? 'border-border-soft bg-warm-white text-ink-subtle cursor-not-allowed'
                          : 'border-border-soft bg-white text-ink hover:border-forest hover:text-forest cursor-pointer'
                      }`}
                    >
                      {alreadySaved ? `${item} added` : `+ ${item}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Saved Allergies List */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-ink">Saved allergies</h3>
              <span className="text-xs text-ink-muted tabular-nums">
                {allergies.length} recorded
              </span>
            </div>

            {allergies.length === 0 ? (
              <div className="rounded-2xl bg-warm-white p-6 text-center">
                <p className="text-sm font-medium text-ink">No allergies recorded</p>
                <p className="mt-1 text-xs text-ink-muted">
                  All recipes are currently shown in your recommendations.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border-soft border border-border-soft rounded-2xl overflow-hidden">
                {allergies.map((entry) => (
                  <li
                    key={entry.id}
                    className="p-4 bg-white flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{entry.name}</span>
                        <span aria-hidden="true" className="text-ink-subtle text-xs">
                          ·
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            entry.severity === 'Severe'
                              ? 'text-status-expired'
                              : entry.severity === 'Moderate'
                                ? 'text-status-soon'
                                : 'text-status-fresh'
                          }`}
                        >
                          {entry.severity}
                        </span>
                      </div>
                      {entry.notes && (
                        <p className="mt-1 text-xs text-ink-muted leading-relaxed">{entry.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditAllergy(entry)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-sage-light hover:text-forest transition-colors cursor-pointer"
                        aria-label={`Edit ${entry.name} allergy`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAllergyRequest(entry)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-status-expired-bg hover:text-status-expired transition-colors cursor-pointer"
                        aria-label={`Remove ${entry.name} allergy`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
