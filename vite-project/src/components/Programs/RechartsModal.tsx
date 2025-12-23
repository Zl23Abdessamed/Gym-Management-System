import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPlus, FaTrash } from 'react-icons/fa';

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

interface RechartsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (config: ChartConfig) => void;
}

const chartTypes = [
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'area', label: 'Area Chart' },
  { value: 'pie', label: 'Pie Chart' },
  { value: 'composed', label: 'Composed Chart' }
];

const defaultColors = [
  '#f97316', '#ef4444', '#8b5cf6', '#3b82f6', '#10b981',
  '#f59e0b', '#ec4899', '#6366f1', '#14b8a6', '#f43f5e'
];

const RechartsModal: React.FC<RechartsModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState<string>('');
  const [chartType, setChartType] = useState<ChartConfig['type']>('bar');
  const [datasets, setDatasets] = useState<Dataset[]>([
    { id: '1', name: 'Dataset 1', data: '', color: defaultColors[0] }
  ]);
  const [labels, setLabels] = useState<string>('');


  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const handleAddDataset = () => {
    const newId = (Math.max(...datasets.map(d => parseInt(d.id))) + 1).toString();
    const colorIndex = datasets.length % defaultColors.length;
    setDatasets([
      ...datasets,
      { id: newId, name: `Dataset ${newId}`, data: '', color: defaultColors[colorIndex] }
    ]);
  };

  const handleRemoveDataset = (id: string) => {
    if (datasets.length > 1) {
      setDatasets(datasets.filter(d => d.id !== id));
    }
  };

  const handleDatasetChange = (id: string, field: keyof Dataset, value: string) => {
    setDatasets(datasets.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const handleSubmit = () => {
    if (title.trim() && datasets.some(d => d.data.trim())) {
      let labelsArray: string[] = [];
      try {
        if (labels.trim()) {
          labelsArray = JSON.parse(labels);
        }
      } catch (error) {
        console.error('Error parsing labels:', error);
      }

      onSubmit({
        title,
        type: chartType,
        datasets,
        labels: labelsArray.length > 0 ? labelsArray : undefined
      });
      onClose();
      setTitle('');
      setChartType('bar');
      setDatasets([{ id: '1', name: 'Dataset 1', data: '', color: defaultColors[0] }]);
      setLabels('');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-zinc-900 border-4 border-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black text-white">
                    CREATE <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">CHART</span>
                  </h2>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="text-zinc-400 hover:text-white text-2xl"
                >
                  <FaTimes />
                </motion.button>
              </div>

              <div className="p-6">
                <div className="space-y-6">
                  <div>
                    <label className="block text-white font-bold mb-2">CHART TITLE</label>
                    <input
                      type="text"
                      placeholder="Enter chart title..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-2">CHART TYPE</label>
                    <select
                      value={chartType}
                      onChange={(e) => setChartType(e.target.value as ChartConfig['type'])}
                      className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      {chartTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-white font-bold">DATASETS</label>
                      <motion.button
                        onClick={handleAddDataset}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-2 bg-orange-500 text-black px-3 py-1 font-bold text-sm hover:bg-orange-600 transition-colors"
                      >
                        <FaPlus /> ADD DATASET
                      </motion.button>
                    </div>

                    <div>
                      <label className="block text-white font-bold mb-2">
                        X-AXIS LABELS (Optional)
                      </label>
                      <textarea
                        placeholder='Enter labels as JSON array, e.g., ["Jan", "Feb", "Mar", "Apr"]'
                        value={labels}
                        onChange={(e) => setLabels(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        rows={3}
                      />
                      <p className="text-zinc-400 text-sm mt-1">
                        Leave empty to use default labels (Point 1, Point 2, etc.)
                      </p>
                    </div>

                    <div className="space-y-4">
                      {datasets.map((dataset, index) => (
                        <div key={dataset.id} className="bg-zinc-800 p-4 rounded-md border border-zinc-700">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-white font-bold">Dataset {index + 1}</span>
                            {datasets.length > 1 && (
                              <motion.button
                                onClick={() => handleRemoveDataset(dataset.id)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                className="text-red-500 hover:text-red-400"
                              >
                                <FaTrash />
                              </motion.button>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div className="flex gap-3">
                              <input
                                type="text"
                                placeholder="Dataset name"
                                value={dataset.name}
                                onChange={(e) => handleDatasetChange(dataset.id, 'name', e.target.value)}
                                className="flex-1 px-3 py-2 bg-zinc-900 text-white rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                              />
                              <input
                                type="color"
                                value={dataset.color}
                                onChange={(e) => handleDatasetChange(dataset.id, 'color', e.target.value)}
                                className="w-12 h-10 bg-zinc-900 border border-zinc-600 rounded-md cursor-pointer"
                              />
                            </div>

                            <textarea
                              placeholder="Enter data as JSON array, e.g., [10, 20, 30, 40]"
                              value={dataset.data}
                              onChange={(e) => handleDatasetChange(dataset.id, 'data', e.target.value)}
                              className="w-full px-3 py-2 bg-zinc-900 text-white rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                              rows={3}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <motion.button
                      onClick={handleSubmit}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors"
                    >
                      CREATE CHART
                    </motion.button>

                    <motion.button
                      onClick={onClose}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="px-6 py-3 border-2 border-zinc-700 text-white font-black text-lg hover:bg-zinc-800 transition-colors"
                    >
                      CANCEL
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default RechartsModal;