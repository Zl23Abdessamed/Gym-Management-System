import { useEffect } from 'react';
import { motion } from 'framer-motion';
import GenericTable from '../../components/Main/GenericTable';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentApi } from '../../utils/payment';
import { userApi } from '../../utils/user';
import type { PaymentListResponseDto} from '../../types/payment';
import type { ColumnDefinition } from '../../types/types';
import { NumberToPaymentFor, NumberToPaymentStatus } from '../../types/payment';

const Payments = () => {
    const queryClient = useQueryClient();
    const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
    const gymId = user?.gymId || '';
    const memberId = user?.userId || '';

    const { data: payments = [], isLoading } = useQuery<PaymentListResponseDto[]>({
        queryKey: ['payments', gymId],
        queryFn: () => paymentApi.getByMemberId(memberId),
        enabled: !!gymId,
    });

    useEffect(() => {
        console.log(payments);
    }, [payments]);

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
                </div>

                {isLoading ? (
                    <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                        <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-zinc-400 text-lg font-bold">Loading payments...</p>
                    </div>
                ) : (
                    <GenericTable columns={columns} data={payments}  itemsPerPage={10} searchableFields={['memberName']} />
                )}

            </div>
        </div>
    );
};

export default Payments;
