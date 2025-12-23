import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSave, FaTools } from 'react-icons/fa';
import type { MachineListResponseDto, CreateMachineRequestDto, UpdateMachineRequestDto, MachineResponseDto } from '../../types/machine';
import { NumberToMachineCategory, NumberToMachineStatus } from '../../types/machine';

interface MachineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMachineRequestDto | UpdateMachineRequestDto) => Promise<void>;
  machine?: MachineListResponseDto | null;
  gymId: string;
}

const MachineModal: React.FC<MachineModalProps> = ({ isOpen, onClose, onSubmit, machine, gymId }) => {
  const isEditMode = !!machine;

  const [formData, setFormData] = useState({
    name: '',
    category: 0,
    imageUrl: '',
    minWeight: '',
    maxWeight: '',
    quantity: '',
    machineStatus: 0,
    lastMaintenanceDate: new Date().toISOString().split('T')[0],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (machine) {
      setFormData({
        name: machine.name || '',
        category: (machine.category as unknown as number) || 0,
        imageUrl: (machine as unknown as MachineResponseDto).imageUrl || '',
        minWeight: (machine as unknown as MachineResponseDto).minWeight?.toString() || '',
        maxWeight: (machine as unknown as MachineResponseDto).maxWeight?.toString() || '',
        quantity: machine.quantity?.toString() || '',
        machineStatus: (machine.machineStatus as unknown as number) || 0,
        lastMaintenanceDate: machine.lastMaintenanceDate || new Date().toISOString().split('T')[0],
      });
    } else {
      setFormData({
        name: '',
        category: 0,
        imageUrl: '',
        minWeight: '',
        maxWeight: '',
        quantity: '',
        machineStatus: 0,
        lastMaintenanceDate: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
  }, [machine, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target as any;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (formData.minWeight && Number(formData.minWeight) < 0) newErrors.minWeight = 'Min weight cannot be negative';
    if (formData.maxWeight && Number(formData.maxWeight) < 0) newErrors.maxWeight = 'Max weight cannot be negative';
    if (formData.quantity && Number(formData.quantity) < 0) newErrors.quantity = 'Quantity cannot be negative';
    if (formData.minWeight && formData.maxWeight && Number(formData.minWeight) > Number(formData.maxWeight)) newErrors.maxWeight = 'Max weight must be greater than or equal to min weight';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      if (isEditMode && machine) {
        const updateData: UpdateMachineRequestDto = {
          name: formData.name || null,
          category: Number(formData.category),
          imageUrl: formData.imageUrl || null,
          minWeight: formData.minWeight ? Number(formData.minWeight) : null,
          maxWeight: formData.maxWeight ? Number(formData.maxWeight) : null,
          quantity: formData.quantity ? Number(formData.quantity) : null,
          machineStatus: Number(formData.machineStatus),
          lastMaintenanceDate: formData.lastMaintenanceDate || null,
        };
        await onSubmit(updateData);
      } else {
        const createData: CreateMachineRequestDto = {
          name: formData.name,
          category: Number(formData.category),
          imageUrl: formData.imageUrl || null,
          minWeight: formData.minWeight ? Number(formData.minWeight) : null,
          maxWeight: formData.maxWeight ? Number(formData.maxWeight) : null,
          quantity: formData.quantity ? Number(formData.quantity) : null,
          machineStatus: Number(formData.machineStatus),
          lastMaintenanceDate: formData.lastMaintenanceDate || null,
          gymId,
        };
        await onSubmit(createData);
      }
      onClose();
    } catch (error) {
      console.error('Error submitting machine:', error);
      setErrors({ submit: 'Failed to save machine. Please try again.' });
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
            <div className="bg-zinc-900 border-4 border-white w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <FaTools className="text-3xl text-orange-500" />
                  <h2 className="text-3xl font-black">{isEditMode ? 'UPDATE' : 'ADD'} <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">MACHINE</span></h2>
                </div>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl"><FaTimes /></motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{errors.submit}</div>}

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.name ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="Machine name" />
                  {errors.name && <p className="text-red-500 text-sm mt-1 font-bold">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
                    {Object.keys(NumberToMachineCategory).map(k => (
                      <option key={k} value={k}>{NumberToMachineCategory[Number(k)]}</option>
                    ))}
                  </select>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Min Weight (kg)</label>
                    <input type="number" name="minWeight" min="0" value={formData.minWeight} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.minWeight ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="0" />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Max Weight (kg)</label>
                    <input type="number" name="maxWeight" min="0" value={formData.maxWeight} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.maxWeight ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="0" />
                    {errors.maxWeight && <p className="text-red-500 text-sm mt-1 font-bold">{errors.maxWeight}</p>}
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Quantity</label>
                    <input type="number" name="quantity" min="0" value={formData.quantity} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.quantity ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="1" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Machine Status *</label>
                  <select name="machineStatus" value={formData.machineStatus} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
                    {Object.keys(NumberToMachineStatus).map(k => (
                      <option key={k} value={k}>{NumberToMachineStatus[Number(k)]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Last Maintenance Date</label>
                  <input type="date" name="lastMaintenanceDate" value={formData.lastMaintenanceDate} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" />
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Image URL</label>
                  <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="https://..." />
                </div>

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><FaSave /><span>{isSubmitting ? 'SAVING...' : isEditMode ? 'UPDATE MACHINE' : 'ADD MACHINE'}</span></motion.button>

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

export default MachineModal;
