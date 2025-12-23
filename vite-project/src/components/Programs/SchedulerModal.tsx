"use client"

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { v4 as uuidv4 } from 'uuid';
import 'temporal-polyfill/global';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

interface Event {
    id: string;
    title: string;
    description : string;
    location : string;
    people : string[];
    start: Temporal.PlainDate;
    end: Temporal.PlainDate;
}

interface SchedulerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (event: Event) => void;
}

const SchedulerModal: React.FC<SchedulerModalProps> = ({ isOpen, onClose, onSubmit }) => {
    // Defaults using Temporal
    const today = Temporal.Now.plainDateISO().toString();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [peopleText, setPeopleText] = useState('');
    const [peopleError, setPeopleError] = useState<string | null>(null);
    const [start, setStart] = useState<string>(today);
    const [end, setEnd] = useState<string>(today);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        document.addEventListener('keydown', onEsc);
        return () => document.removeEventListener('keydown', onEsc);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen) {
            setTitle('');
            setDescription('');
            setLocation('');
            setPeopleText('');
            setPeopleError(null);
            setStart(today);
            setEnd(today);
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = () => {
        setError(null);
        setPeopleError(null);
        if (!title.trim()) {
            setError('Please enter an event title');
            return;
        }

        try {
            const s = Temporal.PlainDate.from(start);
            const e = Temporal.PlainDate.from(end);
            if (Temporal.PlainDate.compare(e, s) < 0) {
                setError('End date must be the same or after start date');
                return;
            }

            // parse people JSON array (optional)
            let people: string[] = [];
            if (peopleText && peopleText.trim()) {
                try {
                    const parsed = JSON.parse(peopleText);
                    if (!Array.isArray(parsed) || !parsed.every((p: any) => typeof p === 'string')) {
                        setPeopleError('People must be a JSON array of strings, e.g. ["samuel","jake"]');
                        return;
                    }
                    people = parsed;
                } catch (err) {
                    setPeopleError('Invalid JSON for people. Use an array of strings, e.g. ["samuel","jake"]');
                    return;
                }
            }

            const newEvent: Event = {
                id: uuidv4(),
                title: title.trim(),
                description: description.trim(),
                location: location.trim(),
                people,
                start: s,
                end: e,
            };

            onSubmit(newEvent);
            onClose();
        } catch (err) {
            setError('Invalid dates provided');
        }
    };

    return createPortal(
        <AnimatePresence mode="wait">
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    >
                        <div className="bg-zinc-900 border-4 border-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-black text-white">
                                        CREATE <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">EVENT</span>
                                    </h2>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onClose}
                                    className="text-zinc-400 hover:text-white text-2xl"
                                    aria-label="Close scheduler modal"
                                >
                                    <FaTimes />
                                </motion.button>
                            </div>

                            <div className="p-6">
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-white font-bold mb-2">EVENT TITLE</label>
                                        <input
                                            type="text"
                                            placeholder="Event title..."
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-white font-bold mb-2">DESCRIPTION</label>
                                        <textarea
                                            placeholder="Event description (optional)"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            rows={3}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-white font-bold mb-2">START DATE</label>
                                            <input
                                                type="date"
                                                value={start}
                                                onChange={(e) => setStart(e.target.value)}
                                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-white font-bold mb-2">END DATE</label>
                                            <input
                                                type="date"
                                                value={end}
                                                onChange={(e) => setEnd(e.target.value)}
                                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-white font-bold mb-2">LOCATION</label>
                                            <input
                                                type="text"
                                                placeholder="Location (optional)"
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-white font-bold mb-2">PEOPLE (JSON)</label>
                                            <textarea
                                                placeholder='e.g. ["samuel","jake"]'
                                                value={peopleText}
                                                onChange={(e) => { setPeopleText(e.target.value); setPeopleError(null); }}
                                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                                rows={3}
                                            />
                                            {peopleError && <p className="text-red-500 text-sm mt-1 font-bold">{peopleError}</p>}
                                        </div>
                                    </div>

                                    {error && <div className="text-red-400 font-bold">{error}</div>}

                                    <div className="flex gap-4 pt-4">
                                        <motion.button
                                            onClick={handleSubmit}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors"
                                        >
                                            CREATE EVENT
                                        </motion.button>

                                        <motion.button
                                            onClick={onClose}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="px-6 py-3 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors"
                                        >
                                            CANCEL
                                        </motion.button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default SchedulerModal;
