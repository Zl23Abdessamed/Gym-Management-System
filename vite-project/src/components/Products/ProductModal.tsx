import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaSave, FaBox } from 'react-icons/fa';
import type { ProductListResponseDto, CreateProductRequestDto, UpdateProductRequestDto} from '../../types/product';
import { NumberToProductCategory } from '../../types/product';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProductRequestDto | UpdateProductRequestDto) => Promise<void>;
  product?: ProductListResponseDto | null;
  gymId: string;
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSubmit, product, gymId }) => {
  const isEditMode = !!product;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 0,
    price: '',
    quantity: '',
    imageUrl: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: '',
        category: (product.category as unknown as number) || 0,
        price: product.price?.toString() || '',
        quantity: product.quantity?.toString() || '',
        imageUrl: product.imageUrl || '',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        category: 0,
        price: '',
        quantity: '',
        imageUrl: '',
      });
    }
    setErrors({});
  }, [product, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target as any;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Price must be greater than 0';
    if (formData.quantity && Number(formData.quantity) < 0) newErrors.quantity = 'Quantity cannot be negative';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      if (isEditMode && product) {
        const updateData: UpdateProductRequestDto = {
          name: formData.name || null,
          description: formData.description || null,
          category: Number(formData.category),
          price: Number(formData.price),
          quantity: formData.quantity ? Number(formData.quantity) : null,
          imageUrl: formData.imageUrl || null,
        };
        await onSubmit(updateData);
      } else {
        const createData: CreateProductRequestDto = {
          name: formData.name,
          description: formData.description || null,
          category: Number(formData.category),
          price: Number(formData.price),
          quantity: formData.quantity ? Number(formData.quantity) : 0,
          imageUrl: formData.imageUrl || null,
          gymId,
        };
        await onSubmit(createData);
      }
      onClose();
    } catch (error) {
      console.error('Error submitting product:', error);
      setErrors({ submit: 'Failed to save product. Please try again.' });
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
                  <FaBox className="text-3xl text-orange-500" />
                  <h2 className="text-3xl font-black">{isEditMode ? 'UPDATE' : 'ADD'} <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">PRODUCT</span></h2>
                </div>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl"><FaTimes /></motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {errors.submit && <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{errors.submit}</div>}

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full bg-zinc-800 border-2 ${errors.name ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="Product name" />
                  {errors.name && <p className="text-red-500 text-sm mt-1 font-bold">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="Short description" />
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors">
                    {Object.keys(NumberToProductCategory).map(k => (
                      <option key={k} value={k}>{NumberToProductCategory[Number(k)]}</option>
                    ))}
                  </select>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Price *</label>
                    <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" className={`w-full bg-zinc-800 border-2 ${errors.price ? 'border-red-500' : 'border-zinc-700'} text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors`} placeholder="0.00" />
                    {errors.price && <p className="text-red-500 text-sm mt-1 font-bold">{errors.price}</p>}
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Quantity</label>
                    <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="0" className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="0" />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-2 uppercase text-sm tracking-wider">Image URL</label>
                    <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="w-full bg-zinc-800 border-2 border-zinc-700 text-white px-4 py-3 focus:border-orange-500 focus:outline-none transition-colors" placeholder="https://..." />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><FaSave /><span>{isSubmitting ? 'SAVING...' : isEditMode ? 'UPDATE PRODUCT' : 'ADD PRODUCT'}</span></motion.button>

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

export default ProductModal;
