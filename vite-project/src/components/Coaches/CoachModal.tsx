import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSave, FaUserTie } from 'react-icons/fa';
import { CoachSpecializationToNumber, type CoachListResponseDto, type CoachSpecialization, type CreateCoachRequestDto, type UpdateCoachRequestDto } from '../../types/coach';

interface CoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCoachRequestDto | UpdateCoachRequestDto) => Promise<void>;
  coach?: CoachListResponseDto | null;
  gymId: string;
  ownerId: string;
}

const CoachModal: React.FC<CoachModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  coach,
  gymId,
  ownerId
}) => {
  const isEditMode = !!coach;

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    salary: '',
    specialization: 'Fitness' as CoachSpecialization,
    hireDate: new Date().toISOString().split('T')[0],
    workStartTime: '',
    workEndTime: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form when editing
  useEffect(() => {
    if (coach) {
      setFormData({
        fullName: coach.fullName || '',
        email: coach.email || '',
        password: '',
        phoneNumber: '',
        salary: coach.salary?.toString() || '',
        specialization: coach.specialization || 'Fitness',
        hireDate: new Date().toISOString().split('T')[0],
        workStartTime: coach.workStartTime || '',
        workEndTime: coach.workEndTime || '',
      });
    } else {
      // Reset form for add mode
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phoneNumber: '',
        salary: '',
        specialization: 'Fitness',
        hireDate: new Date().toISOString().split('T')[0],
        workStartTime: '',
        workEndTime: '',
      });
    }
    setErrors({});
  }, [coach, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!isEditMode && !formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (!isEditMode && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.workStartTime && formData.workEndTime) {
      if (formData.workStartTime >= formData.workEndTime) {
        newErrors.workEndTime = 'End time must be after start time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (isEditMode && coach) {
        const updateData: UpdateCoachRequestDto = {
          userId: coach.userId,
          gymId,
          ownerId,
          fullName: formData.fullName || null,
          email: formData.email || null,
          phoneNumber: formData.phoneNumber || null,
          salary: formData.salary ? parseFloat(formData.salary) : null,
          specialization: CoachSpecializationToNumber[formData.specialization],
          workStartTime: formData.workStartTime || null,
          workEndTime: formData.workEndTime || null,
        };
        await onSubmit(updateData);
      } else {
        const createData: CreateCoachRequestDto = {
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber || null,
          gymId,
          salary: formData.salary ? parseFloat(formData.salary) : null,
          specialization: CoachSpecializationToNumber[formData.specialization],
          hireDate: formData.hireDate,
          workStartTime: formData.workStartTime || null,
          workEndTime: formData.workEndTime || null,
        };
        await onSubmit(createData);
      }
      onClose();
    } catch (error) {
      console.error('Error submitting coach:', error);
      setErrors({ submit: 'Failed to save coach. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const specializations: CoachSpecialization[] = [
    'Fitness',
    'Yoga',
    'Pilates',
    'CrossFit',
    'Bodybuilding',
    'Cardio',
    'Zumba',
    'Martial Arts',
    'Dance',
    'Other'
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-zinc-900 border-4 border-white w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <FaUserTie className="text-3xl text-orange-500" />
                  <h2 className="text-3xl font-black">
                    {isEditMode ? 'UPDATE' : 'ADD'}{' '}
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                      COACH
                    </span>
                  </h2>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="text-zinc-400 hover:text-white text-2xl"
                >
                  <FaTimes />
                </motion.button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && (
                  <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">
                    {errors.submit}
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full bg-zinc-800 border-2 ${
                      errors.fullName ? 'border-red-500' : 'border-zinc-700'
                    } text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
                    placeholder="Enter full name"
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-sm mt-1 font-bold">{errors.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full bg-zinc-800 border-2 ${
                      errors.email ? 'border-red-500' : 'border-zinc-700'
                    } text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
                    placeholder="coach@gym.com"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1 font-bold">{errors.email}</p>
                  )}
                </div>

                {/* Password (only for create) */}
                {!isEditMode && (
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full bg-zinc-800 border-2 ${
                        errors.password ? 'border-red-500' : 'border-zinc-700'
                      } text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
                      placeholder="Minimum 6 characters"
                    />
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1 font-bold">{errors.password}</p>
                    )}
                  </div>
                )}

                {/* Phone Number */}
                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                {/* Specialization */}
                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                    Specialization *
                  </label>
                  <select
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors"
                  >
                    {specializations.map(spec => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Salary */}
                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                    Salary ($)
                  </label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors"
                    placeholder="50000"
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Hire Date (only for create) */}
                {!isEditMode && (
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                      Hire Date *
                    </label>
                    <input
                      type="date"
                      name="hireDate"
                      value={formData.hireDate}
                      onChange={handleChange}
                      className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors"
                    />
                  </div>
                )}

                {/* Work Hours */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                      Work Start Time
                    </label>
                    <input
                      type="time"
                      name="workStartTime"
                      value={formData.workStartTime}
                      onChange={handleChange}
                      className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">
                      Work End Time
                    </label>
                    <input
                      type="time"
                      name="workEndTime"
                      value={formData.workEndTime}
                      onChange={handleChange}
                      className={`w-full bg-zinc-800 border-2 ${
                        errors.workEndTime ? 'border-red-500' : 'border-zinc-700'
                      } text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`}
                    />
                    {errors.workEndTime && (
                      <p className="text-red-500 text-sm mt-1 font-bold">{errors.workEndTime}</p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaSave />
                    <span>{isSubmitting ? 'SAVING...' : isEditMode ? 'UPDATE COACH' : 'ADD COACH'}</span>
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
    </AnimatePresence>
  );
};

export default CoachModal;