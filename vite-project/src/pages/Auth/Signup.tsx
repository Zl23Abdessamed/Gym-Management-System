import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaDumbbell, FaMapMarkerAlt, FaArrowRight, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import type { RegisterRequestDto } from '../../types/auth';
import type { UserRole } from '../../types/types';
import { authApi } from '../../utils/auth';
import { useNavigate } from '@tanstack/react-router';


const Signup: React.FC = () => {
    const [step, setStep] = useState<number>(1);
    const [formData, setFormData] = useState<RegisterRequestDto>({
        fullName: '',
        email: '',
        password: '',
        phoneNumber: '',
        gymName: '',
        gymAddress: '',
        gymEmail: '',
        gymPhoneNumber: ''
    });
    const [errors, setErrors] = useState<Partial<Record<keyof RegisterRequestDto, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const navigate = useNavigate();

    const validateStep1 = (): boolean => {
        const newErrors: Partial<Record<keyof RegisterRequestDto, string>> = {};

        if (!formData.fullName || formData.fullName.length > 100) {
            newErrors.fullName = 'Full name is required (max 100 characters)';
        }
        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Valid email is required';
        }
        if (!formData.password || formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        if (formData.phoneNumber && !/^\+?[\d\s-()]+$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Invalid phone number format';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = (): boolean => {

        const newErrors: Partial<Record<keyof RegisterRequestDto, string>> = {};

        if (!formData.gymName) {
            newErrors.gymName = 'Gym name is required for gym owners';
        }
        if (formData.gymEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.gymEmail)) {
            newErrors.gymEmail = 'Invalid gym email format';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (step === 1 && validateStep1()) {
            setStep(2);
        }
    };

    const handleBack = () => {
        setStep(1);
        setErrors({});
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateStep2()) return;

        setIsSubmitting(true);

        try {
            const res = await authApi.register(formData);
            console.log("Registration successful:", res);
            setShowSuccess(true);
            setTimeout(() => {
                navigate({ to: '/auth/login' });
            }, 3000);
        } catch (error: any) {
            console.error('Registration failed:', error);

            const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
            setErrors({
                email: errorMessage
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: keyof RegisterRequestDto, value: string | UserRole) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <>
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
                    >
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            className="bg-zinc-900 border-4 border-orange-500 p-12 max-w-md text-center"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                <FaCheckCircle className="text-8xl text-orange-500 mx-auto mb-6" />
                            </motion.div>
                            <h2 className="text-4xl font-black mb-4">WELCOME TO FITFLOW!</h2>
                            <p className="text-zinc-400 text-lg">Your account has been created successfully.</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div>
                {/* Progress Indicator */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-orange-500' : 'text-zinc-600'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${step >= 1 ? 'border-orange-500 bg-orange-500 text-black' : 'border-zinc-600'}`}>
                                1
                            </div>
                            <span className="font-bold hidden sm:inline">Personal Info</span>
                        </div>
                        <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-orange-500' : 'bg-zinc-700'}`} />
                        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-orange-500' : 'text-zinc-600'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${step >= 2 ? 'border-orange-500 bg-orange-500 text-black' : 'border-zinc-600'}`}>
                                2
                            </div>
                            <span className="font-bold hidden sm:inline">Role & Details</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                className="space-y-6"
                            >
                                <h2 className="text-3xl font-black mb-6">CREATE ACCOUNT</h2>

                                {/* Full Name */}
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-zinc-300">
                                        FULL NAME *
                                    </label>
                                    <div className="relative">
                                        <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                        <input
                                            type="text"
                                            value={formData.fullName}
                                            onChange={(e) => handleChange('fullName', e.target.value)}
                                            className={`w-full bg-black border-2 ${errors.fullName ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                            placeholder="John Doe"
                                            maxLength={100}
                                        />
                                    </div>
                                    {errors.fullName && (
                                        <p className="text-red-500 text-sm mt-1 font-bold">{errors.fullName}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-zinc-300">
                                        EMAIL *
                                    </label>
                                    <div className="relative">
                                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => handleChange('email', e.target.value)}
                                            className={`w-full bg-black border-2 ${errors.email ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                            placeholder="john@example.com"
                                            maxLength={100}
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-red-500 text-sm mt-1 font-bold">{errors.email}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-zinc-300">
                                        PASSWORD *
                                    </label>
                                    <div className="relative">
                                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                        <input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => handleChange('password', e.target.value)}
                                            className={`w-full bg-black border-2 ${errors.password ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    {errors.password && (
                                        <p className="text-red-500 text-sm mt-1 font-bold">{errors.password}</p>
                                    )}
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-zinc-300">
                                        PHONE NUMBER
                                    </label>
                                    <div className="relative">
                                        <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                        <input
                                            type='tel'
                                            value={formData.phoneNumber || ""}
                                            onChange={(e) => handleChange('phoneNumber', e.target.value)}
                                            className={`w-full bg-black border-2 ${errors.phoneNumber ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                            placeholder="+1 (555) 123-4567"
                                            maxLength={20}
                                        />
                                    </div>
                                    {errors.phoneNumber && (
                                        <p className="text-red-500 text-sm mt-1 font-bold">{errors.phoneNumber}</p>
                                    )}
                                </div>

                                <motion.button
                                    type="button"
                                    onClick={handleNext}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full bg-orange-500 text-black px-8 py-5 font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-all group"
                                >
                                    <span>CONTINUE</span>
                                    <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                                </motion.button>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                className="space-y-6"
                            >
                                <h2 className="text-3xl font-black mb-6">CHOOSE YOUR ROLE</h2>

                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-6 pt-4 border-t-2 border-zinc-800"
                                >
                                    <h3 className="text-xl font-black text-orange-500">GYM INFORMATION</h3>

                                    {/* Gym Name */}
                                    <div>
                                        <label className="block text-sm font-bold mb-2 text-zinc-300">
                                            GYM NAME *
                                        </label>
                                        <div className="relative">
                                            <FaDumbbell className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                            <input
                                                type="text"
                                                value={formData.gymName || ''}
                                                onChange={(e) => handleChange('gymName', e.target.value)}
                                                className={`w-full bg-black border-2 ${errors.gymName ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                                placeholder="Iron Paradise Gym"
                                            />
                                        </div>
                                        {errors.gymName && (
                                            <p className="text-red-500 text-sm mt-1 font-bold">{errors.gymName}</p>
                                        )}
                                    </div>

                                    {/* Gym Address */}
                                    <div>
                                        <label className="block text-sm font-bold mb-2 text-zinc-300">
                                            GYM ADDRESS
                                        </label>
                                        <div className="relative">
                                            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                            <input
                                                type="text"
                                                value={formData.gymAddress || ''}
                                                onChange={(e) => handleChange('gymAddress', e.target.value)}
                                                className="w-full bg-black border-2 border-zinc-700 px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold"
                                                placeholder="123 Fitness St, LA, CA"
                                            />
                                        </div>
                                    </div>

                                    {/* Gym Email */}
                                    <div>
                                        <label className="block text-sm font-bold mb-2 text-zinc-300">
                                            GYM EMAIL
                                        </label>
                                        <div className="relative">
                                            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                            <input
                                                type="email"
                                                value={formData.gymEmail || ''}
                                                onChange={(e) => handleChange('gymEmail', e.target.value)}
                                                className={`w-full bg-black border-2 ${errors.gymEmail ? 'border-red-500' : 'border-zinc-700'} px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold`}
                                                placeholder="info@ironparadise.com"
                                            />
                                        </div>
                                        {errors.gymEmail && (
                                            <p className="text-red-500 text-sm mt-1 font-bold">{errors.gymEmail}</p>
                                        )}
                                    </div>

                                    {/* Gym Phone */}
                                    <div>
                                        <label className="block text-sm font-bold mb-2 text-zinc-300">
                                            GYM PHONE
                                        </label>
                                        <div className="relative">
                                            <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                            <input
                                                type="tel"
                                                value={formData.gymPhoneNumber || ''}
                                                onChange={(e) => handleChange('gymPhoneNumber', e.target.value)}
                                                className="w-full bg-black border-2 border-zinc-700 px-12 py-4 focus:border-orange-500 outline-none transition-colors font-bold"
                                                placeholder="+1 (555) 987-6543"
                                            />
                                        </div>
                                    </div>
                                </motion.div>


                                {/* Action Buttons */}
                                <div className="flex gap-4 pt-4">
                                    <motion.button
                                        type="button"
                                        onClick={handleBack}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="flex-1 border-2 border-white px-8 py-5 font-black text-lg flex items-center justify-center gap-3 hover:bg-white hover:text-black transition-all group"
                                    >
                                        <FaArrowLeft className="group-hover:-translate-x-2 transition-transform" />
                                        <span>BACK</span>
                                    </motion.button>

                                    <motion.button
                                        onClick={handleSubmit}
                                        type="submit"
                                        disabled={isSubmitting}
                                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                                        className={`flex-1 px-8 py-5 font-black text-lg flex items-center justify-center gap-3 transition-all ${isSubmitting
                                            ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                                            : 'bg-orange-500 text-black hover:bg-orange-600'
                                            }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                                    className="w-5 h-5 border-2 border-zinc-400 border-t-transparent rounded-full"
                                                />
                                                <span>CREATING...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>CREATE ACCOUNT</span>
                                                <FaArrowRight />
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>

                {/* Sign In Link */}
                <div className="mt-8 text-center">
                    <p className="text-zinc-400">
                        Already have an account?{' '}
                        <a href="/auth/login" className="text-orange-500 font-bold hover:text-orange-400 transition-colors">
                            SIGN IN
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Signup;