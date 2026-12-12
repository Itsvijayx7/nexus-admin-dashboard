import { createSlice } from '@reduxjs/toolkit';
import { readStorage, writeStorage, STORAGE_KEYS } from '../../utils/storage';
import { INITIAL_ADMIN_ACTIVITY } from '../../data/mockAnalytics';
import { createAvatarDataUri } from '../../assets/visuals';

export const DEFAULT_SETTINGS = {
  general: {
    workspaceName: 'Nexus Enterprise Cloud',
    supportEmail: 'ops@nexusadmin.io',
    timezone: 'America/Los_Angeles',
    currency: 'USD',
  },
  profile: {
    fullName: 'Elena Vance',
    email: 'elena.vance@nexusadmin.io',
    title: 'VP of Platform Operations',
    location: 'San Francisco, CA',
    bio: 'Overseeing revenue operations, enterprise catalog fulfillment, and platform reliability.',
    avatar: createAvatarDataUri('Elena Vance', 'USR-1001'),
  },
  appearance: {
    theme: 'light',
    sidebarDefaultCollapsed: false,
    compactTables: false,
  },
  notifications: {
    newOrder: true,
    lowStock: true,
    paymentAlerts: true,
    securityDigest: true,
    marketingUpdates: false,
  },
  security: {
    twoFactorEnabled: true,
    sessionTimeoutMinutes: 60,
  },
};

function getInitialSettings() {
  const stored = readStorage(STORAGE_KEYS.SETTINGS, null);
  if (!stored) return DEFAULT_SETTINGS;
  return {
    general: { ...DEFAULT_SETTINGS.general, ...(stored.general || {}) },
    profile: { ...DEFAULT_SETTINGS.profile, ...(stored.profile || {}) },
    appearance: { ...DEFAULT_SETTINGS.appearance, ...(stored.appearance || {}) },
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(stored.notifications || {}),
    },
    security: { ...DEFAULT_SETTINGS.security, ...(stored.security || {}) },
  };
}

export function getInitialUiState() {
  const initialSettings = getInitialSettings();
  return {
    sidebarCollapsed: initialSettings.appearance.sidebarDefaultCollapsed,
    mobileDrawerOpen: false,
    dateRange: {
      preset: '30d',
      startDate: null,
      endDate: null,
    },
    settings: initialSettings,
    toasts: [],
    activityFeed: INITIAL_ADMIN_ACTIVITY,
    globalSearchOpen: false,
  };
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: getInitialUiState(),
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action) {
      state.sidebarCollapsed = Boolean(action.payload);
    },
    setMobileDrawerOpen(state, action) {
      state.mobileDrawerOpen = Boolean(action.payload);
    },
    setDateRange(state, action) {
      state.dateRange = {
        ...state.dateRange,
        ...action.payload,
      };
    },
    setTheme(state, action) {
      state.settings.appearance.theme = action.payload;
      writeStorage(STORAGE_KEYS.SETTINGS, state.settings);
    },
    updateSettingsSection(state, action) {
      const { section, values } = action.payload;
      if (state.settings[section]) {
        state.settings[section] = {
          ...state.settings[section],
          ...values,
        };
        if (section === 'profile' && values.fullName) {
          state.settings.profile.avatar = createAvatarDataUri(
            values.fullName,
            'USR-1001'
          );
        }
        if (
          section === 'appearance' &&
          values.sidebarDefaultCollapsed !== undefined
        ) {
          state.sidebarCollapsed = Boolean(values.sidebarDefaultCollapsed);
        }
        writeStorage(STORAGE_KEYS.SETTINGS, state.settings);
      }
    },
    resetSettings(state) {
      state.settings = DEFAULT_SETTINGS;
      state.sidebarCollapsed = DEFAULT_SETTINGS.appearance.sidebarDefaultCollapsed;
      writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    },
    addToast(state, action) {
      const id =
        action.payload.id ||
        `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        type: 'info',
        duration: 3800,
        ...action.payload,
      });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    logAdminActivity(state, action) {
      const entry = {
        id: `ACT-${Date.now().toString().slice(-4)}`,
        actor: state.settings.profile.fullName,
        role: 'Super Admin',
        timestamp: new Date().toISOString(),
        category: 'system',
        ...action.payload,
      };
      state.activityFeed = [entry, ...state.activityFeed].slice(0, 15);
    },
    setGlobalSearchOpen(state, action) {
      state.globalSearchOpen = Boolean(action.payload);
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  setMobileDrawerOpen,
  setDateRange,
  setTheme,
  updateSettingsSection,
  resetSettings,
  addToast,
  dismissToast,
  logAdminActivity,
  setGlobalSearchOpen,
} = uiSlice.actions;

export default uiSlice.reducer;
