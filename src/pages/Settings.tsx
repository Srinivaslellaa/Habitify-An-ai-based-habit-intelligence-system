/**
 * Settings Page
 * User settings and preferences page
 */

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Bell, Palette, Shield, Database, HelpCircle, Save, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { useUserStore, useHabitStore, useCategoryStore, useUIStore } from '../store';
import { db, exportDatabase, importDatabase } from '../lib/db';
import { BACKDROP_OPTIONS, type BackdropMode } from '../lib/backdrops';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Card from '../components/common/Card';
import ThemeToggle from '../components/layout/ThemeToggle';
import { requestNotificationPermission } from '../lib/utils/notifications';

const getNotificationPermission = (): NotificationPermission | 'unsupported' =>
  typeof window !== 'undefined' && 'Notification' in window
    ? Notification.permission
    : 'unsupported';

const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

const SettingsPage = () => {
  const { user, updateUser, updateUserPreferences, logout } = useUserStore();
  const { backdrop, setBackdrop, backdropMode, setBackdropMode, customBackdropUrl, setCustomBackdropUrl, customVideoUrl, setCustomVideoUrl } = useUIStore();
  const { loadHabits, loadHabitLogs } = useHabitStore();
  const { loadCategories } = useCategoryStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = SETTINGS_TABS.some(tab => tab.id === requestedTab) ? requestedTab! : 'profile';
  const [profileName, setProfileName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [dataMessage, setDataMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notificationPermission, setNotificationPermission] = useState(getNotificationPermission);
  const [notificationMessage, setNotificationMessage] = useState('');

  useEffect(() => {
    setProfileName(user?.name || '');
  }, [user?.name]);
  const handleNotificationToggle = async () => {
    const enable = !(user?.preferences.notificationsEnabled ?? true);
    setNotificationMessage('');
    if (enable && notificationPermission !== 'granted') {
      const granted = await requestNotificationPermission();
      setNotificationPermission(getNotificationPermission());
      if (!granted) {
        setNotificationMessage(notificationPermission === 'unsupported'
          ? 'This browser does not support desktop notifications.'
          : 'Allow notifications in your browser settings to receive reminders.');
      }
    }

    try {
      await updateUserPreferences({ notificationsEnabled: enable });
    } catch {
      setNotificationMessage('Could not update the notification preference. Please try again.');
    }
  };

  const handleRequestNotificationPermission = async () => {
    setNotificationMessage('');
    const granted = await requestNotificationPermission();
    setNotificationPermission(getNotificationPermission());
    setNotificationMessage(granted
      ? 'Browser notifications are allowed.'
      : notificationPermission === 'unsupported'
        ? 'This browser does not support desktop notifications.'
        : 'Allow notifications in your browser settings to receive reminders.');
  };

  const handleSave = async () => {
    const trimmedName = profileName.trim();
    if (!trimmedName) {
      setSaveMessage('Name cannot be empty');
      return;
    }
    setIsSaving(true);
    setSaveMessage('');
    try {
      await updateUser({ name: trimmedName });
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveMessage('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = async () => {
    setDataMessage('');
    try {
      const json = await exportDatabase();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `habitify-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDataMessage('Backup exported successfully.');
    } catch {
      setDataMessage('Failed to export data.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDataMessage('');
    try {
      const text = await file.text();
      await importDatabase(text);
      await loadCategories();
      await Promise.all([loadHabits(), loadHabitLogs()]);
      setDataMessage('Backup imported successfully.');
    } catch {
      setDataMessage('Invalid backup file or import failed.');
    }
  };

  const handleDeleteAllData = async () => {
    setDataMessage('');
    try {
      await db.transaction('rw', db.habits, db.habitLogs, db.aiInsights, async () => {
        await db.habits.clear();
        await db.habitLogs.clear();
        await db.aiInsights.clear();
      });
      await Promise.all([loadHabits(), loadHabitLogs()]);
      setConfirmDelete(false);
      setDataMessage('All local habit data has been deleted.');
    } catch {
      setDataMessage('Failed to delete local data.');
    }
  };

  return (
    <div className="min-h-screen w-full transition-all">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Manage your account and preferences
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <Card variant="default" padding="sm">
              <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:space-y-1 lg:pb-0">
                {SETTINGS_TABS.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSearchParams({ tab: tab.id })}
                      className={clsx(
                        'flex shrink-0 items-center space-x-2.5 rounded-lg px-3.5 py-2.5 transition-all lg:w-full lg:space-x-3 lg:px-4 lg:py-3',
                        activeTab === tab.id
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      )}
                    >
                      <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
                      <span className="text-sm font-medium lg:text-base">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </Card>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3"
          >
            {activeTab === 'profile' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Profile Settings
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    fullWidth
                  />
                  <Input
                    label="Email"
                    value={user?.email || ''}
                    readOnly
                    disabled
                    type="email"
                    fullWidth
                  />
                  <Button
                    variant="primary"
                    onClick={handleSave}
                    isLoading={isSaving}
                    className="flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </Button>
                  {saveMessage && (
                    <p className={clsx(
                      'text-sm',
                      saveMessage.includes('success') ? 'text-green-600' : 'text-red-600'
                    )}>
                      {saveMessage}
                    </p>
                  )}
                  <div className="border-t border-slate-200 pt-5 dark:border-slate-700">
                    <Button
                      variant="danger"
                      onClick={() => void logout().catch(() => setSaveMessage('Unable to sign out. Please try again.'))}
                      className="flex items-center space-x-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'appearance' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Appearance & Environment
                </h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Theme
                    </label>
                    <ThemeToggle />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                      Atmospheric Backdrop
                    </label>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {BACKDROP_OPTIONS.map(option => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setBackdrop(option.id)}
                          className={clsx(
                            'group overflow-hidden rounded-xl border p-2 text-left transition-all',
                            backdrop === option.id
                              ? 'border-cyan-500 ring-2 ring-cyan-500/30'
                              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                          )}
                        >
                          <div className={clsx('mb-2 h-12 w-full rounded-lg', option.previewClass)} />
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{option.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{option.subtitle}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Background Motion Mode
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {([
                        { id: 'animated', label: 'Animated Orbs (60fps)' },
                        { id: 'slideshow', label: 'Ken Burns Zoom' },
                        { id: 'video', label: 'Loop Video' },
                        { id: 'static', label: 'Static' },
                      ] as Array<{ id: BackdropMode; label: string }>).map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setBackdropMode(m.id)}
                          className={clsx(
                            'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                            backdropMode === m.id
                              ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
                          )}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Custom Background Image URL"
                      placeholder="https://images.unsplash.com/..."
                      value={customBackdropUrl}
                      onChange={(e) => setCustomBackdropUrl(e.target.value)}
                      fullWidth
                    />
                    <Input
                      label="Custom Loop Video URL (.mp4 / .webm)"
                      placeholder="https://.../ambient.mp4"
                      value={customVideoUrl}
                      onChange={(e) => setCustomVideoUrl(e.target.value)}
                      fullWidth
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Week Starts On
                    </label>
                    <Select
                      value={user?.preferences.weekStart || 'monday'}
                      onChange={(e) => updateUserPreferences({ weekStart: e.target.value as any })}
                      options={[
                        { value: 'sunday', label: 'Sunday' },
                        { value: 'monday', label: 'Monday' }
                      ]}
                      fullWidth
                    />
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Notification Preferences
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        Habit reminders
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Browser permission: {notificationPermission === 'granted'
                          ? 'Allowed'
                          : notificationPermission === 'denied'
                            ? 'Blocked'
                            : notificationPermission === 'unsupported'
                              ? 'Not supported'
                              : 'Not enabled'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={user?.preferences.notificationsEnabled ?? true}
                      aria-label="Enable habit reminders"
                      onClick={() => void handleNotificationToggle()}
                      className={clsx(
                        'w-12 h-6 rounded-full transition-colors relative',
                        user?.preferences.notificationsEnabled ?? true
                          ? 'bg-teal-700'
                          : 'bg-slate-300 dark:bg-slate-600'
                      )}
                    >
                      <div
                        className={clsx(
                          'w-4 h-4 bg-white rounded-full absolute top-1 transition-transform',
                          user?.preferences.notificationsEnabled ?? true ? 'left-7' : 'left-1'
                        )}
                      />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Reminders use your saved India Standard Time and run while Habitify is open.
                  </p>
                  {notificationPermission !== 'granted' && (
                    <Button variant="secondary" size="sm" onClick={() => void handleRequestNotificationPermission()}>
                      Allow browser notifications
                    </Button>
                  )}
                  {notificationMessage && (
                    <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{notificationMessage}</p>
                  )}
                </div>
              </Card>
            )}

            {activeTab === 'data' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Data Management
                </h2>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      All your data is stored locally on your device. You can export it for backup or import from a previous backup.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={(e) => void handleImportFile(e)}
                      className="hidden"
                    />
                    <div className="flex space-x-2">
                      <Button variant="secondary" size="sm" onClick={() => void handleExportData()}>
                        Export Data
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                        Import Data
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                      Warning: This action cannot be undone.
                    </p>
                    {confirmDelete ? (
                      <div className="flex items-center space-x-2">
                        <Button variant="danger" size="sm" onClick={() => void handleDeleteAllData()}>
                          Confirm Delete
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(false)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                        Delete All Data
                      </Button>
                    )}
                  </div>
                  {dataMessage && (
                    <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
                      {dataMessage}
                    </p>
                  )}
                </div>
              </Card>
            )}

            {activeTab === 'help' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Help & Support
                </h2>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-2">
                      Frequently Asked Questions
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                      <li>• How do I create a new habit?</li>
                      <li>• Can I sync my data across devices?</li>
                      <li>• How does the AI feature work?</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-2">
                      Contact Support
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Need help? Contact us at support@habitify.com
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'privacy' && (
              <Card variant="default" padding="md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Privacy Settings
                </h2>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Your data is stored locally on your device and is never shared with third parties.
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
