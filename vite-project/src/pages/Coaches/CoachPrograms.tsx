import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import { programApi } from '../../utils/program';
import type { CreateProgramRequestDto, ProgramListResponseDto } from '../../types/program';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { userApi } from '../../utils/user';
import { NumberToProgramType } from '../../types/program';
import ProgramModal from '../../components/Programs/ProgramModal';
import { useNavigate } from '@tanstack/react-router';
import { FaTrash } from 'react-icons/fa';

const CoachPrograms = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () => queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    useEffect(() => {
        console.log(user)
    },[user]);

    const gymId = user?.gymId;
    const coachId = user?.userId;

    const { data: programs = [], isLoading } = useQuery<ProgramListResponseDto[]>({
        queryKey: ['programs'],
        queryFn: () => programApi.getAll(gymId || ''),
    });

    const deleteProgramMutation = useMutation({
        mutationFn: ({ programId, gymId }: { programId: string; gymId: string }) => programApi.remove(programId, gymId),
        onMutate: async ({ programId }) => {
            await queryClient.cancelQueries({ queryKey: ['programs'] });
            const previousPrograms = queryClient.getQueryData<ProgramListResponseDto[]>(['programs']);
            queryClient.setQueryData<ProgramListResponseDto[]>(['programs'], (old = []) => old.filter(p => p.programId !== programId));
            return { previousPrograms };
        },
        onError: (error, _vars, context) => {
            if (context?.previousPrograms) {
                queryClient.setQueryData(['programs'], context.previousPrograms);
            }
            console.error('Error deleting program:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['programs'] });
        }
    });

    const createProgramMutation = useMutation({
        mutationFn: (data: CreateProgramRequestDto) => programApi.create(data),
        onMutate: async (newProgram) => {
            await queryClient.cancelQueries({ queryKey: ['programs'] });
            const previousPrograms = queryClient.getQueryData<ProgramListResponseDto[]>(['programs']);
            const optimistic: ProgramListResponseDto = {
                programId: `temp-${Date.now()}`,
                programType: newProgram.programType,
                title: newProgram.title,
                coachName: user?.fullName || '',
                createdAt: new Date().toISOString(),
            };
            queryClient.setQueryData<ProgramListResponseDto[]>(['programs'], (old = []) => [...old, optimistic]);
            return { previousPrograms };
        },
        onError: (error, _newProgram, context) => {
            if (context?.previousPrograms) {
                queryClient.setQueryData(['programs'], context.previousPrograms);
            }
            console.error('Error creating program:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['programs'] });
        }
    });

    const openProgram = (programId: string) => {
        navigate({ to: `/main/coach-program/${programId}` });
    };

    const handleDeleteProgram = (programId: string) => {
        deleteProgramMutation.mutate({ programId, gymId: gymId || '' });
    };

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">MANAGE</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}PROGRAMS</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{programs.length} program{programs.length !== 1 ? 's' : ''} in your gym</p>
                    </motion.div>

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setIsModalOpen(true)} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaPlus className="text-xl" />
                        <span>ADD PROGRAM</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading programs...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {programs.map((p, i) => (
                            <motion.div
                                key={p.programId}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.03 }}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => openProgram(p.programId)}
                                className="bg-linear-120 from-gray-400/40 to-gray-900/20 p-6 rounded-none aspect-auto flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity" />
                                <div className="relative z-10">
                                    <div className="flex items-start justify-between gap-4 mb-3">
                                        <h3 className="font-black text-xl text-white">{p.title}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="px-3 py-1 bg-orange-500/20 text-orange-500 font-bold text-xs border border-orange-500/50">{NumberToProgramType[p.programType]}</span>
                                            <button onClick={(e) => { e.stopPropagation(); handleDeleteProgram(p.programId); }} title="Delete program" className="bg-red-600 text-white p-2 rounded hover:bg-red-700 transition-colors">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-zinc-400 text-sm mb-4">By <span className="text-white font-bold">{p.coachName || '—'}</span></p>
                                </div>

                                <div className="relative z-10 mt-4">
                                    <div className="text-zinc-500 text-xs">Created {new Date(p.createdAt).toLocaleDateString()}</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
                <ProgramModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={async (data) => {
                    try {
                        await createProgramMutation.mutateAsync(data);
                        setIsModalOpen(false);
                    } catch (error) {
                        throw error;
                    }
                }} gymId={gymId || ''} coachId={coachId || ''} />
            </div>
        </div>
    );
};

export default CoachPrograms;
