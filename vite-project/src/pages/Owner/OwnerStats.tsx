import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import GenericTable from '../../components/Main/GenericTable';
import { statsApi } from '../../utils/stats';
import { userApi } from '../../utils/user';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import type { OwnerStatsDto } from '../../types/stats';

const OwnerStats = () => {
  const queryClient = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getCurrentUser, placeholderData: () => queryClient.getQueryData(['me']), staleTime: 5 * 60 * 1000 });
  const gymId = user?.gymId;

  const { data: stats, isLoading } = useQuery<OwnerStatsDto>({
    queryKey: ['ownerStats', gymId],
    queryFn: () => statsApi.getOwnerStats(gymId!),
    enabled: !!gymId,
  });

  if (!stats && isLoading) return <div className="p-8">Loading...</div>;

  const revenueData = [
    { name: 'Payments', value: stats?.moneyCollectedFromPayments || 0 },
    { name: 'Sales', value: stats?.moneyCollectedFromSales || 0 },
  ];

  const countsData = [
    { name: 'Coaches', value: stats?.coachesCount || 0 },
    { name: 'Members', value: stats?.membersCount || 0 },
    { name: 'Products', value: stats?.productsCount || 0 },
    { name: 'Machines', value: stats?.machinesCount || 0 },
  ];

  const countsLabels = ['Coaches', 'Members', 'Products', 'Machines'];

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-5xl font-black mb-2"><span className="text-white">OWNER</span><span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}STATS</span></h1>
            <p className="text-zinc-400 text-lg">Overview for your gym</p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
            <h3 className="text-lg font-black text-white mb-4">Revenue</h3>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={revenueData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} fill="#8884d8" label />
                  <Cell key="cell-0" fill="#f97316" />
                  <Cell key="cell-1" fill="#60a5fa" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#0b1220', border: '1px solid #374151' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
            <h3 className="text-lg font-black text-white mb-4">Counts</h3>
            <div className="mb-2 flex gap-4 text-zinc-300">
              {countsLabels.map((l, i) => (
                <div key={l} className="flex-1 p-2 bg-zinc-800 rounded text-center">
                  <div className="text-sm text-zinc-400">{l}</div>
                  <div className="text-2xl font-bold text-white">{[stats?.coachesCount, stats?.membersCount, stats?.productsCount, stats?.machinesCount][i]}</div>
                </div>
              ))}
            </div>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={countsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#0b1220', border: '1px solid #374151' }} />
                  <Legend />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
          <h3 className="text-lg font-black text-white mb-4">Top Coaches</h3>
          <GenericTable columns={[{ key: 'fullName', label: 'Name' }, { key: 'email', label: 'Email' }]} data={stats?.topCoaches || [] as any} itemsPerPage={5} searchableFields={['fullName','email']} />
        </div>

        <div className="h-8" />

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
          <h3 className="text-lg font-black text-white mb-4">Top Members</h3>
          <GenericTable columns={[{ key: 'fullName', label: 'Name' }, { key: 'email', label: 'Email' }]} data={stats?.topMembers || [] as any} itemsPerPage={5} searchableFields={['fullName','email']} />
        </div>
      </div>
    </div>
  );
};

export default OwnerStats;
