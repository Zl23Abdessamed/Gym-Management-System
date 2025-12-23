import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import GenericTable from '../../components/Main/GenericTable';
import { statsApi } from '../../utils/stats';
import { userApi } from '../../utils/user';

const CoachStats = () => {
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: userApi.getCurrentUser,
    placeholderData: () => queryClient.getQueryData(['me']),
    staleTime: 5 * 60 * 1000
  });

  const gymId = user?.gymId;

  const { data: stats, isLoading } = useQuery({
    queryKey: ['coachStats', gymId],
    queryFn: () => statsApi.getCoachStats(gymId!),
    enabled: !!gymId,
  });

  if (!stats && isLoading) return <div className="p-8">Loading...</div>;

  const programs = stats?.latestPrograms || [];
  
  // Format data for the chart
  const programsChartData = programs.map((p) => ({
    name: p.title.length > 20 ? p.title.substring(0, 20) + '...' : p.title,
    fullTitle: p.title,
    count: 1,
    date: new Date(p.createdAt).toLocaleDateString()
  }));

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <h1 className="text-5xl font-black mb-2"><span className="text-white">COACH</span><span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}STATS</span></h1>
          <p className="text-zinc-400 text-lg">Overview for coaches</p>
        </motion.div>

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg mb-6">
          <p className="text-white text-lg">Programs: <span className="font-black">{stats?.programsCount}</span></p>
        </div>

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg mb-6">
          <h3 className="text-lg font-black text-white mb-4">Latest Programs</h3>
          {programs.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={programsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9ca3af"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0b1220', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value) => [value, 'Program']}
                  labelFormatter={(label) => {
                    const item = programsChartData.find(d => d.name === label);
                    return item?.fullTitle || label;
                  }}
                />
                <Legend />
                <Bar dataKey="count" fill="#60a5fa" name="Programs" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-zinc-400">No programs yet</p>
          )}
        </div>

        <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
          <h3 className="text-lg font-black text-white mb-4">Programs List</h3>
          {programs.length > 0 ? (
            <GenericTable
              columns={[
                { key: 'title', label: 'Program Title' },
                { key: 'createdAt', label: 'Created At' },
              ]}
              data={programs}
            />
          ) : (
            <p className="text-zinc-400">No programs to display</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoachStats;