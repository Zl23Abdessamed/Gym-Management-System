import { useState } from 'react';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    AreaChart,
    Area,
    PieChart,
    Pie,
    ComposedChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from 'recharts';

interface Dataset {
    id: string;
    name: string;
    data: string;
    color: string;
}

interface ChartConfig {
  title: string;
  type: 'bar' | 'line' | 'area' | 'pie' | 'composed';
  datasets: Dataset[];
  labels?: string[]; 
}

export default function Recharts({ config }: { config: ChartConfig }) {
    const [isLoaded] = useState(true);

    const parseData = () => {
  try {
    if (config.type === 'pie') {
      const dataset = config.datasets[0];
      const values = JSON.parse(dataset.data);
      return values.map((value: number, index: number) => ({
        name: config.labels && config.labels[index] 
          ? config.labels[index] 
          : `Item ${index + 1}`,
        value: value
      }));
    } else {
      const maxLength = Math.max(
        ...config.datasets.map(d => {
          try {
            return JSON.parse(d.data).length;
          } catch {
            return 0;
          }
        })
      );

      const chartData = [];
      for (let i = 0; i < maxLength; i++) {
        const point: any = { 
          name: config.labels && config.labels[i] 
            ? config.labels[i] 
            : `Point ${i + 1}` 
        };
        config.datasets.forEach(dataset => {
          try {
            const values = JSON.parse(dataset.data);
            point[dataset.name] = values[i] || 0;
          } catch {
            point[dataset.name] = 0;
          }
        });
        chartData.push(point);
      }
      return chartData;
    }
  } catch (error) {
    console.error('Error parsing data:', error);
    return [];
  }
};

    const data = parseData();

    const renderChart = () => {
        switch (config.type) {
            case 'bar':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                            <XAxis dataKey="name" stroke="#a1a1aa" />
                            <YAxis stroke="#a1a1aa" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid #3f3f46',
                                    borderRadius: '0.375rem'
                                }}
                            />
                            <Legend />
                            {config.datasets.map(dataset => (
                                <Bar
                                    key={dataset.id}
                                    dataKey={dataset.name}
                                    fill={dataset.color}
                                    name={dataset.name}
                                />
                            ))}
                        </BarChart>
                    </ResponsiveContainer>
                );

            case 'line':
                return (
                    <ResponsiveContainer height={400}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                            <XAxis dataKey="name" stroke="#a1a1aa" />
                            <YAxis stroke="#a1a1aa" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid #3f3f46',
                                    borderRadius: '0.375rem'
                                }}
                            />
                            <Legend />
                            {config.datasets.map(dataset => (
                                <Line
                                    key={dataset.id}
                                    type="monotone"
                                    dataKey={dataset.name}
                                    stroke={dataset.color}
                                    strokeWidth={2}
                                    name={dataset.name}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                );

            case 'area':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <AreaChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                            <XAxis dataKey="name" stroke="#a1a1aa" />
                            <YAxis stroke="#a1a1aa" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid #3f3f46',
                                    borderRadius: '0.375rem'
                                }}
                            />
                            <Legend />
                            {config.datasets.map(dataset => (
                                <Area
                                    key={dataset.id}
                                    type="monotone"
                                    dataKey={dataset.name}
                                    stroke={dataset.color}
                                    fill={dataset.color}
                                    fillOpacity={0.6}
                                    name={dataset.name}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                );

            case 'pie':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((_entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={config.datasets[0].color} opacity={1 - index * 0.1} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid #3f3f46',
                                    borderRadius: '0.375rem'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                );

            case 'composed':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <ComposedChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                            <XAxis dataKey="name" stroke="#a1a1aa" />
                            <YAxis stroke="#a1a1aa" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid #3f3f46',
                                    borderRadius: '0.375rem'
                                }}
                            />
                            <Legend />
                            {config.datasets.map((dataset, index) => {
                                if (index % 2 === 0) {
                                    return (
                                        <Bar
                                            key={dataset.id}
                                            dataKey={dataset.name}
                                            fill={dataset.color}
                                            name={dataset.name}
                                        />
                                    );
                                } else {
                                    return (
                                        <Line
                                            key={dataset.id}
                                            type="monotone"
                                            dataKey={dataset.name}
                                            stroke={dataset.color}
                                            strokeWidth={2}
                                            name={dataset.name}
                                        />
                                    );
                                }
                            })}
                        </ComposedChart>
                    </ResponsiveContainer>
                );

            default:
                return null;
        }
    };

    return (
        <div className={`${!isLoaded ? 'opacity-0 h-0' : 'opacity-100'}`}>
            <div className="bg-zinc-900 border-2 border-zinc-800 p-6 rounded-lg">
                {config.title && (
                    <h3 className="text-2xl font-black text-white mb-4 text-center">
                        {config.title}
                    </h3>
                )}
                {renderChart()}
            </div>
        </div>
    );
}