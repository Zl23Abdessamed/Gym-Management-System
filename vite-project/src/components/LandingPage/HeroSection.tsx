import React, { useState, type JSX } from 'react';
import { motion } from 'framer-motion';
import { FaUsers, FaCalendarAlt, FaCreditCard, FaChartLine, FaArrowRight } from 'react-icons/fa';

interface Feature {
    icon: JSX.Element;
    title: string;
    subtitle: string;
    stat: string;
    label: string;
}

interface HeroSectionProps {
    scrollToSection: (ref: React.RefObject<HTMLDivElement | null>) => void;
    heroRef: React.RefObject<HTMLDivElement | null>;
    ctaRef: React.RefObject<HTMLDivElement | null>;
}

const HeroSection: React.FC<HeroSectionProps> = ({ scrollToSection, heroRef, ctaRef }) => {
    const [activeFeature, setActiveFeature] = useState<number>(0);
    
    const features: Feature[] = [
        {
            icon: <FaUsers />,
            title: "Member & Coach Management",
            subtitle: "Simplifying member and coach management",
            stat: "94%",
            label: "retention boost",
        },
        {
            icon: <FaCalendarAlt />,
            title: "Calendar System",
            subtitle: "Integrating a calendar system for gym schedules and personal workout tracking",
            stat: "10hrs",
            label: "saved weekly",
        },
        {
            icon: <FaCreditCard />,
            title: "Sales & Machines Management",
            subtitle: "Managing machines and sales products within the gym",
            stat: "$2.3M",
            label: "processed monthly",
        },
        {
            icon: <FaChartLine />,
            title: "Dashboards & Analytics",
            subtitle: "Providing dashboards and analytics for gym owners",
            stat: "99%",
            label: "accuracy rate",
        }
    ];

    return (
        <section ref={heroRef} className="min-h-screen relative flex items-center overflow-hidden">
            <div className="absolute inset-0">
                <div className="absolute inset-0 bg-linear-to-br from-zinc-950 via-black to-zinc-950" />
                <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '0%' }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="absolute inset-0 bg-linear-to-br from-orange-600 to-red-600 origin-top-left"
                    style={{
                        clipPath: 'polygon(0 0, 60% 0, 40% 100%, 0 100%)'
                    }}
                />
                <div className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(234,88,12,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(234,88,12,0.3) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }}
                />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h1 className="text-7xl lg:text-8xl font-black mb-6 leading-none">
                            STOP
                            <br />
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                                MANAGING
                            </span>
                            <br />
                            START WINNING
                        </h1>

                        <p className="text-xl text-zinc-300 mb-8 max-w-lg leading-relaxed">
                            Your competitors are using AI. You're using spreadsheets.
                            <span className="text-white font-bold"> That changes today.</span>
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 mb-12">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => scrollToSection(ctaRef)}
                                className="group bg-white text-black px-8 py-5 rounded-none font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-500 hover:text-white transition-all"
                            >
                                <span>Get Started</span>
                                <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="border-2 border-white px-8 py-5 rounded-none font-black text-lg hover:bg-white hover:text-black transition-all"
                            >
                                WATCH IN ACTION
                            </motion.button>
                        </div>

                        <div className="flex items-center gap-8 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-zinc-300">2,847 users online</span>
                            </div>
                            <div className="text-zinc-300">
                                <span className="text-white font-bold">$2.3M</span> processed today
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="relative"
                    >
                        <div className="grid grid-cols-2 gap-4">
                            {features.map((feature: Feature, i: number) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7 + i * 0.1 }}
                                    whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                                    onHoverStart={() => setActiveFeature(i)}
                                    className={`bg-linear-120 from-gray-400/40 to-gray-900/20 p-6 rounded-none aspect-square flex flex-col justify-between cursor-pointer group relative overflow-hidden`}
                                >
                                    <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity" />
                                    <div className="relative z-10">
                                        <div className="text-4xl mb-2">{feature.icon}</div>
                                        <h3 className="font-black text-lg">{feature.title}</h3>
                                        <p className="text-xs opacity-80">{feature.subtitle}</p>
                                    </div>
                                    <div className="relative z-10">
                                        <div className="text-3xl font-black">{feature.stat}</div>
                                        <div className="text-xs opacity-80">{feature.label}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;