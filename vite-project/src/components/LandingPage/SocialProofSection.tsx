import React from 'react';
import { motion } from 'framer-motion';
import { FaStar } from 'react-icons/fa';

interface Testimonial {
    name: string;
    gym: string;
    metric: string;
}

interface SocialProofSectionProps {
    testimonialsRef: React.RefObject<HTMLDivElement | null>;
}

const SocialProofSection: React.FC<SocialProofSectionProps> = ({ testimonialsRef }) => {
    const testimonials: Testimonial[] = [
        { name: "Marcus Chen", gym: "Iron Paradise LA", metric: "+340%" },
        { name: "Sarah Mitchell", gym: "FlowFit NYC", metric: "+890" },
        { name: "David Park", gym: "Apex Training", metric: "15hrs saved" }
    ];

    return (
        <section ref={testimonialsRef} className="py-32 bg-black relative overflow-hidden">
            <div className="absolute inset-0 opacity-5"
                style={{
                    backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                    backgroundSize: '30px 30px'
                }}
            />
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            className="bg-orange-500 text-black p-12 h-full flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex gap-1 mb-6">
                                    {[...Array(5)].map((_, i: number) => (
                                        <FaStar key={i} className="text-4xl" />
                                    ))}
                                </div>
                                <blockquote className="text-4xl lg:text-5xl font-black leading-tight mb-8">
                                    "We 3X'd our revenue in 8 months. Our only regret? Not switching sooner."
                                </blockquote>
                            </div>
                            <div>
                                <div className="font-black text-xl">Marcus Chen</div>
                                <div className="text-lg opacity-80">Iron Paradise LA • 2,400 members</div>
                            </div>
                        </motion.div>
                    </div>
                    <div className="space-y-4">
                        {testimonials.map((t: Testimonial, i: number) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ x: -10 }}
                                className="bg-zinc-900 border border-zinc-800 p-6 hover:border-orange-500 transition-all cursor-pointer"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="font-bold text-lg">{t.name}</div>
                                        <div className="text-sm text-zinc-300">{t.gym}</div>
                                    </div>
                                    <div className="text-3xl font-black text-orange-500">
                                        {t.metric}
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    {[...Array(5)].map((_, i: number) => (
                                        <FaStar key={i} className="text-orange-500 text-sm" />
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SocialProofSection;