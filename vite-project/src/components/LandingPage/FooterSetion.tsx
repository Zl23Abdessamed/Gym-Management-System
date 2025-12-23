import {
    FaFacebookF,
    FaTwitter,
    FaInstagram,
    FaLinkedinIn,
    FaEnvelope,
    FaMapMarkerAlt,
    FaPhone,
} from "react-icons/fa";

const FooterSection: React.FC = () => {
    
    return (
        <footer className="bg-black border-t-4 border-white py-12 text-zinc-300">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex items-center justify-between pb-8">
                    {/* Brand / About */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="text-3xl font-black tracking-tight">
                                <span className="text-white">FIT</span>
                                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                                    FLOW
                                </span>
                            </div>
                            <div className="text-xs text-zinc-400 uppercase font-bold px-2 py-1 border border-zinc-800 rounded">
                                Built different
                            </div>
                        </div>

                        <p className="text-zinc-400 max-w-md leading-relaxed mb-6">
                            FitFlow is a complete gym management platform — member & coach
                            management, programs, analytics, calendar integration and sales —
                            built to help gyms scale without the overhead.
                        </p>

                        <div className="flex items-center gap-3 mt-2">
                            <a
                                href="#"
                                className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-orange-500 transition"
                                aria-label="Facebook"
                            >
                                <FaFacebookF />
                            </a>
                            <a
                                href="#"
                                className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-orange-500 transition"
                                aria-label="Twitter"
                            >
                                <FaTwitter />
                            </a>
                            <a
                                href="#"
                                className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-orange-500 transition"
                                aria-label="Instagram"
                            >
                                <FaInstagram />
                            </a>
                            <a
                                href="#"
                                className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-orange-500 transition"
                                aria-label="LinkedIn"
                            >
                                <FaLinkedinIn />
                            </a>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        {/* Contact */}
                        <div className="flex items-start gap-6">
                            <div className="shrink-0 text-orange-400 mt-1">
                                <FaMapMarkerAlt />
                            </div>
                            <div>
                                <div className="font-bold text-white">Headquarters</div>
                                <div className="text-zinc-400 text-sm max-w-md">
                                    120 Fitness Ave, Suite 400 — Los Angeles, CA
                                    <div className="mt-2 flex gap-4 items-center">
                                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                                            <FaPhone className="text-xs" />
                                            <span>+1 (555) 123-4567</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                                            <FaEnvelope className="text-xs" />
                                            <span>support@fitflow.com</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>



                {/* Bottom bar */}
                <div className="mt-6 pt-6 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-zinc-400">
                        © {new Date().getFullYear()} FITFLOW — All rights reserved.
                    </div>

                    <div className="flex items-center gap-6">
                        <a
                            href="#"
                            className="text-zinc-400 hover:text-white text-sm transition"
                        >
                            Privacy
                        </a>
                        <a
                            href="#"
                            className="text-zinc-400 hover:text-white text-sm transition"
                        >
                            Terms
                        </a>
                        <a
                            href="#"
                            className="text-zinc-400 hover:text-white text-sm transition"
                        >
                            Status
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default FooterSection;
