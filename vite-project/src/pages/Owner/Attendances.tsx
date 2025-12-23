import { useState } from 'react';
import { motion } from 'framer-motion';
import { } from 'react-icons/fa';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi } from '../../utils/attendance';
import { userApi } from '../../utils/user';
import type { SessionAttendanceListResponseDto, SessionAttendanceResponseDto } from '../../types/attendance';
import type { ColumnDefinition } from '../../types/types';
import AttendancesModal from '../../components/Members/AttendancesModal';

const Attendances = () => {
  const queryClient = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
  const gymId = user?.gymId || '';

  const { data: attendances = [], isLoading } = useQuery<SessionAttendanceListResponseDto[]>({
    queryKey: ['attendances', gymId],
    queryFn: () => attendanceApi.getAll(gymId),
    enabled: !!gymId,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<SessionAttendanceResponseDto | null>(null);

  

  const deleteMutation = useMutation({
    mutationFn: (attendanceId: string) => attendanceApi.remove(attendanceId, gymId),
    onMutate: async (attendanceId: string) => {
      await queryClient.cancelQueries({ queryKey: ['attendances', gymId] });
      const previous = queryClient.getQueryData<SessionAttendanceListResponseDto[]>(['attendances', gymId]);
      queryClient.setQueryData<SessionAttendanceListResponseDto[]>(['attendances', gymId], (old = []) => old.filter(a => a.attendanceId !== attendanceId));
      return { previous };
    },
    onError: (_err, _attendanceId, context) => {
      if (context?.previous) queryClient.setQueryData(['attendances', gymId], context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['attendances', gymId] });
    },
  });

  const handleOpenUpdate = async (row: SessionAttendanceListResponseDto) => {
    try {
      const full = await attendanceApi.getById(row.attendanceId, gymId);
      setSelectedAttendance(full);
      setIsModalOpen(true);
    } catch (err) {
      console.error('Failed to fetch attendance', err);
    }
  };

  const handleDelete = (row: SessionAttendanceListResponseDto) => {
    deleteMutation.mutate(row.attendanceId);
  };

  const columns: ColumnDefinition<SessionAttendanceListResponseDto>[] = [
    { key: 'memberName', label: 'Member', sortable: true, render: (v) => <span className="font-bold text-white">{v}</span> },
    { key: 'attendanceDate', label: 'Date', sortable: true },
    { key: 'checkInTime', label: 'Check In', sortable: true },
    { key: 'checkOutTime', label: 'Check Out', sortable: true },
    { key: 'sessionDeducted', label: 'Session Deducted', sortable: true, render: (v) => v ? 'Yes' : 'No' },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-5xl font-black mb-2">
              <span className="text-white">ATTENDANCES</span>
              <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}ALL</span>
            </h1>
            <p className="text-zinc-400 text-lg">{attendances.length} attendance{attendances.length !== 1 ? 's' : ''}</p>
          </motion.div>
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
            onUpdate={(row) => handleOpenUpdate(row)}
            onDelete={(row) => handleDelete(row)}
            itemsPerPage={10}
            searchableFields={['memberName']}
          />
        )}

        <AttendancesModal isOpen={isModalOpen} attendance={selectedAttendance} onClose={() => { setIsModalOpen(false); setSelectedAttendance(null); }} gymId={gymId} onSuccess={() => queryClient.invalidateQueries({ queryKey: ['attendances', gymId] })} />
      </div>
    </div>
  );
};

export default Attendances;
