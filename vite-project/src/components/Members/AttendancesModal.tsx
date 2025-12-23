
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { memberApi } from '../../utils/member';
import { attendanceApi } from '../../utils/attendance';
import type { MemberListResponseDto } from '../../types/member';
import type { SessionAttendanceResponseDto, UpdateSessionAttendanceRequestDto } from '../../types/attendance';

interface AttendancesModalProps {
  isOpen: boolean;
  onClose: () => void;
  gymId: string;
  attendance?: SessionAttendanceResponseDto | null;
  onSuccess?: () => void;
}

const AttendancesModal: React.FC<AttendancesModalProps> = ({ isOpen, onClose, gymId, attendance = null, onSuccess }) => {
  const [members, setMembers] = useState<MemberListResponseDto[]>([]);
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [checkOutTime, setCheckOutTime] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [sessionDeducted, setSessionDeducted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    (async () => {
      try {
        const list = await memberApi.getAll(gymId);
        setMembers(list);
      } catch (err) {
        setError('Failed to load members');
      }
    })();
  }, [isOpen, gymId]);

  useEffect(() => {
    if (isOpen) {
      if (attendance) {
        // populate fields for edit
        setSelectedMember(attendance.memberId);
        setDate(attendance.attendanceDate || new Date().toISOString().slice(0, 10));
        setTime(attendance.checkInTime ? attendance.checkInTime.split('T')[1]?.slice(0, 5) ?? '' : new Date().toTimeString().slice(0, 5));
        setCheckOutTime(attendance.checkOutTime ? attendance.checkOutTime.split('T')[1]?.slice(0, 5) ?? '' : '');
        setNotes(attendance.notes || '');
        setSessionDeducted(Boolean(attendance.sessionDeducted));
      } else {
        setSelectedMember('');
        setDate(new Date().toISOString().slice(0, 10));
        setTime(new Date().toTimeString().slice(0, 5));
        setCheckOutTime('');
        setNotes('');
        setSessionDeducted(false);
      }
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, attendance]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!selectedMember) {
      setError('Please select a member');
      return;
    }
    setIsSubmitting(true);
    try {
      if (attendance) {
        // update
        const payload: UpdateSessionAttendanceRequestDto = {
          attendanceDate: date || null,
          checkInTime: time ? `${date}T${time}` : null,
          checkOutTime: checkOutTime ? `${date}T${checkOutTime}` : null,
          sessionDeducted: sessionDeducted,
          notes: notes || null,
        };
        await attendanceApi.update(attendance.attendanceId,payload);
      } else {
        const checkInTime = `${date}T${time}`;
        await attendanceApi.checkIn(gymId, { memberId: selectedMember, checkInTime });
      }

      setIsSubmitting(false);
      onSuccess?.();
      onClose();
    } catch (err) {
      setError('Failed to save attendance');
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border-4 border-white w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-2xl font-black text-white">CHECK IN <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">MEMBER</span></h2>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl" aria-label="Close">
                  <FaTimes />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-white font-bold mb-2">MEMBER</label>
                  <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md focus:ring-2 focus:ring-orange-500">
                    <option value="">Select a member...</option>
                    {members.map(m => (
                      <option key={m.userId} value={m.userId}>{m.fullName} — {m.email}</option>
                    ))}
                  </select>
                </div>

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

                {attendance && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-bold mb-2">CHECK OUT TIME</label>
                      <input type="time" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md" />
                    </div>
                    <div className="flex items-center">
                      <label className="inline-flex items-center gap-3 text-white">
                        <input type="checkbox" checked={sessionDeducted} onChange={(e) => setSessionDeducted(e.target.checked)} className="rounded" />
                        <span className="font-bold">Session Deducted</span>
                      </label>
                    </div>
                  </div>
                )}

                {attendance && (
                  <div>
                    <label className="block text-white font-bold mb-2">NOTES</label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 rounded-md" />
                  </div>
                )}

                {error && <div className="text-red-400 font-bold">{error}</div>}

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors disabled:opacity-50" disabled={isSubmitting}>
                    CHECK IN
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

export default AttendancesModal;
