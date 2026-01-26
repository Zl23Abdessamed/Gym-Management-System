import React, { useRef, useState, useEffect } from 'react';
import CTASection from '../components/LandingPage/CTASetion';
import FeaturesSection from '../components/LandingPage/FeaturesSection';
import FloatingNavigation from '../components/LandingPage/FloatingNavigation';
import FooterSection from '../components/LandingPage/FooterSetion';
import HeroSection from '../components/LandingPage/HeroSection';
import SocialProofSection from '../components/LandingPage/SocialProofSection';
import WhyChooseSection from '../components/LandingPage/WhyChooseSection';

const LandingPage: React.FC = () => {
    const heroRef = useRef<HTMLDivElement>(null);
    const featuresRef = useRef<HTMLDivElement>(null);
    const testimonialsRef = useRef<HTMLDivElement>(null);
    const whyChooseRef = useRef<HTMLDivElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);

    const [activeSection, setActiveSection] = useState<string>('home');


    const scrollToSection = (sectionRef: React.RefObject<HTMLDivElement | null>) => {
        if (sectionRef.current) {
            sectionRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    useEffect(() => {
        const sections = [
            { id: 'home', ref: heroRef },
            { id: 'power', ref: featuresRef },
            { id: 'scale', ref: testimonialsRef },
            { id: 'connect', ref: whyChooseRef },
        ];

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        if (id) setActiveSection(id);
                    }
                });
            },
            {
                threshold: 0.4, // adjust how much visible before it becomes active
            }
        );

        sections.forEach(({ id, ref }) => {
            if (ref.current) {
                // ensure the DOM nodes have ids for the observer callback
                ref.current.id = id;
                observer.observe(ref.current);
            }
        });

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div className="bg-black text-white min-h-screen overflow-x-hidden">
            <FloatingNavigation
                scrollToSection={scrollToSection}
                heroRef={heroRef}
                featuresRef={featuresRef}
                testimonialsRef={testimonialsRef}
                whyChooseRef={whyChooseRef}
                activeSection={activeSection}
            />
            <HeroSection
                scrollToSection={scrollToSection}
                heroRef={heroRef}
                ctaRef={ctaRef}
            />
            <FeaturesSection featuresRef={featuresRef} />
            <SocialProofSection testimonialsRef={testimonialsRef} />
            <WhyChooseSection whyChooseRef={whyChooseRef} />
            <CTASection ctaRef={ctaRef} />
            <FooterSection />
        </div>
    );
};

export default LandingPage;
