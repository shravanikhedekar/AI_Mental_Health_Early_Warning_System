import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Brain, SmilePlus, BookOpen, Heart,
  User, ShieldCheck, LogOut, Menu, X, Bot,
  Calendar, Stethoscope
} from 'lucide-react';

const navItems = [
  { to: '/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/assessment',       icon: Brain,            label: 'Assessment' },
  { to: '/mood',             icon: SmilePlus,        label: 'Mood Tracker' },
  { to: '/journal',          icon: BookOpen,         label: 'Journal' },
  { to: '/recommendations',  icon: Heart,            label: 'Self Care' },
  { to: '/doctors',          icon: Stethoscope,      label: 'Doctors' },
  { to: '/timetable',        icon: Calendar,         label: 'Timetable' },
  { to: '/chatbot',          icon: Bot,              label: 'MindBot' },
  { to: '/profile',          icon: User,             label: 'Profile' },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/50 flex items-center justify-center">
            <Brain size={18} className="text-teal-400" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-gray-100">MindGuard AI</p>
            <p className="text-xs text-gray-500">Early Warning System</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                isActive
                  ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/70 border border-transparent'
              }`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
            {label === 'MindBot' && (
              <span className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            )}
          </NavLink>
        ))}

        {user?.is_admin && (
          <NavLink
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium border ${
                isActive
                  ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/70 border-transparent'
              }`
            }
          >
            <ShieldCheck size={16} />
            <span>Admin Panel</span>
          </NavLink>
        )}
      </nav>

      {/* User info */}
      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 mb-2">
          <div className="w-8 h-8 rounded-full bg-teal-500/30 flex items-center justify-center text-teal-400 font-semibold text-sm flex-shrink-0">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">{user?.full_name || user?.username}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-xl transition-colors"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex lg:w-60 lg:flex-col fixed inset-y-0 left-0 z-50"
        style={{
          background: 'linear-gradient(180deg, #0d0d2b 0%, #07071a 100%)',
          borderRight: '1px solid rgba(55,65,81,0.4)',
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-60 z-50 lg:hidden"
              style={{
                background: 'linear-gradient(180deg, #0d0d2b 0%, #07071a 100%)',
                borderRight: '1px solid rgba(55,65,81,0.4)',
              }}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <Brain size={16} className="text-teal-400" />
                  <span className="font-display font-bold text-sm text-gray-100">MindGuard AI</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hover:text-gray-300">
                  <X size={18} />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Top bar */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between px-5 py-3.5"
          style={{
            background: 'rgba(5,5,26,0.92)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(55,65,81,0.3)',
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Menu size={19} />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-200 leading-tight">
                {user?.full_name || user?.username}
              </p>
              <p className="text-xs text-gray-500">{user?.is_admin ? 'Administrator' : 'Member'}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-teal-500/30 border border-teal-500/50 flex items-center justify-center text-teal-400 font-semibold text-sm">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
