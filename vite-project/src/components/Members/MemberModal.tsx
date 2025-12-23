import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSave, FaUser } from 'react-icons/fa';
import {
  MembershipTypeToNumber,
  type MemberListResponseDto,
  type CreateMemberRequestDto,
  type UpdateMemberRequestDto,
  type MemberResponseDto,
  type MembershipType,
} from '../../types/member';

interface MemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMemberRequestDto | UpdateMemberRequestDto) => Promise<void>;
  member?: MemberListResponseDto | null;
  gymId: string;
}

const MemberModal: React.FC<MemberModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  member,
  gymId,
}) => {
  const isEditMode = !!member;

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    membershipType: ('Monthly' as MembershipType),
    membershipStartDate: new Date().toISOString().split('T')[0],
    membershipEndDate: new Date().toISOString().split('T')[0],
    sessionsRemaining: '',
    height: '',
    weight: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (member) {
      setFormData({
        fullName: member.fullName || '',
        email: member.email || '',
        password: '',
        phoneNumber: '',
        membershipType: 'Monthly',
        membershipStartDate: new Date().toISOString().split('T')[0],
        membershipEndDate: (member as unknown as MemberResponseDto).membershipEndDate || new Date().toISOString().split('T')[0],
        sessionsRemaining: (member as unknown as MemberResponseDto).sessionsRemaining?.toString() || '',
        height: (member as unknown as MemberResponseDto).height?.toString() || '',
        weight: (member as unknown as MemberResponseDto).weight?.toString() || '',
      });
    } else {
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phoneNumber: '',
        membershipType: 'Monthly',
        membershipStartDate: new Date().toISOString().split('T')[0],
        membershipEndDate: new Date().toISOString().split('T')[0],
        sessionsRemaining: '',
        height: '',
        weight: '',
      });
    }
    setErrors({});
  }, [member, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';

    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';

    if (!isEditMode && !formData.password.trim()) newErrors.password = 'Password is required';
    else if (!isEditMode && formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (formData.membershipStartDate && formData.membershipEndDate) {
      if (formData.membershipStartDate > formData.membershipEndDate) {
        newErrors.membershipEndDate = 'End date must be after start date';
      }
    }

    if (formData.sessionsRemaining && Number(formData.sessionsRemaining) < 0) {
      newErrors.sessionsRemaining = 'Sessions remaining cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      if (isEditMode && member) {
        const updateData: UpdateMemberRequestDto = {
          userId: member.userId,
          fullName: formData.fullName || null,
          email: formData.email || null,
          phoneNumber: formData.phoneNumber || null,
          membershipType: MembershipTypeToNumber[formData.membershipType as MembershipType],
          membershipStartDate: formData.membershipStartDate || null,
          membershipEndDate: formData.membershipEndDate || null,
          sessionsRemaining: formData.sessionsRemaining ? Number(formData.sessionsRemaining) : null,
          height: formData.height ? Number(formData.height) : null,
          weight: formData.weight ? Number(formData.weight) : null,
        };
        await onSubmit(updateData);
      } else {
        const createData: CreateMemberRequestDto = {
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber || null,
          gymId,
          membershipType: MembershipTypeToNumber[formData.membershipType as MembershipType],
          membershipStartDate: formData.membershipStartDate,
          membershipEndDate: formData.membershipEndDate,
          sessionsRemaining: formData.sessionsRemaining ? Number(formData.sessionsRemaining) : undefined,
          height: formData.height ? Number(formData.height) : undefined,
          weight: formData.weight ? Number(formData.weight) : undefined,
        };
        await onSubmit(createData);
      }
      onClose();
    } catch (error) {
      console.error('Error submitting member:', error);
      setErrors({ submit: 'Failed to save member. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const membershipTypes: MembershipType[] = ['Monthly', 'PerSession'];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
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
            <div className="bg-zinc-900 border-4 border-white w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <FaUser className="text-3xl text-orange-500" />
                  <h2 className="text-3xl font-black">
                    {isEditMode ? 'UPDATE' : 'ADD'}{' '}
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">MEMBER</span>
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

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && (
                  <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">
                    {errors.submit}
                  </div>
                )}

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Full Name *</label>
                  <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.fullName ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="Enter full name" />
                  {errors.fullName && <p className="text-red-500 text-sm mt-1 font-bold">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Email *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.email ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="member@gym.com" />
                  {errors.email && <p className="text-red-500 text-sm mt-1 font-bold">{errors.email}</p>}
                </div>

                {!isEditMode && (
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Password *</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.password ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="Minimum 6 characters" />
                    {errors.password && <p className="text-red-500 text-sm mt-1 font-bold">{errors.password}</p>}
                  </div>
                )}

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Phone Number</label>
                  <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="+1 (555) 000-0000" />
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Membership Type *</label>
                  <select name="membershipType" value={formData.membershipType} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
                    {membershipTypes.map(mt => <option key={mt} value={mt}>{mt}</option>)}
                  </select>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Membership Start Date</label>
                    <input type="date" name="membershipStartDate" value={formData.membershipStartDate} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Membership End Date</label>
                    <input type="date" name="membershipEndDate" value={formData.membershipEndDate} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.membershipEndDate ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} />
                    {errors.membershipEndDate && <p className="text-red-500 text-sm mt-1 font-bold">{errors.membershipEndDate}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Sessions Remaining</label>
                    <input type="number" name="sessionsRemaining" min="0" value={formData.sessionsRemaining} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.sessionsRemaining ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="e.g. 10" />
                    {errors.sessionsRemaining && <p className="text-red-500 text-sm mt-1 font-bold">{errors.sessionsRemaining}</p>}
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Height (cm)</label>
                    <input type="number" name="height" min="0" value={formData.height} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="170" />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Weight (kg)</label>
                    <input type="number" name="weight" min="0" value={formData.weight} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="70" />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <FaSave />
                    <span>{isSubmitting ? 'SAVING...' : isEditMode ? 'UPDATE MEMBER' : 'ADD MEMBER'}</span>
                  </motion.button>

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

export default MemberModal;
