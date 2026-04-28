/**
 * Sidebar Component - Premium SaaS Style
 */
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaRegCalendarAlt, 
  FaChartBar, 
  FaMapMarkerAlt, 
  FaRobot, 
  FaUsersCog, 
  FaComments, 
  FaChevronLeft, 
  FaChevronRight,
  FaHome,
  FaUserCircle,
  FaCog,
  FaQuestionCircle,
  FaLayerGroup
} from 'react-icons/fa';
import { COLORS } from '../utils/constants';

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isNGO = userData?.role === 'ngo';

  const menuItems = [
    {
      label: 'Home',
      icon: FaHome,
      path: '/',
      roles: ['ngo', 'volunteer']
    },
    {
      label: 'Dashboard',
      icon: FaLayerGroup,
      path: isNGO ? '/ngo/dashboard' : '/volunteer/dashboard',
      roles: ['ngo', 'volunteer']
    },
    {
      label: 'Campaigns',
      icon: FaRegCalendarAlt,
      path: isNGO ? '/ngo/dashboard' : '/volunteer/dashboard',
      roles: ['ngo', 'volunteer']
    },
    {
      label: 'Impact Map',
      icon: FaMapMarkerAlt,
      path: '/impact-map',
      roles: ['ngo', 'volunteer']
    },
    {
      label: 'AI Assistant',
      icon: FaRobot,
      path: '/ai-assistant',
      roles: ['ngo', 'volunteer']
    }
  ];

  if (isNGO) {
    menuItems.push(
      {
        label: 'Communications',
        icon: FaComments,
        path: '/communications',
        roles: ['ngo']
      },
      {
        label: 'Volunteers',
        icon: FaUsersCog,
        path: '/ngo/dashboard',
        roles: ['ngo']
      }
    );
  }

  const footerItems = [
    {
      label: 'My Profile',
      icon: FaUserCircle,
      path: '/profile'
    },
    {
      label: 'Settings',
      icon: FaCog,
      path: '/settings'
    },
    {
      label: 'Help',
      icon: FaQuestionCircle,
      path: '/help-center'
    }
  ];

  const NavItem = ({ item, isFooter = false }) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;

    return (
      <button
        onClick={() => {
          navigate(item.path);
          if (setMobileOpen) setMobileOpen(false);
        }}
        className={`
          w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 group
          ${isActive 
            ? 'bg-primary text-white shadow-premium dark:shadow-primary/20' 
            : 'text-text-light hover:bg-surface dark:hover:bg-slate-800/80 hover:text-text-dark dark:hover:text-slate-100'}
          ${collapsed ? 'justify-center' : 'justify-start space-x-3'}
          ${isFooter ? 'mb-1' : 'mb-2'}
        `}
      >
        <div className={`${isActive ? 'text-white' : 'text-text-light group-hover:text-primary dark:group-hover:text-primary-light'} transition-colors`}>
          <Icon size={18} />
        </div>
        {!collapsed && (
          <span className={`font-semibold text-sm ${isActive ? 'text-white' : 'dark:text-slate-400 group-hover:dark:text-slate-100'}`}>
            {item.label}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside 
      className={`
        fixed left-0 top-0 h-screen bg-white dark:bg-slate-900 border-r border-border dark:border-slate-800 transition-all duration-300 z-50 flex flex-col
        ${collapsed ? 'w-20' : 'w-64'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Logo Section */}
      <div className={`p-6 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <img src="/logo.png" alt="VolunteerOS Logo" className="w-8 h-8 rounded-lg shadow-sm" />
            <span className="text-xl font-bold text-text-dark dark:text-white tracking-tight">Volunteer<span className="text-primary">OS</span></span>
          </div>
        )}
        {collapsed && (
          <img src="/logo.png" alt="VolunteerOS Logo" className="w-8 h-8 rounded-lg shadow-sm" />
        )}
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-4 py-2 custom-scrollbar">
        {menuItems.map((item, index) => (
          <NavItem key={index} item={item} />
        ))}
      </div>

      {/* Footer Items */}
      <div className="px-4 py-4 border-t border-border dark:border-slate-800">
        {footerItems.map((item, index) => (
          <NavItem key={index} item={item} isFooter />
        ))}
        
        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`
            w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-text-light hover:bg-surface dark:hover:bg-slate-800 hover:text-text-dark dark:hover:text-white mt-2
            ${collapsed ? 'justify-center' : 'justify-start space-x-3'}
          `}
        >
          {collapsed ? <FaChevronRight size={18} /> : <FaChevronLeft size={18} />}
          {!collapsed && <span className="font-semibold text-sm text-text-light dark:text-slate-400">Collapse Sidebar</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
