"use client"

import React, { useState, ChangeEvent } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { FiFileText } from "react-icons/fi";
import * as XLSX from "xlsx";

interface ExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any[][]) => void;
}

const ExcelModal: React.FC<ExcelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const processExcelFile = async (arrayBuffer: ArrayBuffer): Promise<any[][]> => {
    try {
      const data = new Uint8Array(arrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheet];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      return jsonData as any[][];
    } catch (err) {
      throw new Error("Failed to process Excel file.");
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError("");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const data = await processExcelFile(arrayBuffer);
      onSubmit(data);
      onClose();
    } catch (err) {
      setError("Failed to process the file. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />

          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border-4 border-white w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="bg-black border-b-4 border-white p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black text-white"><FiFileText className="inline mr-2"/>UPLOAD EXCEL</h2>
                </div>
                <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.95 }} onClick={onClose} className="text-zinc-400 hover:text-white text-2xl"><FaTimes /></motion.button>
              </div>

              <div className="p-6 space-y-4">
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    disabled={loading}
                    className="w-full px-3 py-2 bg-zinc-800 text-white rounded-md border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                {loading && (
                  <div className="mt-4 text-center text-zinc-400">Processing file...</div>
                )}

                {error && (
                  <div className="mt-4 bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{error}</div>
                )}

                <div className="flex gap-4 pt-4">
                  <motion.button onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 bg-orange-500 text-black px-6 py-3 font-black text-lg hover:bg-orange-600 transition-colors">CANCEL</motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ExcelModal;