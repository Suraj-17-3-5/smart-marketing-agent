import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Settings, ChevronDown, CheckCircle, Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar({ onLogout }) {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { isDarkMode, toggleTheme } = useTheme();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
    <header className="bg-white dark:bg-[#12121A] border-b border-[#E4E6EF] dark:border-[#1E1E2A] h-14 flex items-center justify-between px-5 z-20 relative transition-colors duration-200">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 hidden sm:block tracking-wide uppercase">Control Panel</h2>
      </div>

      <div className="relative flex items-center gap-2" ref={dropdownRef}>
        {/* Dark Mode Toggle */}
        <button 
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors bg-gray-100 dark:bg-[#1E1E2A] rounded-lg"
        >
          {isDarkMode
            ? <Sun size={16} className="text-amber-400" />
            : <Moon size={16} />
          }
        </button>

        {/* Notification Bell */}
        <button className="w-8 h-8 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-gray-100 dark:bg-[#1E1E2A] rounded-lg relative">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
        </button>

        {/* User Dropdown */}
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={`flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-[#1E1E2A] hover:bg-gray-100 dark:hover:bg-[#252530] px-2.5 py-1.5 rounded-lg border transition-all focus:outline-none ${
            dropdownOpen ? 'border-indigo-300 dark:border-indigo-600' : 'border-[#E4E6EF] dark:border-[#1E1E2A]'
          }`}
        >
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white">
            <User size={12} />
          </div>
          <span className="hidden sm:block max-w-[90px] truncate">{user.name || 'User'}</span>
          <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-[#12121A] rounded-xl shadow-xl border border-[#E4E6EF] dark:border-[#1E1E2A] py-1 z-50 animate-fade-in-up">
            <div className="px-4 py-3 border-b border-[#E4E6EF] dark:border-[#1E1E2A]">
              <p className="text-sm text-gray-900 dark:text-gray-100 font-bold truncate">{user.name || 'User'}</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{user.email || 'user@adgenius.ai'}</p>
            </div>

            <button
              onClick={() => { setDropdownOpen(false); setSettingsOpen(true); }}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-[#1E1E2A] flex items-center gap-3 transition-colors font-medium"
            >
              <Settings size={16} className="text-gray-400" /> Account Settings
            </button>

            <div className="border-t border-[#E4E6EF] dark:border-[#1E1E2A] my-1" />

            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-3 transition-colors font-medium"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>

    {/* Settings Modal */}
    {settingsOpen && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 dark:bg-black/70 backdrop-blur-sm">
        <div className="bg-white dark:bg-[#12121A] rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up overflow-hidden border border-[#E4E6EF] dark:border-[#1E1E2A]">
          <div className="px-6 py-5 border-b border-[#E4E6EF] dark:border-[#1E1E2A] flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Settings size={18} className="text-indigo-500"/> Profile & Settings
            </h3>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <input type="text" disabled defaultValue={user.name} className="w-full px-3 py-2 border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-lg bg-gray-50 dark:bg-[#0A0A0E] text-gray-500 text-sm cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Email</label>
              <input type="email" disabled defaultValue={user.email || 'user@adgenius.ai'} className="w-full px-3 py-2 border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-lg bg-gray-50 dark:bg-[#0A0A0E] text-gray-500 text-sm cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Role</label>
              <input type="text" disabled defaultValue={user.role || 'Admin'} className="w-full px-3 py-2 border border-indigo-200 dark:border-indigo-500/30 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 uppercase text-xs font-bold cursor-not-allowed" />
            </div>
            <div className="pt-4 border-t border-[#E4E6EF] dark:border-[#1E1E2A] flex justify-end">
              <button onClick={() => setSettingsOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1E1E2A] border border-[#E4E6EF] dark:border-[#252530] rounded-lg hover:bg-gray-50 dark:hover:bg-[#252530] transition">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
