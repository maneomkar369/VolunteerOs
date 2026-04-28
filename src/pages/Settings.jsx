import { useState, useEffect } from 'react';
import { PageHeader, Card, Button, Modal, Input, Spinner } from '../components';
import { COLORS } from '../utils/constants';
import { FaBell, FaLock, FaEye, FaGlobe, FaPalette, FaHistory, FaKey, FaQuestionCircle, FaUsers, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { updateUserSettings, updateUserPassword, getLoginHistory, resetUserSettings, deleteUserAccount } from '../services/authService';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { userData, refreshUserData } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  
  // Settings States
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      sms: false,
      push: true
    },
    security: {
      twoFactor: false
    },
    privacy: {
      publicProfile: true,
      shareImpact: true
    },
    appearance: {
      theme: 'light',
      language: 'English (US)'
    }
  });

  // Modal States
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [loginHistory, setLoginHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  
  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Delete Account Form State
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Initialize settings from userData
  useEffect(() => {
    if (userData?.settings) {
      setSettings(prev => ({
        ...prev,
        ...userData.settings
      }));
    }
    
    // Check local storage for theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    setSettings(prev => ({
      ...prev,
      appearance: { ...prev.appearance, theme: savedTheme }
    }));
    
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [userData]);

  const handleToggle = (category, setting) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: !prev[category][setting]
      }
    }));
  };

  const handleThemeChange = (theme) => {
    setSettings(prev => ({
      ...prev,
      appearance: { ...prev.appearance, theme }
    }));
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    toast.success(`Theme changed to ${theme}`);
  };

  const handleLanguageChange = (e) => {
    const language = e.target.value;
    setSettings(prev => ({
      ...prev,
      appearance: { ...prev.appearance, language }
    }));
    toast.success(`Language changed to ${language}`);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await updateUserSettings(userData.uid, settings);
      await refreshUserData();
      toast.success('Settings updated successfully!');
    } catch (error) {
      toast.error('Failed to update settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    
    setPasswordLoading(true);
    try {
      await updateUserPassword(passwordForm.current, passwordForm.new);
      toast.success('Password updated successfully!');
      setIsPasswordModalOpen(false);
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (error) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleResetSettings = async () => {
    if (!window.confirm('Are you sure you want to reset all settings to default?')) return;
    
    setSaving(true);
    try {
      const result = await resetUserSettings(userData.uid);
      setSettings(result.settings);
      await refreshUserData();
      toast.success('Settings reset to default!');
    } catch (error) {
      toast.error('Failed to reset settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Please enter your password to confirm');
      return;
    }

    setDeleteLoading(true);
    try {
      await deleteUserAccount(deletePassword);
      toast.success('Account deleted successfully');
      navigate('/login');
    } catch (error) {
      toast.error(error.message || 'Failed to delete account');
    } finally {
      setDeleteLoading(false);
    }
  };

  const fetchLoginHistory = async () => {
    setHistoryLoading(true);
    try {
      const history = await getLoginHistory(userData.uid);
      setLoginHistory(history);
    } catch (error) {
      toast.error('Failed to fetch login history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const openHistoryModal = () => {
    setIsHistoryModalOpen(true);
    fetchLoginHistory();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <PageHeader 
        title="Settings" 
        subtitle="Customize your experience and manage your preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Notifications Section */}
        <Card>
          <div className="flex items-start space-x-4 mb-6">
            <div className="p-3 rounded-2xl text-white bg-blue-500">
              <FaBell size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold dark:text-white" style={{ color: COLORS.textDark }}>Notifications</h3>
              <p className="text-sm dark:text-slate-400" style={{ color: COLORS.textLight }}>Configure how you receive alerts and updates.</p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { id: 'email', label: 'Email Notifications', category: 'notifications' },
              { id: 'sms', label: 'SMS Alerts', category: 'notifications' },
              { id: 'push', label: 'Push Notifications', category: 'notifications' }
            ].map((option) => (
              <div 
                key={option.id}
                className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm"
              >
                <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>{option.label}</span>
                <button 
                  onClick={() => handleToggle(option.category, option.id)}
                  aria-pressed={settings[option.category][option.id]}
                  aria-label={`Toggle ${option.label}`}
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all ${
                    settings[option.category][option.id] 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {settings[option.category][option.id] ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Security Section */}
        <Card>
          <div className="flex items-start space-x-4 mb-6">
            <div className="p-3 rounded-2xl text-white bg-red-500">
              <FaLock size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold dark:text-white" style={{ color: COLORS.textDark }}>Security</h3>
              <p className="text-sm dark:text-slate-400" style={{ color: COLORS.textLight }}>Manage your password and account safety.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm">
              <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Two-Factor Authentication</span>
              <button 
                onClick={() => handleToggle('security', 'twoFactor')}
                aria-pressed={settings.security.twoFactor}
                aria-label="Toggle Two-Factor Authentication"
                className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all ${
                  settings.security.twoFactor 
                  ? 'bg-green-100 text-green-700 border border-green-200' 
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {settings.security.twoFactor ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm">
              <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Login History</span>
              <button 
                onClick={openHistoryModal}
                aria-label="View Login History"
                className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100 transition-colors"
              >
                View History
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm">
              <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Change Password</span>
              <button 
                onClick={() => setIsPasswordModalOpen(true)}
                aria-label="Update Password"
                className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors"
              >
                Update
              </button>
            </div>
          </div>
        </Card>

        {/* Privacy Section */}
        <Card>
          <div className="flex items-start space-x-4 mb-6">
            <div className="p-3 rounded-2xl text-white bg-purple-500">
              <FaEye size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold dark:text-white" style={{ color: COLORS.textDark }}>Privacy</h3>
              <p className="text-sm dark:text-slate-400" style={{ color: COLORS.textLight }}>Control your visibility and data sharing.</p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { id: 'publicProfile', label: 'Public Profile', category: 'privacy' },
              { id: 'shareImpact', label: 'Share Impact Data', category: 'privacy' }
            ].map((option) => (
              <div 
                key={option.id}
                className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm"
              >
                <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>{option.label}</span>
                <button 
                  onClick={() => handleToggle(option.category, option.id)}
                  aria-pressed={settings[option.category][option.id]}
                  aria-label={`Toggle ${option.label}`}
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all ${
                    settings[option.category][option.id] 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {settings[option.category][option.id] ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* System Appearance & Support */}
        <div className="space-y-8">
          <Card title="System Appearance">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FaPalette style={{ color: COLORS.accent }} />
                  <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Theme Mode</span>
                </div>
                <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  <button 
                    onClick={() => handleThemeChange('light')}
                    aria-pressed={settings.appearance.theme === 'light'}
                    aria-label="Switch to Light Mode"
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                      settings.appearance.theme === 'light' 
                      ? 'bg-white shadow-sm text-blue-600' 
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Light
                  </button>
                  <button 
                    onClick={() => handleThemeChange('dark')}
                    aria-pressed={settings.appearance.theme === 'dark'}
                    aria-label="Switch to Dark Mode"
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                      settings.appearance.theme === 'dark' 
                      ? 'bg-slate-700 shadow-sm text-blue-400' 
                      : 'text-slate-500 hover:text-slate-400'
                    }`}
                  >
                    Dark
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FaGlobe style={{ color: COLORS.info }} />
                  <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Language</span>
                </div>
                <select 
                  value={settings.appearance.language}
                  onChange={handleLanguageChange}
                  aria-label="Select Language"
                  className="bg-transparent text-sm font-bold outline-none dark:text-slate-200" 
                  style={{ color: COLORS.textDark }}
                >
                  <option value="English (US)">English (US)</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                </select>
              </div>
            </div>
          </Card>

          <Card title="Support & Community">
            <div className="space-y-4">
              <a 
                href="mailto:support@volunteeros.com" 
                aria-label="Contact Support via Email"
                className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className="flex items-center space-x-3">
                  <FaQuestionCircle className="text-blue-500" />
                  <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Contact Support</span>
                </div>
                <span className="text-xs font-bold text-blue-600 uppercase">Email Us</span>
              </a>
              
              <a 
                href="https://community.volunteeros.com" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="Join Community Forum"
                className="flex items-center justify-between p-4 rounded-xl border dark:border-slate-700 transition-all hover:shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className="flex items-center space-x-3">
                  <FaUsers className="text-green-500" />
                  <span className="font-medium dark:text-slate-200" style={{ color: COLORS.textDark }}>Community Forum</span>
                </div>
                <span className="text-xs font-bold text-green-600 uppercase">Join Now</span>
              </a>
            </div>
          </Card>
        </div>
      </div>

      {/* Danger Zone */}
      <Card>
        <div className="flex items-start space-x-4 mb-6">
          <div className="p-3 rounded-2xl text-white bg-orange-500">
            <FaExclamationCircle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold dark:text-white" style={{ color: COLORS.textDark }}>Danger Zone</h3>
            <p className="text-sm dark:text-slate-400" style={{ color: COLORS.textLight }}>Irreversible actions for your account.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={handleResetSettings}
            aria-label="Reset all settings to default"
            className="flex items-center justify-center space-x-2 p-4 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all"
          >
            <FaKey size={14} />
            <span className="font-bold text-sm uppercase tracking-wider">Reset All Settings</span>
          </button>
          
          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            aria-label="Delete your account permanently"
            className="flex items-center justify-center space-x-2 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-all"
          >
            <FaExclamationCircle size={14} />
            <span className="font-bold text-sm uppercase tracking-wider">Delete Account</span>
          </button>
        </div>
      </Card>
      
      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button 
          variant="primary" 
          onClick={handleSaveAll}
          disabled={saving}
          aria-label="Save all changes"
          className="px-8"
        >
          {saving ? (
            <div className="flex items-center space-x-2">
              <Spinner size="sm" />
              <span>Saving Changes...</span>
            </div>
          ) : 'Save All Changes'}
        </Button>
      </div>

      {/* Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Change Password"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsPasswordModalOpen(false)}>Cancel</Button>
            <Button 
              variant="primary" 
              onClick={handlePasswordUpdate}
              disabled={passwordLoading || !passwordForm.current || !passwordForm.new}
              aria-label="Confirm Password Update"
            >
              {passwordLoading ? <Spinner size="sm" /> : 'Update Password'}
            </Button>
          </>
        }
      >
        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwordForm.current}
            onChange={(e) => setPasswordForm({...passwordForm, current: e.target.value})}
            placeholder="Enter current password"
            required
            aria-label="Current Password"
          />
          <Input
            label="New Password"
            type="password"
            value={passwordForm.new}
            onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})}
            placeholder="Enter new password"
            required
            aria-label="New Password"
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={passwordForm.confirm}
            onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})}
            placeholder="Confirm new password"
            required
            aria-label="Confirm New Password"
          />
        </form>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title="Login History"
        footer={<Button variant="primary" onClick={() => setIsHistoryModalOpen(false)} aria-label="Close History Modal">Close</Button>}
      >
        {historyLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : loginHistory.length > 0 ? (
          <div className="space-y-4">
            {loginHistory.map((item, index) => (
              <div key={item.id || index} className="p-4 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-start space-x-3">
                <div className="mt-1">
                  <FaCheckCircle className="text-green-500" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-sm dark:text-white">Successful Login</span>
                    <span className="text-xs text-slate-500">{item.timestamp?.toDate ? item.timestamp.toDate().toLocaleString() : new Date().toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {item.platform} • {item.userAgent?.split(') ')[0].split(' (')[1] || 'Unknown Device'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">
            <FaHistory size={48} className="mx-auto mb-4 opacity-20" />
            <p>No login history found.</p>
          </div>
        )}
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Account"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button 
              variant="primary" 
              onClick={handleDeleteAccount}
              disabled={deleteLoading || !deletePassword}
              style={{ backgroundColor: COLORS.error }}
              aria-label="Confirm Account Deletion"
            >
              {deleteLoading ? <Spinner size="sm" /> : 'Permanently Delete'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
            <p className="font-bold mb-1">Warning: Irreversible Action</p>
            <p>Deleting your account will permanently remove all your data, including your profile, campaign history, and achievements. This action cannot be undone.</p>
          </div>
          <form onSubmit={handleDeleteAccount} className="space-y-4">
            <Input
              label="Enter Password to Confirm"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Your current password"
              required
              aria-label="Enter Password to Confirm Deletion"
            />
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
