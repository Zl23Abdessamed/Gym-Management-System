import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi } from '../../utils/attendance';
import { userApi } from '../../utils/user';
import type { NonCheckedOutAttendanceResponseDto } from '../../types/attendance';
import type { ColumnDefinition } from '../../types/types';
import AttendancesModal from '../../components/Members/AttendancesModal';
import CheckOutModal from '../../components/Members/CheckOutModal';

const NonCheckedOutAttendances = () => {
    const queryClient = useQueryClient();
    const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
    const gymId = user?.gymId;

    const { data: attendances = [], isLoading } = useQuery<NonCheckedOutAttendanceResponseDto[]>({
        queryKey: ['nonCheckedOutAttendances', gymId],
        queryFn: () => attendanceApi.getNonCheckedOut(gymId || ''),
        enabled: !!gymId,
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [checkoutAttendance, setCheckoutAttendance] = useState<NonCheckedOutAttendanceResponseDto | null>(null);

    const checkOutMutation = useMutation({
        mutationFn: ({ attendanceId, gymId, checkOutTime }: { attendanceId: string; gymId: string; checkOutTime?: string | null }) => attendanceApi.checkOut(gymId, { attendanceId, checkOutTime }),
        onMutate: async ({ attendanceId }) => {
            await queryClient.cancelQueries({ queryKey: ['nonCheckedOutAttendances', gymId] });
            const previous = queryClient.getQueryData<NonCheckedOutAttendanceResponseDto[]>(['nonCheckedOutAttendances', gymId]);
            queryClient.setQueryData<NonCheckedOutAttendanceResponseDto[]>(['nonCheckedOutAttendances', gymId], (prev = []) => prev.filter(a => a.attendanceId !== attendanceId));
            return { previous };
        },
        onError: (_err, _variables, context) => {
            if (context?.previous) queryClient.setQueryData(['nonCheckedOutAttendances', gymId], context.previous);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['nonCheckedOutAttendances', gymId] });
        },
    });

    const handleOpenCheckOut = (attendance: NonCheckedOutAttendanceResponseDto) => {
        setCheckoutAttendance(attendance);
    };

    const handleConfirmCheckOut = async (attendanceId: string, checkOutTime?: string | null) => {
        if (!gymId) return;
        checkOutMutation.mutate({ attendanceId, gymId, checkOutTime });
        setCheckoutAttendance(null);
    };

    const handleAdd = () => setIsModalOpen(true);

    const columns: ColumnDefinition<NonCheckedOutAttendanceResponseDto>[] = [
        { key: 'memberName', label: 'Member', sortable: true, render: (v) => <span className="font-bold text-white">{v}</span> },
        { key: 'attendanceDate', label: 'Date', sortable: true },
        { key: 'checkInTime', label: 'Check In Time', sortable: true },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">ATTENDANCES</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}OPEN</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{attendances.length} open attendance{attendances.length !== 1 ? 's' : ''}</p>
                    </motion.div>

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleAdd} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaPlus />
                        <span>ADD ATTENDANCE</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading attendances...</p>
                    </div>
                ) : (
                    <GenericTable
                        columns={columns}
                        data={attendances}
                        onUpdate={(row) => handleOpenCheckOut(row)}
                        itemsPerPage={10}
                    />
                )}

                <AttendancesModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} gymId={gymId || ''} onSuccess={() => queryClient.invalidateQueries({ queryKey: ['nonCheckedOutAttendances', gymId] })} />

                <CheckOutModal isOpen={!!checkoutAttendance} onClose={() => setCheckoutAttendance(null)} attendanceId={checkoutAttendance?.attendanceId || null} onConfirm={(attendanceId, checkOutTime) => handleConfirmCheckOut(attendanceId, checkOutTime)} />
            </div>
        </div>
    );
};

export default NonCheckedOutAttendances;
