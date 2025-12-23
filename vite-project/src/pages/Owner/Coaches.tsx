import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaUserPlus } from 'react-icons/fa';
import { coachApi } from '../../utils/coach';
import type { ColumnDefinition } from '../../types/types';
import type { CoachListResponseDto, CreateCoachRequestDto, UpdateCoachRequestDto } from '../../types/coach';
import CoachModal from '../../components/Coaches/CoachModal';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { NumberToCoachSpecialization } from '../../types/coach';
import { userApi } from '../../utils/user';

const Coaches = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCoach, setSelectedCoach] = useState<CoachListResponseDto | null>(null);
    const queryClient = useQueryClient();

    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () =>
            queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    const gymId = user?.gymId;
    const ownerId = user?.userId;

    // Query for coaches list
    const { data: coaches = [], isLoading } = useQuery<CoachListResponseDto[]>({
        queryKey: ['coaches'],
        queryFn: coachApi.getAll,
    });

    // Create coach mutation with optimistic update
    const createCoachMutation = useMutation({
        mutationFn: (data: CreateCoachRequestDto) => coachApi.create(data , gymId || ''),
        onMutate: async (newCoach) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['coaches'] });

            // Snapshot previous value
            const previousCoaches = queryClient.getQueryData<CoachListResponseDto[]>(['coaches']);

            // Optimistically update to the new value
            const optimisticCoach: CoachListResponseDto = {
                userId: `temp-${Date.now()}`,
                fullName: newCoach.fullName,
                email: newCoach.email,
                specialization: NumberToCoachSpecialization[newCoach.specialization],
                salary: newCoach.salary || null,
                workStartTime: newCoach.workStartTime || null,
                workEndTime: newCoach.workEndTime || null,
            };

            queryClient.setQueryData<CoachListResponseDto[]>(['coaches'], (old = []) => [
                ...old,
                optimisticCoach,
            ]);

            return { previousCoaches };
        },
        onError: (error, _newCoach, context) => {
            // Rollback on error
            if (context?.previousCoaches) {
                queryClient.setQueryData(['coaches'], context.previousCoaches);
            }
            console.error("Error creating coach:", error);
        },
        onSettled: () => {
            // Refetch after error or success
            queryClient.invalidateQueries({ queryKey: ['coaches'] });
        },
    });

    // Update coach mutation with optimistic update
    const updateCoachMutation = useMutation({
        mutationFn: (data: UpdateCoachRequestDto) => coachApi.update(data),
        onMutate: async (updatedCoach) => {
            await queryClient.cancelQueries({ queryKey: ['coaches'] });

            const previousCoaches = queryClient.getQueryData<CoachListResponseDto[]>(['coaches']);

            queryClient.setQueryData<CoachListResponseDto[]>(['coaches'], (old = []) =>
                old.map((coach) =>
                    coach.userId === updatedCoach.userId
                        ? {
                            ...coach,
                            ...(updatedCoach.fullName && { fullName: updatedCoach.fullName }),
                            ...(updatedCoach.email && { email: updatedCoach.email }),
                            ...(updatedCoach.specialization !== undefined && {
                                specialization: NumberToCoachSpecialization[updatedCoach.specialization as number],
                            }),
                            ...(updatedCoach.salary !== undefined && { salary: updatedCoach.salary }),
                            ...(updatedCoach.workStartTime !== undefined && {
                                workStartTime: updatedCoach.workStartTime,
                            }),
                            ...(updatedCoach.workEndTime !== undefined && {
                                workEndTime: updatedCoach.workEndTime,
                            }),
                        }
                        : coach
                )
            );

            return { previousCoaches };
        },
        onError: (error, _updatedCoach, context) => {
            if (context?.previousCoaches) {
                queryClient.setQueryData(['coaches'], context.previousCoaches);
            }
            console.error("Error updating coach:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['coaches'] });
        },
    });

    // Delete coach mutation with optimistic update
    const deleteCoachMutation = useMutation({
        mutationFn: ({ userId, gymId }: { userId: string; gymId: string }) =>
            coachApi.remove(userId, gymId),
        onMutate: async ({ userId }) => {
            await queryClient.cancelQueries({ queryKey: ['coaches'] });

            const previousCoaches = queryClient.getQueryData<CoachListResponseDto[]>(['coaches']);

            queryClient.setQueryData<CoachListResponseDto[]>(['coaches'], (old = []) =>
                old.filter((coach) => coach.userId !== userId)
            );

            return { previousCoaches };
        },
        onError: (error, _variables, context) => {
            if (context?.previousCoaches) {
                queryClient.setQueryData(['coaches'], context.previousCoaches);
            }
            console.error("Error deleting coach:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['coaches'] });
        },
    });

    const handleAddCoach = () => {
        setSelectedCoach(null);
        setIsModalOpen(true);
    };

    const handleUpdateCoach = (coach: CoachListResponseDto) => {
        setSelectedCoach(coach);
        setIsModalOpen(true);
    };

    const handleDeleteCoach = async (coach: CoachListResponseDto) => {
        if (!gymId) return;
        deleteCoachMutation.mutate({ userId: coach.userId, gymId });
    };

    const handleSubmitCoach = async (data: CreateCoachRequestDto | UpdateCoachRequestDto) => {
        try {
            if ('password' in data) {
                await createCoachMutation.mutateAsync(data as CreateCoachRequestDto);
            } else {
                await updateCoachMutation.mutateAsync(data as UpdateCoachRequestDto);
            }
            setIsModalOpen(false);
        } catch (error: any) {
            console.error("Error submitting coach:", error);
            console.log("VALIDATION ERRORS:", error?.response?.data);
            throw error;
        }
    };

    const columns: ColumnDefinition<CoachListResponseDto>[] = [
        {
            key: 'fullName',
            label: 'Full Name',
            sortable: true,
            render: (value: string) => (
                <span className="font-bold text-white">{value}</span>
            )
        },
        { key: 'email', label: 'Email', sortable: true },
        {
            key: 'specialization',
            label: 'Specialization',
            sortable: true,
            render: (value: number) => (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-500 font-bold text-xs border border-orange-500/50">
                    {NumberToCoachSpecialization[value]}
                </span>
            )
        },
        {
            key: 'salary',
            label: 'Salary',
            sortable: true,
            render: (value: number) => (
                <span className="font-black text-orange-500">
                    {value ? `$${value.toLocaleString()}` : 'N/A'}
                </span>
            )
        },
        {
            key: 'workStartTime',
            label: 'Work Start',
            sortable: true,
            render: (value: string) => value || 'N/A'
        },
        {
            key: 'workEndTime',
            label: 'Work End',
            sortable: true,
            render: (value: string) => value || 'N/A'
        },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header with Add Button */}
                <div className="flex items-center justify-between mb-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">MANAGE</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                                {' '}COACHES
                            </span>
                        </h1>
                        <p className="text-zinc-400 text-lg">
                            {coaches.length} coach{coaches.length !== 1 ? 'es' : ''} in your team
                        </p>
                    </motion.div>

                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleAddCoach}
                        className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors"
                    >
                        <FaUserPlus className="text-xl" />
                        <span>ADD COACH</span>
                    </motion.button>
                </div>

                {/* Table */}
                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading coaches...</p>
                    </div>
                ) : (
                    <GenericTable
                        columns={columns}
                        data={coaches}
                        onUpdate={handleUpdateCoach}
                        onDelete={handleDeleteCoach}
                        itemsPerPage={10}
                        searchableFields={['fullName', 'email', 'specialization']}
                    />
                )}

                {/* Modal */}
                <CoachModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedCoach(null);
                    }}
                    onSubmit={handleSubmitCoach}
                    coach={selectedCoach}
                    gymId={gymId || ""}
                    ownerId={ownerId || ""}
                />
            </div>
        </div>
    );
};

export default Coaches;