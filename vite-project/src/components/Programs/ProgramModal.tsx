import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSave } from 'react-icons/fa';
import type { CreateProgramRequestDto } from '../../types/program';
import { NumberToProgramType } from '../../types/program';

interface ProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProgramRequestDto) => Promise<void>;
  gymId: string;
  coachId: string;
}

const ProgramModal: React.FC<ProgramModalProps> = ({ isOpen, onClose, onSubmit, gymId, coachId }) => {
  const [formData, setFormData] = useState({ title: '', programType: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) {
      setFormData({ title: '', programType: 0 });
      setErrors({});
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target as any;
    setFormData(prev => ({ ...prev, [name]: name === 'programType' ? Number(value) : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      const createData: CreateProgramRequestDto = {
        programType: Number(formData.programType),
        title: formData.title,
        schema: '',
        gymId,
        coachId,
      };
      await onSubmit(createData);
      onClose();
    } catch (error) {
      console.error('Error creating program:', error);
      setErrors({ submit: 'Failed to create program. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border-4 border-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <h2 className="text-3xl font-black">ADD <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">PROGRAM</span></h2>
                </div>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl"><FaTimes /></motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{errors.submit}</div>}

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.title ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="Program title" />
                  {errors.title && <p className="text-red-500 text-sm mt-1 font-bold">{errors.title}</p>}
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Program Type *</label>
                  <select name="programType" value={formData.programType} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
                    {Object.keys(NumberToProgramType).map(k => (
                      <option key={k} value={k}>{NumberToProgramType[Number(k)]}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><FaSave /><span>{isSubmitting ? 'CREATING...' : 'ADD PROGRAM'}</span></motion.button>

                  <motion.button type="button" onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-4 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors">CANCEL</motion.button>
                </div>

              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProgramModal;
