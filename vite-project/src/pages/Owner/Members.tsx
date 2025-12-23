import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaUserPlus } from 'react-icons/fa';
import { memberApi } from '../../utils/member';
import type { ColumnDefinition } from '../../types/types';
import type { MemberListResponseDto, CreateMemberRequestDto, UpdateMemberRequestDto } from '../../types/member';
import MemberModal from '../../components/Members/MemberModal';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { NumberToMembershipType } from '../../types/member';
import { userApi } from '../../utils/user';

const Members = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<MemberListResponseDto | null>(null);
    const queryClient = useQueryClient();

    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () =>
            queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    const gymId = user?.gymId;

    const { data: members = [], isLoading } = useQuery<MemberListResponseDto[]>({
        queryKey: ['members'],
        queryFn: () => memberApi.getAll(gymId || ""),
    });

    useEffect(() => {
        console.log("Members data:", members);
    }, [members]);

    // Create member mutation with optimistic update
    const createMemberMutation = useMutation({
        mutationFn: (data: CreateMemberRequestDto) => memberApi.create(data),
        onMutate: async (newMember) => {
            await queryClient.cancelQueries({ queryKey: ['members'] });

            const previousMembers = queryClient.getQueryData<MemberListResponseDto[]>(['members']);

            const optimisticMember: MemberListResponseDto = {
                userId: `temp-${Date.now()}`,
                fullName: newMember.fullName,
                email: newMember.email,
                membershipType: newMember.membershipType,
                membershipEndDate: newMember.membershipEndDate,
                sessionsRemaining: newMember.sessionsRemaining ?? null,
            };

            queryClient.setQueryData<MemberListResponseDto[]>(['members'], (old = []) => [
                ...old,
                optimisticMember,
            ]);

            return { previousMembers };
        },
        onError: (error, _newMember, context) => {
            if (context?.previousMembers) {
                queryClient.setQueryData(['members'], context.previousMembers);
            }
            console.error("Error creating member:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
    });

    // Update member mutation with optimistic update
    const updateMemberMutation = useMutation({
        mutationFn: (data: UpdateMemberRequestDto) => memberApi.update(data),
        onMutate: async (updatedMember) => {
            await queryClient.cancelQueries({ queryKey: ['members'] });

            const previousMembers = queryClient.getQueryData<MemberListResponseDto[]>(['members']);

            queryClient.setQueryData<MemberListResponseDto[]>(['members'], (old = []) =>
                old.map((member) =>
                    member.userId === updatedMember.userId
                        ? {
                            ...member,
                            ...(updatedMember.fullName !== undefined && updatedMember.fullName !== null && {
                                fullName: updatedMember.fullName
                            }),
                            ...(updatedMember.email !== undefined && updatedMember.email !== null && {
                                email: updatedMember.email
                            }),
                            ...(updatedMember.membershipType !== undefined && updatedMember.membershipType !== null && {
                                membershipType: updatedMember.membershipType,
                            }),
                            ...(updatedMember.membershipEndDate !== undefined && updatedMember.membershipEndDate !== null && {
                                membershipEndDate: updatedMember.membershipEndDate,
                            }),
                            ...(updatedMember.sessionsRemaining !== undefined && {
                                sessionsRemaining: updatedMember.sessionsRemaining,
                            }),
                        }
                        : member
                )
            );

            return { previousMembers };
        },
        onError: (error, _updatedMember, context) => {
            if (context?.previousMembers) {
                queryClient.setQueryData(['members'], context.previousMembers);
            }
            console.error("Error updating member:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
    });

    // Delete member mutation with optimistic update
    const deleteMemberMutation = useMutation({
        mutationFn: ({ userId, gymId }: { userId: string; gymId: string }) =>
            memberApi.remove(userId, gymId),
        onMutate: async ({ userId }) => {
            await queryClient.cancelQueries({ queryKey: ['members'] });

            const previousMembers = queryClient.getQueryData<MemberListResponseDto[]>(['members']);

            queryClient.setQueryData<MemberListResponseDto[]>(['members'], (old = []) =>
                old.filter((member) => member.userId !== userId)
            );

            return { previousMembers };
        },
        onError: (error, _variables, context) => {
            if (context?.previousMembers) {
                queryClient.setQueryData(['members'], context.previousMembers);
            }
            console.error("Error deleting member:", error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
    });

    const handleAddMember = () => {
        setSelectedMember(null);
        setIsModalOpen(true);
    };

    const handleUpdateMember = (member: MemberListResponseDto) => {
        setSelectedMember(member);
        setIsModalOpen(true);
    };

    const handleDeleteMember = async (member: MemberListResponseDto) => {
        if (!gymId) return;
        deleteMemberMutation.mutate({ userId: member.userId, gymId });
    };

    const handleSubmitMember = async (data: CreateMemberRequestDto | UpdateMemberRequestDto) => {
        try {
            if ('password' in data) {
                await createMemberMutation.mutateAsync(data as CreateMemberRequestDto);
            } else {
                await updateMemberMutation.mutateAsync(data as UpdateMemberRequestDto);
            }
            setIsModalOpen(false);
        } catch (error: any) {
            console.error("Error submitting member:", error);
            console.log("VALIDATION ERRORS:", error?.response?.data);
            throw error;
        }
    };

    const columns: ColumnDefinition<MemberListResponseDto>[] = [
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
            key: 'membershipType',
            label: 'Membership Type',
            sortable: true,
            render: (value: number) => (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-500 font-bold text-xs border border-orange-500/50">
                    {NumberToMembershipType[value]}
                </span>
            )
        },
        {
            key: 'membershipEndDate',
            label: 'Membership End',
            sortable: true,
            render: (value: string) => value || 'N/A'
        },
        {
            key: 'sessionsRemaining',
            label: 'Sessions Remaining',
            sortable: true,
            render: (value: number) => (
                <span className="font-black text-orange-500">{value ?? 'N/A'}</span>
            )
        },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">MANAGE</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}MEMBERS</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{members.length} member{members.length !== 1 ? 's' : ''} in your gym</p>
                    </motion.div>

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleAddMember} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaUserPlus className="text-xl" />
                        <span>ADD MEMBER</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading members...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={members} onUpdate={handleUpdateMember} onDelete={handleDeleteMember} itemsPerPage={10} searchableFields={["fullName", "email"]} />
                )}

                <MemberModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedMember(null); }} onSubmit={handleSubmitMember} member={selectedMember} gymId={gymId || ""} />
            </div>
        </div>
    );
};

export default Members;