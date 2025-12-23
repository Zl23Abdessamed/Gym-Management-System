"use client"

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import type { IExerciseData } from 'react-body-highlighter';

interface ExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: IExerciseData) => void;
}

const MUSCLES = [
  'trapezius','upper-back','lower-back','chest','biceps','triceps','forearm','back-deltoids','front-deltoids','abs','obliques','adductor','hamstring','quadriceps','abductors','calves','gluteal','head','neck'
];

// Move TextInput component OUTSIDE to prevent remounting
const ModalTextInput: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}> = ({ label, value, onChange, placeholder, error }) => (
  <div>
    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">{label}</label>
    <input 
      type="text" 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-zinc-800 border-2 ${error ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} 
      placeholder={placeholder}
      autoComplete="off"
    />
    {error && <p className="text-red-500 text-sm mt-1 font-bold">{error}</p>}
  </div>
);

const ModalNumberInput: React.FC<{
  label: string;
  value: number;
  onChange: (value: number) => void;
  error?: string;
}> = ({ label, value, onChange, error }) => (
  <div>
    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">{label}</label>
    <input 
      type="number" 
      min={1} 
      value={value} 
      onChange={(e) => onChange(Number(e.target.value))}
      className={`w-full bg-zinc-800 border-2 ${error ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
      autoComplete="off"
    />
    {error && <p className="text-red-500 text-sm mt-1 font-bold">{error}</p>}
  </div>
);

const ModalMultiSelect: React.FC<{
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: string[];
  error?: string;
}> = ({ label, value, onChange, options, error }) => (
  <div>
    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">{label}</label>
    <select 
      multiple 
      value={value} 
      onChange={(e) => {
        const selected = Array.from(e.target.options)
          .filter(o => o.selected)
          .map(o => o.value);
        onChange(selected);
      }}
      className={`w-full bg-zinc-800 border-2 ${error ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
    >
      {options.map(m => (
        <option key={m} value={m} className="bg-zinc-900 text-white">{m.replace(/-/g, ' ')}</option>
      ))}
    </select>
    {error && <p className="text-red-500 text-sm mt-1 font-bold">{error}</p>}
  </div>
);

const ExerciseModal: React.FC<ExerciseModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<number>(1);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setName('');
      setFrequency(1);
      setSelectedMuscles([]);
      setErrors({});
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const validate = () => {
    const e: Record<string,string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!selectedMuscles.length) e.muscles = 'Select at least one muscle';
    if (!frequency || frequency < 1) e.frequency = 'Frequency must be at least 1';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const data: IExerciseData = {
        name: name.trim(),
        muscles: selectedMuscles,
        frequency: Number(frequency || 1),
      } as any;
      await Promise.resolve(onSubmit(data));
      onClose();
    } catch (err) {
      setErrors({ submit: 'Failed to add exercise' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Use createPortal to render outside BlockNote's render tree
  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose} 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" 
          />

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }} 
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-zinc-900 border-4 border-white w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black text-white">ADD <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">EXERCISE</span></h2>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }} 
                  whileTap={{ scale: 0.95 }} 
                  onClick={onClose} 
                  className="text-zinc-400 hover:text-white text-2xl"
                  type="button"
                >
                  <FaTimes />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{errors.submit}</div>}

                <ModalTextInput
                  label="Name *"
                  value={name}
                  onChange={(value) => {
                    setName(value);
                    if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                  }}
                  placeholder="Exercise name"
                  error={errors.name}
                />

                <ModalNumberInput
                  label="Frequency *"
                  value={frequency}
                  onChange={(value) => {
                    setFrequency(value);
                    if (errors.frequency) setErrors(prev => ({ ...prev, frequency: '' }));
                  }}
                  error={errors.frequency}
                />

                <ModalMultiSelect
                  label="Targeted Muscles *"
                  value={selectedMuscles}
                  onChange={(values) => {
                    setSelectedMuscles(values);
                    if (values.length && errors.muscles) setErrors(prev => ({ ...prev, muscles: '' }));
                  }}
                  options={MUSCLES}
                  error={errors.muscles}
                />

                <div className="flex gap-4 pt-4">
                  <motion.button 
                    type="submit" 
                    disabled={isSubmitting} 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.98 }} 
                    className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ADD EXERCISE
                  </motion.button>

                  <motion.button 
                    type="button" 
                    onClick={onClose} 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.98 }} 
                    className="px-6 py-4 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors"
                  >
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

export default ExerciseModal;