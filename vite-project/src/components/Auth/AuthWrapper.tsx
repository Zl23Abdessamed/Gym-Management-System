import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';

interface AuthWrapperProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
    highlights?: Array<{ icon: React.ReactNode; text: string }>;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ 
    children, 
    title, 
    subtitle,
    highlights = [
        { icon: <FaCheckCircle />, text: "No credit card required" },
        { icon: <FaCheckCircle />, text: "Free 30-day trial" },
        { icon: <FaCheckCircle />, text: "Cancel anytime" }
    ]
}) => {
    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0">
                <div className="absolute inset-0 bg-linear-to-br from-zinc-950 via-black to-zinc-950" />
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0]
                    }}
                    transition={{ duration: 30, repeat: Infinity }}
                    className="absolute -top-1/2 -right-1/2 w-full h-full bg-linear-to-br from-orange-600/20 to-red-600/20 blur-3xl"
                />
                <div className="absolute inset-0 opacity-5"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(234,88,12,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(234,88,12,0.3) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }}
                />
            </div>

            {/* Main Content */}
            <div className="relative z-10 w-full max-w-6xl mx-auto px-6 py-12">
                <div className="grid lg:grid-cols-2 gap-28 items-center">
                    {/* Left Side - Branding */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hidden lg:block"
                    >
                        <div className="mb-8">
                            <div className="text-5xl font-black tracking-tight mb-4">
                                <span className="text-white">FIT</span>
                                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                                    FLOW
                                </span>
                            </div>
                            <div className="text-xs text-zinc-400 uppercase font-bold px-3 py-1 border border-zinc-800 rounded inline-block">
                                Built different
                            </div>
                        </div>

                        <h1 className="text-6xl font-black mb-6 leading-tight">
                            {title}
                        </h1>

                        <p className="text-xl text-zinc-300 mb-8 leading-relaxed">
                            {subtitle}
                        </p>

                        <div className="space-y-4">
                            {highlights.map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.2 + i * 0.1 }}
                                    className="flex items-center gap-3 text-zinc-300"
                                >
                                    <span className="text-orange-500 text-xl">{item.icon}</span>
                                    <span className="font-bold">{item.text}</span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Side - Form Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-zinc-900 border-4 border-white p-8 lg:p-12"
                    >
                        {children}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default AuthWrapper;