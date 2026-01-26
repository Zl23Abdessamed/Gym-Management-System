import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from '@tanstack/react-router';

interface CTASectionProps {
    ctaRef: React.LegacyRef<HTMLDivElement>;
}

const CTASection: React.FC<CTASectionProps> = ({ ctaRef }) => {

    const navigate = useNavigate();

    const onNavigate = () => {
        navigate({ to: '/auth/login' });
    };

    return (
        <section ref={ctaRef} className="relative h-screen flex items-center justify-center overflow-hidden">
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, 0]
                }}
                transition={{ duration: 20, repeat: Infinity }}
                className="absolute inset-0 bg-linear-to-br from-orange-600 via-red-600 to-pink-600"
            />

            <div className="relative z-10 text-center px-6">
                <motion.h2
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    className="text-7xl lg:text-9xl font-black mb-8 leading-none"
                >
                    READY TO
                    <br />
                    DOMINATE?
                </motion.h2>

                <motion.button
                    onClick={onNavigate}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="bg-black text-white px-16 py-8 font-black text-2xl hover:bg-white hover:text-black transition-all"
                >
                    GET STARTED
                </motion.button>

                <p className="mt-6 text-xl opacity-90">No credit card. No BS. Just results.</p>
            </div>
        </section>
    );
};

export default CTASection;