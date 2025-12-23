import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import GenericTable from '../../components/Main/GenericTable';
import { statsApi } from '../../utils/stats';
import { userApi } from '../../utils/user';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import type { MemberStatsDto } from '../../types/stats';

const MemberStats = () => {
  const queryClient = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
  const gymId = user?.gymId;

  const { data: stats, isLoading } = useQuery<MemberStatsDto>({
    queryKey: ['memberStats',gymId],
    queryFn: () => statsApi.getMemberStats(gymId!),
    enabled: !!gymId,
  });

  if (!stats && isLoading) return <div className="p-8">Loading...</div>;

  const sessionsData = [
    { name: 'Done', value: stats?.sessionsDone || 0 },
    { name: 'Remaining', value: stats?.sessionsRemaining || 0 },
  ];

  const paymentsData = (stats?.recentPayments || []).map(p => ({ name: p.paymentDate, value: p.amount }));

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-5xl font-black mb-2"><span className="text-white">MEMBER</span><span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}STATS</span></h1>
            <p className="text-zinc-400 text-lg">Sessions done: {stats?.sessionsDone}</p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
            <h3 className="text-lg font-black text-white mb-4">Sessions</h3>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={sessionsData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} label />
                  <Cell key="cell-0" fill="#f97316" />
                  <Cell key="cell-1" fill="#60a5fa" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#0b1220', border: '1px solid #374151' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
            <h3 className="text-lg font-black text-white mb-4">Recent Payments</h3>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={paymentsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#0b1220', border: '1px solid #374151' }} />
                  <Legend />
                  <Bar dataKey="value" fill="#60a5fa" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
          <h3 className="text-lg font-black text-white mb-4">Available Coaches</h3>
          <GenericTable columns={[{ key: 'fullName', label: 'Name' }, { key: 'email', label: 'Email' }]} data={stats?.availableCoaches || [] as any} itemsPerPage={5} searchableFields={['fullName','email']} />
        </div>
      </div>
    </div>
  );
};

export default MemberStats;
