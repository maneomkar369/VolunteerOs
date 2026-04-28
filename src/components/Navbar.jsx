import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaUser, FaSignOutAlt } from 'react-icons/fa';
import ConnectivityIndicator from './ConnectivityIndicator';

const Navbar = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    // Sign out logic would go here
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <Link to="/" className="text-xl font-bold text-primary">
          VolunteerOS
        </Link>
        <ConnectivityIndicator />
      </div>
      
      <div className="flex items-center space-x-4">
        {currentUser && (
          <>
            <div className="relative">
              <img 
                src={`https://ui-avatars.com/api/?name=${currentUser?.name || currentUser?.email || 'User'}&background=4F46E5&color=fff`} 
                alt="Avatar" 
                className="w-10 h-10 rounded-full border-2 border-primary"
              />
              <div className="ml-2">
                <p className="font-medium">{currentUser.displayName || currentUser.email}</p>
                <p className="text-sm text-gray-500">
                  {currentUser?.role === 'ngo' ? 'NGO' : 'Volunteer'}
                </p>
              </div>
            </div>
            
            <button 
              onClick={handleSignOut}
              className="hover:text-gray-600"
            >
              <FaSignOutAlt className="text-lg" />
            </button>
          </>
        )}
        
        {!currentUser && (
          <Link to="/login" className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
