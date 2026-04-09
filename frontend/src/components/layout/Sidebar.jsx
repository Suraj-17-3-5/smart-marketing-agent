import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, Sparkles, PieChart, GitCompare, Database, Zap } from 'lucide-react';

export default function Sidebar() {
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'My Campaigns', path: '/campaigns', icon: <Target size={18} /> },
    { name: 'Analytics', path: '/analytics', icon: <PieChart size={18} /> },
    { name: 'A/B Testing', path: '/ab-test', icon: <GitCompare size={18} /> },
    { name: 'Brand Vault', path: '/vault', icon: <Database size={18} /> },
    { name: 'New Campaign', path: '/generate', icon: <Sparkles size={18} /> },
  ];

  return (
    <aside className="w-60 bg-white dark:bg-[#12121A] border-r border-[#E4E6EF] dark:border-[#1E1E2A] transition-colors duration-200 hidden md:flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-md shadow-indigo-500/30">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="text-[18px] font-bold tracking-tight text-gray-900 dark:text-white">AdGenius</span>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-500 dark:text-indigo-400 ml-[42px]">AI Marketing Suite</p>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-[#E4E6EF] dark:bg-[#1E1E2A] mb-3" />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-600 px-3 pt-1 pb-2">Navigation</p>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1E1E2A] hover:text-gray-900 dark:hover:text-gray-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}>
                  {item.icon}
                </span>
                {item.name}
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer stat chip */}
      <div className="p-4">
        <div className="rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-lg shadow-indigo-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={14} fill="white" />
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">Quantum Engine</p>
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            QUBO-powered optimizer is active and ready to enhance your campaigns.
          </p>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold text-emerald-300">Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
