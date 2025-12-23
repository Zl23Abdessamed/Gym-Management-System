import React, { useState, useEffect } from "react";
import "katex/dist/katex.min.css";
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

interface LatexModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (latex: string) => void;
}

const LatexModal: React.FC<LatexModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [latex, setLatex] = useState<string>("");

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, onClose]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (latex.trim()) {
            onSubmit(latex);
            onClose();
            setLatex("");
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

                    <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-zinc-900 border-4 border-white w-full max-w-lg max-h-[90vh] overflow-y-auto">
                            <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-black text-white">INSERT <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">LATEX</span></h2>
                                </div>
                                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl"><FaTimes /></motion.button>
                            </div>

                            <div className="p-6">
                                <form onSubmit={handleSubmit}>
                                    <div className="space-y-4">
                                        <div className="relative">
                                            <textarea
                                                placeholder="Enter LaTeX Mathematical Expressions code..."
                                                value={latex}
                                                onChange={(e) => setLatex(e.target.value)}
                                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                                rows={12} // Larger text area
                                            />
                                        </div>
                                        <div className="flex gap-4 pt-4">
                                            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors">INSERT LATEX</motion.button>

                                            <motion.button type="button" onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-3 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors">CANCEL</motion.button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default LatexModal;