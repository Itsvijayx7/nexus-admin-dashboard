import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Sliders,
  User,
  Palette,
  Bell,
  Shield,
  Save,
  Sun,
  Moon,
  Monitor,
  KeyRound,
  UserCog,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { updateSettingsSection, addToast } from '../../store/slices/uiSlice';
import { cn } from '../../utils/formatters';

const SECTIONS = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'account', label: 'Account', icon: UserCog },
  { id: 'appearance', label: 'Appearance & Theme', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function ToggleSwitch({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-xs font-semibold text-text-primary sm:text-sm">
          {label}
        </p>
        {description ? (
          <p className="mt-0.5 text-xs text-text-secondary">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30',
          checked ? 'bg-primary' : 'bg-border-strong'
        )}
      >
        <span
          className={cn(
            'inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform',
            checked ? 'translate-x-5.5' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const settings = useSelector((state) => state.ui.settings);

  const initialTab = searchParams.get('tab') || 'general';
  const [activeTab, setActiveTab] = useState(
    SECTIONS.some((s) => s.id === initialTab) ? initialTab : 'general'
  );

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && SECTIONS.some((s) => s.id === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const [generalForm, setGeneralForm] = useState(settings.general);
  const [profileForm, setProfileForm] = useState(settings.profile);

  useEffect(() => {
    setGeneralForm(settings.general);
    setProfileForm(settings.profile);
  }, [settings]);

  const {
    register: registerPwd,
    handleSubmit: handlePwdSubmit,
    reset: resetPwd,
    formState: { errors: pwdErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    dispatch(updateSettingsSection({ section: 'general', values: generalForm }));
    dispatch(
      addToast({
        type: 'success',
        title: 'General settings saved',
        message: 'Workspace configuration persisted to LocalStorage.',
      })
    );
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    dispatch(updateSettingsSection({ section: 'profile', values: profileForm }));
    dispatch(
      addToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your administrator profile was updated.',
      })
    );
  };

  const handlePasswordChange = () => {
    resetPwd();
    dispatch(
      addToast({
        type: 'success',
        title: 'Password policy verified (Demo)',
        message: 'Password update validated cleanly in frontend demo mode.',
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure workspace defaults, profile identity, theme appearance, notifications, and security."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Settings Sub-Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Settings sections"
            className="surface-card flex flex-row gap-1 overflow-x-auto p-2 lg:flex-col"
          >
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => switchTab(sec.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <div className="lg:col-span-9">
          {activeTab === 'general' ? (
            <form
              onSubmit={handleSaveGeneral}
              className="surface-card space-y-5 p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  General Workspace Settings
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Control organization display details and default formatting.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Workspace Name"
                  value={generalForm.workspaceName}
                  onChange={(e) =>
                    setGeneralForm((p) => ({
                      ...p,
                      workspaceName: e.target.value,
                    }))
                  }
                />
                <Input
                  label="Operations Email"
                  type="email"
                  value={generalForm.supportEmail}
                  onChange={(e) =>
                    setGeneralForm((p) => ({
                      ...p,
                      supportEmail: e.target.value,
                    }))
                  }
                />
                <Select
                  label="Default Timezone"
                  value={generalForm.timezone}
                  onChange={(e) =>
                    setGeneralForm((p) => ({ ...p, timezone: e.target.value }))
                  }
                  options={[
                    'America/Los_Angeles',
                    'America/New_York',
                    'Europe/London',
                    'Europe/Berlin',
                    'Asia/Tokyo',
                  ]}
                />
                <Select
                  label="Display Currency"
                  value={generalForm.currency}
                  onChange={(e) =>
                    setGeneralForm((p) => ({ ...p, currency: e.target.value }))
                  }
                  options={['USD', 'EUR', 'GBP', 'CAD']}
                />
              </div>
              <div className="flex justify-end border-t border-border pt-4">
                <Button type="submit" variant="primary" size="sm" leftIcon={Save}>
                  Save General Settings
                </Button>
              </div>
            </form>
          ) : null}

          {activeTab === 'profile' ? (
            <form
              onSubmit={handleSaveProfile}
              className="surface-card space-y-5 p-6"
            >
              <div className="flex items-center gap-4">
                <Avatar
                  src={profileForm.avatar}
                  name={profileForm.fullName}
                  size="xl"
                />
                <div>
                  <h2 className="text-base font-semibold text-text-primary">
                    {profileForm.fullName}
                  </h2>
                  <p className="text-xs text-text-secondary">
                    {profileForm.title} · {profileForm.location}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                />
                <Input
                  label="Email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
                <Input
                  label="Job Title"
                  value={profileForm.title}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, title: e.target.value }))
                  }
                />
                <Input
                  label="Location"
                  value={profileForm.location}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, location: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-text-secondary">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <div className="flex justify-end border-t border-border pt-4">
                <Button type="submit" variant="primary" size="sm" leftIcon={Save}>
                  Update Profile
                </Button>
              </div>
            </form>
          ) : null}

          {activeTab === 'account' ? (
            <div className="surface-card space-y-5 p-6">
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Account &amp; Role Entitlements
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Inspect your current session tier and frontend mock workspace mode.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[var(--radius-md)] border border-border p-4">
                  <p className="text-xs text-text-muted">Account ID</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-text-primary">
                    USR-1001
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-border p-4">
                  <p className="text-xs text-text-muted">Access Level</p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant="primary">Super Admin</Badge>
                    <Badge variant="success" dot>
                      Active
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-border bg-bg-subtle/40 p-4 text-xs text-text-secondary">
                All mutations (users, products, orders, notifications, messages, and
                settings) persist automatically in browser <code className="font-mono">localStorage</code>{' '}
                using a modular async service layer ready for REST API swap-in.
              </div>
            </div>
          ) : null}

          {activeTab === 'appearance' ? (
            <div className="surface-card space-y-6 p-6">
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Theme &amp; Layout Preferences
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Customize color scheme, sidebar behavior, and table density.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { id: 'light', label: 'Light Mode', icon: Sun },
                  { id: 'dark', label: 'Dark Mode', icon: Moon },
                  { id: 'system', label: 'System Auto', icon: Monitor },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = settings.appearance.theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        dispatch(
                          updateSettingsSection({
                            section: 'appearance',
                            values: { theme: opt.id },
                          })
                        );
                        dispatch(
                          addToast({
                            type: 'info',
                            title: `Theme set to ${opt.label}`,
                            duration: 2000,
                          })
                        );
                      }}
                      className={cn(
                        'flex items-center gap-3 rounded-[var(--radius-lg)] border p-4 text-left transition-all cursor-pointer',
                        active
                          ? 'border-primary bg-primary-soft/50 text-primary'
                          : 'border-border bg-bg-surface text-text-primary hover:bg-bg-subtle'
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold">{opt.label}</p>
                        <p className="text-[11px] opacity-75">
                          {active ? 'Active' : 'Click to apply'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="divide-y divide-border border-t border-border">
                <ToggleSwitch
                  label="Collapse sidebar by default"
                  description="Start sessions with the compact icon-only left navigation rail."
                  checked={settings.appearance.sidebarDefaultCollapsed}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'appearance',
                        values: { sidebarDefaultCollapsed: val },
                      })
                    )
                  }
                />
                <ToggleSwitch
                  label="Compact data tables"
                  description="Reduce table cell vertical padding to show more rows per viewport."
                  checked={settings.appearance.compactTables}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'appearance',
                        values: { compactTables: val },
                      })
                    )
                  }
                />
              </div>
            </div>
          ) : null}

          {activeTab === 'notifications' ? (
            <div className="surface-card space-y-4 p-6">
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Notification Preferences
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Choose which operational events trigger alerts in your dashboard.
                </p>
              </div>
              <div className="divide-y divide-border">
                <ToggleSwitch
                  label="New Order Alerts"
                  description="Receive alerts whenever a customer completes checkout."
                  checked={settings.notifications.newOrder}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'notifications',
                        values: { newOrder: val },
                      })
                    )
                  }
                />
                <ToggleSwitch
                  label="Low Stock Threshold Warnings"
                  description="Notify catalog managers when product stock drops to 15 units or below."
                  checked={settings.notifications.lowStock}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'notifications',
                        values: { lowStock: val },
                      })
                    )
                  }
                />
                <ToggleSwitch
                  label="Payment & Payout Events"
                  description="Track Stripe payouts, wire settlements, and failed charge retries."
                  checked={settings.notifications.paymentAlerts}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'notifications',
                        values: { paymentAlerts: val },
                      })
                    )
                  }
                />
                <ToggleSwitch
                  label="Weekly Security Digest"
                  description="Receive automated role audit and session summaries."
                  checked={settings.notifications.securityDigest}
                  onChange={(val) =>
                    dispatch(
                      updateSettingsSection({
                        section: 'notifications',
                        values: { securityDigest: val },
                      })
                    )
                  }
                />
              </div>
            </div>
          ) : null}

          {activeTab === 'security' ? (
            <div className="space-y-6">
              <div className="surface-card space-y-4 p-6">
                <div>
                  <h2 className="text-base font-semibold text-text-primary">
                    Security Controls
                  </h2>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Manage multi-factor authentication and session timeouts.
                  </p>
                </div>
                <div className="divide-y divide-border">
                  <ToggleSwitch
                    label="Enforce Two-Factor Authentication (2FA)"
                    description="Require TOTP authenticator or hardware security key at sign-in."
                    checked={settings.security.twoFactorEnabled}
                    onChange={(val) =>
                      dispatch(
                        updateSettingsSection({
                          section: 'security',
                          values: { twoFactorEnabled: val },
                        })
                      )
                    }
                  />
                  <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-text-primary sm:text-sm">
                        Idle Session Timeout
                      </p>
                      <p className="text-xs text-text-secondary">
                        Automatically lock inactive admin sessions.
                      </p>
                    </div>
                    <Select
                      aria-label="Session timeout"
                      value={String(settings.security.sessionTimeoutMinutes)}
                      onChange={(e) =>
                        dispatch(
                          updateSettingsSection({
                            section: 'security',
                            values: {
                              sessionTimeoutMinutes: Number(e.target.value),
                            },
                          })
                        )
                      }
                      options={[
                        { value: '15', label: '15 minutes' },
                        { value: '30', label: '30 minutes' },
                        { value: '60', label: '60 minutes' },
                        { value: '240', label: '4 hours' },
                      ]}
                      className="w-40"
                    />
                  </div>
                </div>
              </div>

              <form
                onSubmit={handlePwdSubmit(handlePasswordChange)}
                className="surface-card space-y-4 p-6"
                noValidate
              >
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-text-primary">
                    Change Password
                  </h3>
                </div>
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="Enter current password"
                  error={pwdErrors.currentPassword?.message}
                  {...registerPwd('currentPassword')}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="Min 8 chars, 1 uppercase, 1 number"
                    error={pwdErrors.newPassword?.message}
                    {...registerPwd('newPassword')}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="Re-enter new password"
                    error={pwdErrors.confirmPassword?.message}
                    {...registerPwd('confirmPassword')}
                  />
                </div>
                <div className="flex justify-end border-t border-border pt-4">
                  <Button type="submit" variant="primary" size="sm">
                    Update Password
                  </Button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
