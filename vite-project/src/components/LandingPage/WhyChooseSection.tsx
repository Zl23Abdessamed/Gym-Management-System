import React from 'react';
import { motion } from 'framer-motion';
import { FaBolt } from 'react-icons/fa';

interface WhyChooseSectionProps {
    whyChooseRef: React.RefObject<HTMLDivElement | null>;
}

const WhyChooseSection: React.FC<WhyChooseSectionProps> = ({ whyChooseRef }) => {
    const cards = [
        {
            name: "BUILT FOR SCALE",
            highlighted: false,
            points: [
                "Handle 10 or 10,000 members without slowing down",
                "Multi-location & franchise ready from day one",
                "Zero downtime architecture – 99.99% uptime",
                "Automatic daily backups & disaster recovery",
                "Seamless integration with existing hardware",
                "Future-proof API for custom extensions"
            ]
        },
        {
            name: "REAL RESULTS",
            highlighted: true,
            points: [
                "Average +340% revenue growth in first year",
                "94% member retention – industry leading",
                "10+ hours saved weekly on admin tasks",
                "24/7 AI-powered member support & engagement",
                "Predictive analytics to reduce churn before it happens",
                "Automated upsells that actually convert",
                "Clear dashboards that turn data into decisions"
            ]
        },
        {
            name: "NO LOCK-IN",
            highlighted: false,
            points: [
                "Cancel anytime – no questions asked",
                "Export all your data in one click (members, payments, programs)",
                "No setup fees or hidden charges",
                "Free onboarding, training & migration support",
                "Dedicated success manager for growing gyms",
                "Regular feature updates at no extra cost",
                "Community of top owners sharing what works"
            ]
        }
    ];

    return (
        <section ref={whyChooseRef} className="py-32 bg-zinc-950">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    className="text-center mb-20"
                >
                    <h2 className="text-6xl lg:text-7xl font-black mb-6">
                        WHY OWNERS
                        <br />
                        <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                            CHOOSE US
                        </span>
                    </h2>
                    <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
                        Thousands of gym owners have already made the switch. Here's why they never look back.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-0 border-4 border-white">
                    {cards.map((card, i: number) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ scale: 1.05, zIndex: 10 }}
                            className={`p-8 border-r-4 border-white last:border-r-0 ${card.highlighted ? 'bg-orange-500 text-black' : 'bg-black'
                                } relative`}
                        >
                            {card.highlighted && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-1 font-black text-sm">
                                    TRUSTED BY TOP GYMS
                                </div>
                            )}

                            <div className="mb-10">
                                <h3 className="text-2xl font-black mb-2">{card.name}</h3>
                            </div>
                            <div className="space-y-4">
                                {card.points.map((point: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-3">
                                        <FaBolt className={`mt-1 shrink-0 ${card.highlighted ? 'text-black' : 'text-orange-500'}`} />
                                        <span className="font-bold leading-relaxed">{point}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyChooseSection;