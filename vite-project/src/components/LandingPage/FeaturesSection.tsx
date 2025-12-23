import React from 'react';
import { motion } from 'framer-motion';
import { FaUsers, FaChartLine, FaDumbbell, FaFire, FaCreditCard, FaCalendarAlt, FaArrowRight } from 'react-icons/fa';

interface FeaturesSectionProps {
    featuresRef: React.RefObject<HTMLDivElement | null>;
}

const FeaturesSection: React.FC<FeaturesSectionProps> = ({ featuresRef }) => {
    const features = [
        { title: "Member & Coach Management", desc: "Simplifying member and coach management", icon: <FaUsers />, color: "from-orange-500 to-rose-500" },
        { title: "Dashboards & Analytics", desc: "Providing dashboards and analytics for gym owners", icon: <FaChartLine />, color: "from-yellow-500 to-orange-500" },
        { title: "Training & Nutrition Programs", desc: "Offering training and nutrition programs created by coaches", icon: <FaDumbbell />, color: "from-rose-500 to-red-500" },
        { title: "Member Engagement", desc: "Allowing members to track their goals, PRs, and workout sessions", icon: <FaFire />, color: "from-orange-500 to-yellow-500" },
        { title: "Sales & Machines", desc: "Managing machines and sales products within the gym", icon: <FaCreditCard />, color: "from-yellow-500 to-rose-500" },
        { title: "Calendar Integration", desc: "Integrating a calendar system for gym schedules and personal workout tracking", icon: <FaCalendarAlt />, color: "from-rose-500 to-orange-500" },
    ];

    return (
        <section ref={featuresRef} className="py-32 bg-zinc-950">
            <div className="max-w-7xl mx-auto px-6">
                <motion.h2
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="text-6xl font-black mb-4 text-center"
                >
                    ONE PLATFORM.
                    <br />
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                        INFINITE POWER.
                    </span>
                </motion.h2>
                <p className="text-center text-zinc-300 mb-20 text-lg">Scroll to explore →</p>
                <div className="overflow-x-auto custom-scrollbar pb-8">
                    <div className="flex gap-8 w-max flex-nowrap">
                        {features.map((item, i: number) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ y: -10 }}
                                className="w-80 h-96 bg-zinc-900 border border-zinc-800 p-8 flex flex-col justify-between hover:border-zinc-600 transition-all cursor-pointer group relative overflow-hidden"
                            >
                                <div className={`absolute inset-0 bg-linear-to-br ${item.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                                <div className="relative z-10">
                                    <div className={`text-5xl mb-6 bg-linear-to-br ${item.color} bg-clip-text text-transparent`}>
                                        {item.icon}
                                    </div>
                                    <h3 className="text-3xl font-black mb-3">{item.title}</h3>
                                    <p className="text-zinc-400 text-lg">{item.desc}</p>
                                </div>
                                <motion.div
                                    className="relative z-10 flex items-center gap-2 text-zinc-400 group-hover:text-white transition-colors"
                                >
                                    <span className="font-bold">Explore</span>
                                    <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;