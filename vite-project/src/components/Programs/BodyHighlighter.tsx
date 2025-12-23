import { useState, useCallback } from 'react';
import Model, { IMuscleStats } from 'react-body-highlighter';
import type { IExerciseData } from 'react-body-highlighter';
import ExerciseModal from './ExerciseModal';
import type { UserRole } from '../../types/types';
import { motion } from 'framer-motion';

interface SelectedMuscle {
    muscle: string;
    exercises: string[];
    frequency: number;
}

export default function BodyHighlighter({ role }: { role?: UserRole | null }) {
    const [viewType, setViewType] = useState<'anterior' | 'posterior'>('anterior');
    const [selectedMuscle, setSelectedMuscle] = useState<SelectedMuscle | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Start empty; coaches can add exercises via the modal
    const [workoutData, setWorkoutData] = useState<IExerciseData[]>([]);

    const handleMuscleClick = useCallback((stats: IMuscleStats) => {
        const { muscle, data } = stats;
        const { exercises, frequency } = data;
        setSelectedMuscle({
            muscle,
            exercises,
            frequency,
        });
    }, []);

    const toggleView = () => {
        setViewType((prev) => (prev === 'anterior' ? 'posterior' : 'anterior'));
        setSelectedMuscle(null);
    };

    const handleAddExercise = (ex: IExerciseData) => {
        setWorkoutData(prev => [...prev, ex]);
    };

    const totalWorkouts = workoutData.reduce((sum, ex) => sum + (ex.frequency ?? 1), 0);

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">BODY</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}HIGHLIGHTER</span>
                        </h1>
                        <p className="text-zinc-400">Click on any muscle to view workout details</p>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Body Model */}
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-white">{viewType === 'anterior' ? 'Front View' : 'Back View'}</h2>
                                <p className="text-sm text-slate-400">Click the body to view muscle workouts</p>
                            </div>
                            <div className="flex items-center gap-3">
                                {role === 'Coach' ? (
                                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setIsModalOpen(true)} className="bg-orange-500 text-black px-6 py-3 font-black rounded hover:bg-orange-600 transition-colors">ADD EXERCISE</motion.button>
                                ) : null}
                                <button
                                    onClick={toggleView}
                                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded font-bold"
                                >
                                    Switch to {viewType === 'anterior' ? 'Back' : 'Front'}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <Model
                                data={workoutData}
                                type={viewType}
                                style={{
                                    width: '100%',
                                    maxWidth: '400px',
                                    margin: '0 auto',
                                }}
                                onClick={handleMuscleClick}
                                highlightedColors={['#FF602A', '#FF8013', '#FF850A']}
                                bodyColor="#475569"
                            />
                        </div>
                    </div>

                    {/* Info Panel */}
                    <div className="space-y-6">
                        {/* Selected Muscle Info */}
                        <div className="bg-zinc-900 border-2 border-zinc-800 p-6">
                            <h2 className="text-xl font-semibold text-white mb-4">
                                Muscle Details
                            </h2>
                            {selectedMuscle ? (
                                <div className="space-y-4">
                                    <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
                                        <h3 className="text-lg font-semibold text-orange-400 mb-2 capitalize">
                                            {selectedMuscle.muscle.replace(/-/g, ' ')}
                                        </h3>
                                        <div className="flex items-center gap-2 text-zinc-300 mb-3">
                                            <span className="text-sm">Workout Frequency:</span>
                                            <span className="px-3 py-1 bg-orange-500 rounded-full text-black font-semibold">
                                                {selectedMuscle.frequency}x
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm text-zinc-400 mb-2">Exercises:</p>
                                            <ul className="space-y-2">
                                                {selectedMuscle.exercises.map((exercise, idx) => (
                                                    <li key={idx} className="flex items-center gap-2 text-zinc-300">
                                                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                                                        {exercise}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-slate-400 text-center py-8">
                                    Click on a muscle to see details
                                </p>
                            )}
                        </div>

                        {/* Workout Summary */}
                        <div className="bg-zinc-900 border-2 border-zinc-800 p-6">
                            <h2 className="text-xl font-semibold text-white mb-4">
                                Workout Summary
                            </h2>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center py-2 border-b border-slate-700">
                                    <span className="text-slate-400">Total Exercises</span>
                                    <span className="text-white font-semibold">{workoutData.length}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-700">
                                    <span className="text-slate-400">Total Workouts</span>
                                    <span className="text-white font-semibold">{totalWorkouts}</span>
                                </div>
                                <div className="mt-4">
                                    <p className="text-sm text-slate-400 mb-2">Color Legend:</p>
                                    <div className="flex gap-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded bg-[#FF602A]"></div>
                                            <span className="text-xs text-slate-300">Low</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded bg-[#FF8013]"></div>
                                            <span className="text-xs text-slate-300">Medium</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded bg-[#FF850A]"></div>
                                            <span className="text-xs text-slate-300">High</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Exercise List */}
                        <div className="bg-zinc-900 border-2 border-zinc-800 p-6">
                            <h2 className="text-xl font-semibold text-white mb-4">
                                Exercise List
                            </h2>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {workoutData.length === 0 ? (
                                    <div className="text-center text-slate-400 py-6">No exercises yet. Add one to get started.</div>
                                ) : (
                                    workoutData.map((exercise, idx) => (
                                        <div
                                            key={idx}
                                            className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700 hover:border-orange-500 transition-colors"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-200 font-medium">{exercise.name}</span>
                                                <span className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300">
                                                    {exercise.frequency ?? 1}x
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">
                                                {exercise.muscles.map((m) => m.replace(/-/g, ' ')).join(', ')}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <ExerciseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleAddExercise} />
            </div>
        </div>
    );
}