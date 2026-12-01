
import React, { useContext } from 'react';
import { assets } from '../assets/assets';
import { DoctorContext } from '../context/DoctorContext';
import { AdminContext } from '../context/AdminContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { dToken, setDToken } = useContext(DoctorContext);
  const { aToken, setAToken } = useContext(AdminContext);

  const navigate = useNavigate();
  const location = useLocation();

  const { theme, toggleTheme } = useTheme();

  const logout = () => {
    navigate('/');

    if (dToken) {
      setDToken('');
      localStorage.removeItem('dToken');
    }

    if (aToken) {
      setAToken('');
      localStorage.removeItem('aToken');
    }
  };

  const goToUserPanel = () => {
    window.location.href = 'https://appointy-roan.vercel.app/';
  };

  const isOnDashboard =
    location.pathname === '/admin-dashboard' ||
    location.pathname === '/doctor-dashboard';

  return (
    <div className="flex justify-between items-center px-4 sm:px-10 py-3 border-b bg-white dark:bg-gray-800 dark:border-gray-700">

      {/* Left Section */}
      <div className="flex items-center gap-3 text-xs">

        {/* Logo */}
        <img
          onClick={() => navigate('/')}
          className="w-36 sm:w-40 cursor-pointer"
          src={assets.admin_logo}
          alt="Logo"
        />

        {/* Role Label */}
        <p className="border px-2.5 py-0.5 rounded-full border-gray-500 text-gray-600 dark:text-gray-200">
          {aToken ? 'Admin' : 'Doctor'}
        </p>

        {/* User Panel Button */}
        {isOnDashboard && (
          <button
            onClick={goToUserPanel}
            className="ml-2 text-white bg-primary hover:bg-gray-700 px-3 py-1.5 rounded-full text-xs"
          >
            User Panel
          </button>
        )}

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">

        {/* Dark / Light Theme Button */}
        <button
          type="button"
          onClick={toggleTheme}
          title={
            theme === 'dark'
              ? 'Switch to Light Mode'
              : 'Switch to Dark Mode'
          }
          aria-label="Toggle dark and light theme"
          className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-full px-3 py-2 text-sm transition-all"
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="bg-primary text-white text-sm px-6 py-2 rounded-full"
        >
          Logout
        </button>

      </div>

    </div>
  );
};

export default Navbar;
