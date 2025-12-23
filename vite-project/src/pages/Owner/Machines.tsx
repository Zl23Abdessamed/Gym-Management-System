import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import { machineApi } from '../../utils/machine';
import type { ColumnDefinition } from '../../types/types';
import type { MachineListResponseDto, CreateMachineRequestDto, UpdateMachineRequestDto } from '../../types/machine';
import MachineModal from '../../components/Machines/MachineModal';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import type { User } from '../../types/user';
import { NumberToMachineCategory, NumberToMachineStatus } from '../../types/machine';
import { userApi } from '../../utils/user';

const Machines = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMachine, setSelectedMachine] = useState<MachineListResponseDto | null>(null);
    const queryClient = useQueryClient();

    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () =>
            queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    const gymId = user?.gymId;

    const { data: machines = [], isLoading } = useQuery<MachineListResponseDto[]>({
        queryKey: ['machines'],
        queryFn: () => machineApi.getAll(gymId || ""),
    });

    const handleAddMachine = () => {
        setSelectedMachine(null);
        setIsModalOpen(true);
    };

    const handleUpdateMachine = (machine: MachineListResponseDto) => {
        setSelectedMachine(machine);
        setIsModalOpen(true);
    };

    const deleteMachineMutation = useMutation({
        mutationFn: ({ machineId, gymId }: { machineId: string; gymId: string }) => machineApi.remove(machineId, gymId),
        onMutate: async ({ machineId }) => {
            await queryClient.cancelQueries({ queryKey: ['machines'] });
            const previousMachines = queryClient.getQueryData<MachineListResponseDto[]>(['machines']);
            queryClient.setQueryData<MachineListResponseDto[]>(['machines'], (old = []) => old.filter(m => m.machineId !== machineId));
            return { previousMachines };
        },
        onError: (error, _vars, context) => {
            if (context?.previousMachines) {
                queryClient.setQueryData(['machines'], context.previousMachines);
            }
            console.error('Error deleting machine:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['machines'] });
        }
    });

    const handleDeleteMachine = (machine: MachineListResponseDto) => {
        deleteMachineMutation.mutate({ machineId: machine.machineId, gymId: gymId || "" });
    };

    const createMachineMutation = useMutation({
        mutationFn: (data: CreateMachineRequestDto) => machineApi.create(data),
        onMutate: async (newMachine) => {
            await queryClient.cancelQueries({ queryKey: ['machines'] });
            const previousMachines = queryClient.getQueryData<MachineListResponseDto[]>(['machines']);
            const optimisticMachine: MachineListResponseDto = {
                machineId: `temp-${Date.now()}`,
                name: newMachine.name,
                category: newMachine.category,
                machineStatus: newMachine.machineStatus,
                quantity: newMachine.quantity ?? 0,
                lastMaintenanceDate: newMachine.lastMaintenanceDate ?? '',
            };
            queryClient.setQueryData<MachineListResponseDto[]>(['machines'], (old = []) => [...old, optimisticMachine]);
            return { previousMachines };
        },
        onError: (error, _newMachine, context) => {
            if (context?.previousMachines) {
                queryClient.setQueryData(['machines'], context.previousMachines);
            }
            console.error('Error creating machine:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['machines'] });
        }
    });

    const updateMachineMutation = useMutation({
        mutationFn: ({ machineId, gymId, data }: { machineId: string; gymId: string; data: UpdateMachineRequestDto }) => machineApi.update(machineId, gymId, data),
        onMutate: async (updated) => {
            await queryClient.cancelQueries({ queryKey: ['machines'] });
            const previousMachines = queryClient.getQueryData<MachineListResponseDto[]>(['machines']);
            queryClient.setQueryData<MachineListResponseDto[]>(['machines'], (old = []) =>
                old.map(m => m.machineId === updated.machineId ? { ...m, ...(updated.data.name !== undefined && { name: (updated.data.name as any) }), ...(updated.data.category !== undefined && { category: (updated.data.category as any) }), ...(updated.data.machineStatus !== undefined && { machineStatus: (updated.data.machineStatus as any) }), ...(updated.data.quantity !== undefined && { quantity: (updated.data.quantity as any) }), ...(updated.data.lastMaintenanceDate !== undefined && { lastMaintenanceDate: (updated.data.lastMaintenanceDate as any) }) } : m)
            );
            return { previousMachines };
        },
        onError: (error, _vars, context) => {
            if (context?.previousMachines) {
                queryClient.setQueryData(['machines'], context.previousMachines);
            }
            console.error('Error updating machine:', error);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['machines'] });
        }
    });

    const handleSubmitMachine = async (data: CreateMachineRequestDto | UpdateMachineRequestDto) => {
        try {
            if ('gymId' in data) {
                await createMachineMutation.mutateAsync(data as CreateMachineRequestDto);
            } else {
                if (!selectedMachine) throw new Error('No machine selected for update');
                await updateMachineMutation.mutateAsync({ machineId: selectedMachine.machineId, gymId: gymId || "", data: data as UpdateMachineRequestDto });
            }
            setIsModalOpen(false);
        } catch (error: any) {
            console.error("Error submitting machine:", error);
            console.log("VALIDATION ERRORS:", error?.response?.data);
            throw error;
        }
    };

    const columns: ColumnDefinition<MachineListResponseDto>[] = [
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (value: string) => (
                <span className="font-bold text-white">{value}</span>
            )
        },
        {
            key: 'category',
            label: 'Category',
            sortable: true,
            render: (value: number) => (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-500 font-bold text-xs border border-orange-500/50">
                    {NumberToMachineCategory[value]}
                </span>
            )
        },
        {
            key: 'machineStatus',
            label: 'Status',
            sortable: true,
            render: (value: number) => (
                <span className="font-black text-orange-500">{NumberToMachineStatus[value]}</span>
            )
        },
        {
            key: 'quantity',
            label: 'Quantity',
            sortable: true,
            render: (value: number) => value ?? 'N/A'
        },
        {
            key: 'lastMaintenanceDate',
            label: 'Last Maintenance',
            sortable: true,
            render: (value: string) => value || 'N/A'
        },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">MANAGE</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}MACHINES</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{machines.length} machine{machines.length !== 1 ? 's' : ''} in your gym</p>
                    </motion.div>

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleAddMachine} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaPlus className="text-xl" />
                        <span>ADD MACHINE</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading machines...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={machines} onUpdate={handleUpdateMachine} onDelete={handleDeleteMachine} itemsPerPage={10} searchableFields={["name"]} />
                )}

                <MachineModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedMachine(null); }} onSubmit={handleSubmitMachine} machine={selectedMachine} gymId={gymId || ""} />
            </div>
        </div>
    );
};

export default Machines;
