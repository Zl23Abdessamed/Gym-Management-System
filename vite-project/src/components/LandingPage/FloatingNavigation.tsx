import React from 'react';
import { motion } from 'framer-motion';

interface FloatingNavigationProps {
  scrollToSection: (ref: React.RefObject<HTMLDivElement | null>) => void;
  heroRef: React.RefObject<HTMLDivElement | null>;
  featuresRef: React.RefObject<HTMLDivElement | null>;
  testimonialsRef: React.RefObject<HTMLDivElement | null>;
  whyChooseRef: React.RefObject<HTMLDivElement | null>;
  activeSection: string;
}

const FloatingNavigation: React.FC<FloatingNavigationProps> = ({
  scrollToSection,
  heroRef,
  featuresRef,
  testimonialsRef,
  whyChooseRef,
  activeSection,
}) => {
  const navItems = [
    { id: 'home', label: 'Home', ref: heroRef, icon: 'H' },
    { id: 'power', label: 'Power', ref: featuresRef, icon: 'P' },
    { id: 'scale', label: 'Scale', ref: testimonialsRef, icon: 'S' },
    { id: 'connect', label: 'Connect', ref: whyChooseRef, icon: 'C' },
  ];

  return (
    <motion.nav
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed left-8 top-1/2 -translate-y-1/2 z-50 hidden lg:block"
    >
      <div className="bg-zinc-900/40 backdrop-blur-2xl border border-zinc-800 rounded-full p-3 space-y-4">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.2, x: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => scrollToSection(item.ref)}
              title={`Scroll to ${item.label}`}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer group
                ${isActive
                  ? 'bg-orange-500 text-black shadow-lg scale-105'
                  : 'bg-zinc-800/50 hover:bg-orange-500 hover:text-white'}
              `}
            >
              <span className="group-hover:scale-110 transition-transform">{item.icon}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
};

export default FloatingNavigation;
