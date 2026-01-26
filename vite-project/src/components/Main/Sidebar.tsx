import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import {
  FaUsers,
  FaChartLine,
  FaDumbbell,
  FaCog,
  FaCalendarAlt,
  FaClipboardList,
  FaShoppingCart,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaMoneyBillWave,
  FaBoxes,
} from 'react-icons/fa';
import type { UserRole } from '../../types/types';

interface NavItem {
  label: string;
  icon: JSX.Element;
  path: string;
  roles: UserRole[];
}

interface SidebarProps {
  userRole: UserRole;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole, onLogout }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems: NavItem[] = [
    // Owner Routes
    { label: 'Dashboard', icon: <FaChartLine />, path: '/main/owner-stats', roles: ['Owner'] },
    { label: 'Coaches', icon: <FaUsers />, path: '/main/coaches', roles: ['Owner'] },
    { label: 'Members', icon: <FaUsers />, path: '/main/members', roles: ['Owner'] },
    { label: 'Products', icon: <FaShoppingCart />, path: '/main/products', roles: ['Owner'] },
    { label: 'Machines', icon: <FaBoxes />, path: '/main/machines', roles: ['Owner'] },
    { label: 'Attendances', icon: <FaClipboardList />, path: '/main/attendances', roles: ['Owner'] },
    { label: 'Non Check-outs', icon: <FaClipboardList />, path: '/main/attendances/non-checked-out', roles: ['Owner'] },
    { label: 'Payments', icon: <FaMoneyBillWave />, path: '/main/payments', roles: ['Owner'] },
    
    // Coach Routes
    { label: 'Dashboard', icon: <FaChartLine />, path: '/main/coach-stats', roles: ['Coach'] },
    { label: 'Programs', icon: <FaDumbbell />, path: '/main/coach-program', roles: ['Coach'] },
    
    // Member Routes
    { label: 'Dashboard', icon: <FaChartLine />, path: '/main/member-stats', roles: ['Member'] },
    { label: 'My Programs', icon: <FaDumbbell />, path: '/main/member-programs', roles: ['Member'] },
    { label: 'Products', icon: <FaShoppingCart />, path: '/main/member-products', roles: ['Member'] },
    { label: 'Payments', icon: <FaMoneyBillWave />, path: '/main/member-payments', roles: ['Member'] },
    
    // Shared
    { label: 'Calendar', icon: <FaCalendarAlt />, path: '/main/test', roles: ['Owner', 'Coach', 'Member'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(userRole));

  const handleNavigation = (path: string) => {
    navigate({ to: path });
  };

  const isActive = (path: string) => {
    return currentPath === path || currentPath.startsWith(path + '/');
  };

  return (
    <>
      {/* Mobile Toggle */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-6 left-6 z-50 lg:hidden bg-orange-500 text-black p-3 hover:bg-orange-600 transition-colors"
      >
        {isMobileOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
      </motion.button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky left-0 top-0 h-screen w-70 bg-zinc-950 border-r-4 border-orange-500 z-40 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b-2 border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-black tracking-tight">
              <span className="text-white">FIT</span>
              <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                FLOW
              </span>
            </div>
          </div>

          <div className="mt-4 px-3 py-2 bg-zinc-900 border border-zinc-800">
            <div className="text-xs text-zinc-400 uppercase font-bold mb-1">Role</div>
            <div className="text-orange-500 font-black text-lg">{userRole}</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar">
          <div className="space-y-2">
            {filteredItems.map((item, index) => {
              const active = isActive(item.path);

              return (
                <motion.button
                  key={item.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 5 }}
                  onClick={() => handleNavigation(item.path)}
                  className={`w-full flex items-center gap-4 px-4 py-4 transition-all relative overflow-hidden group ${
                    active
                      ? 'bg-orange-500 text-black'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <div className={`absolute inset-0 bg-linear-to-r from-orange-500 to-red-500 opacity-0 group-hover:opacity-10 transition-opacity ${active ? 'opacity-20' : ''}`} />
                  
                  <div className={`text-2xl relative z-10 ${active ? 'text-black' : ''}`}>
                    {item.icon}
                  </div>

                  <span className={`font-bold text-base relative z-10 ${active ? 'text-black' : ''}`}>
                    {item.label}
                  </span>

                  {active && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-0 top-0 bottom-0 w-1 bg-black"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="border-t-2 border-zinc-800 p-4 space-y-2">
          <motion.button
            whileHover={{ x: 5 }}
            onClick={() => handleNavigation('/main/settings')}
            className="w-full flex items-center gap-4 px-4 py-3 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
          >
            <FaCog className="text-xl" />
            <span className="font-bold">Settings</span>
          </motion.button>

          <motion.button
            whileHover={{ x: 5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-4 py-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
          >
            <FaSignOutAlt className="text-xl" />
            <span className="font-bold">Logout</span>
          </motion.button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #18181b;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #f97316;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #ea580c;
        }
      `}</style>
    </>
  );
};

export default Sidebar;