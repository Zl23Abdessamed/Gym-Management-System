import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentApi } from '../../utils/payment';
import { userApi } from '../../utils/user';
import type { PaymentListResponseDto, PaymentResponseDto } from '../../types/payment';
import type { ColumnDefinition } from '../../types/types';
import PaymentModal from '../../components/Payments/PaymentModal';
import { NumberToPaymentFor, NumberToPaymentStatus } from '../../types/payment';

const Payments = () => {
    const queryClient = useQueryClient();
    const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
    const gymId = user?.gymId || '';

    const { data: payments = [], isLoading } = useQuery<PaymentListResponseDto[]>({
        queryKey: ['payments', gymId],
        queryFn: () => paymentApi.getAll(gymId),
        enabled: !!gymId,
    });

    useEffect(() => {
        console.log(payments);
    }, [payments]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState<PaymentResponseDto | null>(null);

    const deleteMutation = useMutation({
        mutationFn: async ({ paymentId, memberId }: { paymentId: string; memberId?: string }) => {
            return paymentApi.remove(paymentId, memberId);
        },
        onMutate: async ({ paymentId }: { paymentId: string; memberId?: string }) => {
            await queryClient.cancelQueries({ queryKey: ['payments', gymId] });
            const previous = queryClient.getQueryData<PaymentListResponseDto[]>(['payments', gymId]);
            queryClient.setQueryData<PaymentListResponseDto[]>(['payments', gymId], (old = []) => old.filter(p => p.paymentId !== paymentId));
            return { previous };
        },
        onError: (_err, _vars, context) => {
            if (context?.previous) queryClient.setQueryData(['payments', gymId], context.previous);
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['payments', gymId] }),
    });

    const handleOpenCreate = () => { setSelectedPayment(null); setIsModalOpen(true); };

    const handleOpenUpdate = async (row: PaymentListResponseDto) => {
        setSelectedPayment(row as PaymentResponseDto);
        setIsModalOpen(true);
    };

    const handleDelete = (row: PaymentListResponseDto) => {
        deleteMutation.mutate({ paymentId: row.paymentId, memberId: row.memberId });
    };

    const columns: ColumnDefinition<PaymentListResponseDto>[] = [
        { key: 'memberName', label: 'Member', sortable: true, render: v => <span className="font-bold text-white">{v}</span> },
        { key: 'amount', label: 'Amount', sortable: true, render: v => `$${v.toFixed(2)}` },
        { key: 'paymentDate', label: 'Date', sortable: true },
        { key: 'paymentFor', label: 'For', sortable: true, render: v => NumberToPaymentFor[Number(v)] },
        { key: 'status', label: 'Status', sortable: true, render: v => NumberToPaymentStatus[Number(v)] },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2"><span className="text-white">PAYMENTS</span><span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}ALL</span></h1>
                        <p className="text-zinc-400 text-lg">{payments.length} payment{payments.length !== 1 ? 's' : ''}</p>
                    </motion.div>

                    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleOpenCreate} className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors">
                        <FaPlus />
                        <span>ADD PAYMENT</span>
                    </motion.button>
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading payments...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={payments} onUpdate={(r) => handleOpenUpdate(r)} onDelete={(r) => handleDelete(r)} itemsPerPage={10} searchableFields={['memberName']} />
                )}

                <PaymentModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedPayment(null); }} gymId={gymId} payment={selectedPayment} onSuccess={() => queryClient.invalidateQueries({ queryKey: ['payments', gymId] })} />
            </div>
        </div>
    );
};

export default Payments;
