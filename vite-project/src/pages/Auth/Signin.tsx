import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEnvelope, FaLock, FaArrowRight, FaCheckCircle } from 'react-icons/fa';
import type { LoginRequestDto } from '../../types/auth';
import { authApi } from '../../utils/auth';
import { useNavigate } from '@tanstack/react-router';



const Signin: React.FC = () => {
    const [formData, setFormData] = useState<LoginRequestDto>({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState<Partial<Record<keyof LoginRequestDto, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();

    const validate = (): boolean => {
        const newErrors: Partial<Record<keyof LoginRequestDto, string>> = {};

        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Valid email is required';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        setIsSubmitting(true);
        try {
            const res = await authApi.login(formData);
            console.log('Login successful:', res);
            setShowSuccess(true);
            setTimeout(() => {
                navigate({ to: '/main' });
            }, 3000);
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    const handleChange = (field: keyof LoginRequestDto, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <>
            {/* Success Modal */}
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
                            <h2 className="text-4xl font-black mb-4">WELCOME BACK!</h2>
                            <p className="text-zinc-400 text-lg">You've successfully signed in.</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <h2 className="text-3xl font-black mb-6">SIGN IN</h2>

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

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-5 h-5 bg-black border-2 border-zinc-700 checked:bg-orange-500 checked:border-orange-500 cursor-pointer"
                            />
                            <span className="text-sm font-bold text-zinc-300 group-hover:text-white transition-colors">
                                REMEMBER ME
                            </span>
                        </label>
                        <a
                            href="#"
                            className="text-sm font-bold text-orange-500 hover:text-orange-400 transition-colors"
                        >
                            FORGOT PASSWORD?
                        </a>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        className={`w-full px-8 py-5 font-black text-lg flex items-center justify-center gap-3 transition-all ${isSubmitting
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
                                <span>SIGNING IN...</span>
                            </>
                        ) : (
                            <>
                                <span>SIGN IN</span>
                                <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </>
                        )}
                    </motion.button>

                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t-2 border-zinc-800"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-zinc-900 px-4 text-sm font-bold text-zinc-500">
                                OR
                            </span>
                        </div>
                    </div>
                </form>

                {/* Sign Up Link */}
                <div className="mt-8 text-center">
                    <p className="text-zinc-400">
                        Don't have an account?{' '}
                        <a href="/auth/register" className="text-orange-500 font-bold hover:text-orange-400 transition-colors">
                            SIGN UP
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Signin;