import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaEdit, FaTrash, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import type { ColumnDefinition } from '../../types/types';

interface GenericTableProps<T> {
  data: T[];
  columns: ColumnDefinition<T>[];
  onUpdate?: (row: T) => void;
  onDelete?: (row: T) => void;
  itemsPerPage?: number;
  searchableFields?: (keyof T)[];
}


type SortDirection = 'asc' | 'desc' | null;

function GenericTable<T extends Record<string, any>>({
  data,
  columns,
  onUpdate,
  onDelete,
  itemsPerPage = 10,
  searchableFields,
}: GenericTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof T | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Filtering logic
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;

    return data.filter((row) => {
      const fieldsToSearch = searchableFields || Object.keys(row) as (keyof T)[];
      return fieldsToSearch.some((field) => {
        const value = row[field];
        if (value == null) return false;
        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      });
    });
  }, [data, searchTerm, searchableFields]);

  // Sorting logic
  const sortedData = useMemo(() => {
    if (!sortField || !sortDirection) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let comparison = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortField, sortDirection]);

  // Pagination logic
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedData, currentPage, itemsPerPage]);

  // Handle sort
  const handleSort = (field: keyof T) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortDirection(null);
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field: keyof T) => {
    if (sortField !== field) return <FaSort className="text-zinc-600" />;
    if (sortDirection === 'asc') return <FaSortUp className="text-orange-500" />;
    return <FaSortDown className="text-orange-500" />;
  };

  // Reset to first page when search/filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortField, sortDirection]);

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-xl" />
            <input
              type="text"
              placeholder="Search across all fields..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border-2 border-zinc-800 text-white pl-12 pr-4 py-4 text-lg focus:border-orange-500 focus:outline-none transition-colors"
            />
          </div>
        </motion.div>

        {/* Table Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 border-2 border-zinc-800 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black border-b-2 border-zinc-800">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={String(column.key)}
                      className="px-6 py-4 text-left"
                    >
                      {column.sortable !== false ? (
                        <button
                          onClick={() => handleSort(column.key)}
                          className="flex items-center gap-2 font-black text-sm uppercase tracking-wider text-zinc-300 hover:text-orange-500 transition-colors group"
                        >
                          <span>{column.label}</span>
                          {getSortIcon(column.key)}
                        </button>
                      ) : (
                        <span className="font-black text-sm uppercase tracking-wider text-zinc-300">
                          {column.label}
                        </span>
                      )}
                    </th>
                  ))}
                  <th className="px-6 py-4 text-left">
                    <span className="font-black text-sm uppercase tracking-wider text-zinc-300">
                      Actions
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-6 py-12 text-center text-zinc-500 text-lg"
                    >
                      No data found
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, idx) => (
                    <motion.tr
                      key={idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors"
                    >
                      {columns.map((column) => (
                        <td key={String(column.key)} className="px-6 py-4 text-zinc-300">
                          {column.render
                            ? column.render(row[column.key], row)
                            : String(row[column.key] ?? '')}
                        </td>
                      ))}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {onUpdate && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onUpdate(row)}
                              className="bg-orange-500 text-black p-2 hover:bg-orange-600 transition-colors"
                              title="Update"
                            >
                              <FaEdit className="text-lg" />
                            </motion.button>
                          )}
                          {onDelete && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onDelete(row)}
                              className="bg-red-500 text-white p-2 hover:bg-red-600 transition-colors"
                              title="Delete"
                            >
                              <FaTrash className="text-lg" />
                            </motion.button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-black border-t-2 border-zinc-800">
              <div className="text-zinc-400 text-sm">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, sortedData.length)} of{' '}
                {sortedData.length} results
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="bg-zinc-800 text-white p-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-500 transition-colors"
                >
                  <FaChevronLeft />
                </motion.button>
                
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <motion.button
                      key={page}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 font-bold transition-colors ${
                        currentPage === page
                          ? 'bg-orange-500 text-black'
                          : 'bg-zinc-800 text-white hover:bg-zinc-700'
                      }`}
                    >
                      {page}
                    </motion.button>
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="bg-zinc-800 text-white p-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-500 transition-colors"
                >
                  <FaChevronRight />
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
export default GenericTable;