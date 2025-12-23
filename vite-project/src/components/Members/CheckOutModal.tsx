"use client"

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

interface CheckOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  attendanceId: string | null;
  onConfirm: (attendanceId: string, checkOutTime?: string | null) => void;
}

const CheckOutModal: React.FC<CheckOutModalProps> = ({ isOpen, onClose, attendanceId, onConfirm }) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [time, setTime] = useState(() => new Date().toTimeString().slice(0,5));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().slice(0,10));
      setTime(new Date().toTimeString().slice(0,5));
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!attendanceId) {
      setError('Invalid attendance');
      return;
    }
    setIsSubmitting(true);
    try {
      const checkOutTime = `${date}T${time}`;
      onConfirm(attendanceId, checkOutTime);
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      setError('Failed to check out');
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border-4 border-white w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-2xl font-black text-white">CHECK OUT</h2>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl" aria-label="Close">
                  <FaTimes />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-bold mb-2">DATE</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-white font-bold mb-2">TIME</label>
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md" />
                  </div>
                </div>

                {error && <div className="text-red-400 font-bold">{error}</div>}

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors disabled:opacity-50" disabled={isSubmitting}>
                    CHECK OUT
                  </motion.button>

                  <motion.button type="button" onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-3 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors">
                    CANCEL
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CheckOutModal;
