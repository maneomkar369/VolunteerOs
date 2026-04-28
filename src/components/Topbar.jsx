/**
 * Topbar Component - Premium SaaS Style
 */
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FaSearch, 
  FaBell, 
  FaUserCircle, 
  FaSignOutAlt, 
  FaCog, 
  FaQuestionCircle,
  FaBars,
  FaCheckCircle
} from 'react-icons/fa';
import { signOutUser } from '../services/authService';
import { COLORS } from '../utils/constants';

const Topbar = ({ onMenuClick }) => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOutUser();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header 
      className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl border-b border-border dark:border-slate-800/80 h-16 flex items-center justify-between px-4 md:px-8 w-full"
    >
      <div className="flex items-center flex-1">
        {/* Mobile Menu Toggle */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 mr-3 rounded-xl text-text-light hover:bg-surface dark:hover:bg-slate-800/80 hover:text-text-dark dark:hover:text-slate-100 transition-all"
        >
          <FaBars size={20} />
        </button>

        {/* Search Bar */}
        <div className="flex-1 max-w-md hidden sm:block">
          <div className="relative group">
            <FaSearch 
              className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isSearchFocused ? 'text-primary' : 'text-text-light dark:text-slate-500'}`} 
              size={14}
            />
            <input 
              type="text" 
              placeholder="Search campaigns, volunteers..." 
              className={`
                w-full py-2.5 pl-11 pr-4 text-sm rounded-xl outline-none transition-all duration-200
                ${isSearchFocused 
                  ? 'bg-white dark:bg-slate-800 ring-2 ring-primary/20 border-primary dark:border-primary-light shadow-soft dark:shadow-primary/5' 
                  : 'bg-surface dark:bg-slate-800/40 border-transparent border hover:bg-white dark:hover:bg-slate-800/60 hover:border-border dark:hover:border-slate-700'}
                dark:text-white dark:placeholder-slate-500
              `}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-3">
        {/* Help Center */}
        <button 
          onClick={() => navigate('/help-center')}
          className="p-2.5 rounded-xl text-text-light hover:bg-surface dark:hover:bg-slate-800 hover:text-text-dark dark:hover:text-white transition-all duration-200"
          title="Help Center"
        >
          <FaQuestionCircle size={18} />
        </button>

        {/* Notifications */}
        <button 
          className="relative p-2.5 rounded-xl text-text-light hover:bg-surface dark:hover:bg-slate-800 hover:text-text-dark dark:hover:text-white transition-all duration-200"
          title="Notifications"
        >
          <FaBell size={18} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 border-2 border-white dark:border-slate-900 rounded-full bg-error animate-pulse"></span>
        </button>

        <div className="h-8 w-px bg-border dark:bg-slate-800 mx-2"></div>

        {/* Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className={`
              flex items-center space-x-3 p-1 rounded-xl transition-all duration-200
              ${showProfileMenu ? 'bg-surface dark:bg-slate-800' : 'hover:bg-surface dark:hover:bg-slate-800'}
            `}
          >
            <div className="relative">
              <img 
                src={`https://ui-avatars.com/api/?name=${userData?.name}&background=1A3A8F&color=fff&bold=true`} 
                alt="Profile" 
                className="w-8 h-8 rounded-lg shadow-sm"
              />
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-success rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center">
                <FaCheckCircle className="text-white w-2 h-2" />
              </div>
            </div>
            <div className="hidden md:block text-left pr-2">
              <div className="flex items-center space-x-1">
                <p className="text-sm font-bold leading-none text-text-dark dark:text-white">{userData?.name || 'VolunteerOS'}</p>
                <span className="text-[10px] font-bold text-success flex items-center">
                  <FaCheckCircle className="mr-0.5" /> Synced
                </span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-wider mt-1 text-text-light dark:text-slate-500">{userData?.role || 'Volunteer'}</p>
            </div>
          </button>

          {showProfileMenu && (
            <div 
              className="absolute right-0 mt-3 w-64 bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-premium py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="px-5 py-4 border-b border-border dark:border-slate-800 bg-surface/50 dark:bg-slate-800/50">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-bold text-text-dark dark:text-white">{userData?.name || 'VolunteerOS'}</p>
                  <span className="text-[10px] font-bold text-success flex items-center bg-success/10 px-1.5 py-0.5 rounded-full">
                    <FaCheckCircle className="mr-1" /> Synced
                  </span>
                </div>
                <p className="text-xs text-text-light dark:text-slate-500 truncate">{userData?.email || 'email@ngo.com'}</p>
              </div>
              
              <div className="p-2">
                <button 
                  onClick={() => {
                    navigate('/profile');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-text-light hover:bg-surface dark:hover:bg-slate-800 hover:text-text-dark dark:hover:text-white transition-all duration-200"
                >
                  <FaUserCircle className="mr-3 text-text-light" /> My Profile
                </button>
                <button 
                  onClick={() => {
                    navigate('/settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-text-light hover:bg-surface dark:hover:bg-slate-800 hover:text-text-dark dark:hover:text-white transition-all duration-200"
                >
                  <FaCog className="mr-3 text-text-light" /> Account Settings
                </button>
                <div className="h-px bg-border dark:bg-slate-800 my-2 mx-2"></div>
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center px-3 py-2.5 text-sm font-bold text-error rounded-xl hover:bg-error/5 transition-all duration-200"
                >
                  <FaSignOutAlt className="mr-3" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
