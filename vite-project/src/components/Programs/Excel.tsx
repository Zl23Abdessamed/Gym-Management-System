import { useState, FormEvent, ChangeEvent } from "react";
import { FiLink, FiFileText } from 'react-icons/fi';
import * as XLSX from 'xlsx';


interface SpreadsheetContent {
    data: any[][];
    fileName: string;
    activeSheet: string;
    sheets: string[];
}
const Excel: React.FC = () => {
    const [url, setUrl] = useState<string>('');
    const [spreadsheetContent, setSpreadsheetContent] = useState<SpreadsheetContent | null>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [editedCells, setEditedCells] = useState<{ [key: string]: string }>({});

    const processExcelFile = async (arrayBuffer: ArrayBuffer, fileName: string): Promise<void> => {
        try {
            const data = new Uint8Array(arrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            
            const firstSheet = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheet];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            setSpreadsheetContent({
                data: jsonData as any[][],
                fileName: fileName,
                activeSheet: firstSheet,
                sheets: workbook.SheetNames
            });
        } catch (err) {
            setError('Failed to process Excel file. Please try again.');
        }
    };

    const handleUrlSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch file');
            const arrayBuffer = await response.arrayBuffer();
            const fileName = url.split('/').pop() || 'spreadsheet.xlsx';
            await processExcelFile(arrayBuffer, fileName);
        } catch (err) {
            setError('Failed to process the URL. Please check the URL and try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setError('');

        try {
            const arrayBuffer = await file.arrayBuffer();
            await processExcelFile(arrayBuffer, file.name);
        } catch (err) {
            setError('Failed to process the file. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
        setEditedCells({
            ...editedCells,
            [`${rowIndex}-${colIndex}`]: value
        });
    };

    const handleSheetChange = (sheetName: string) => {
        if (!spreadsheetContent) return;

        try {
            const workbook = XLSX.read(spreadsheetContent.data, { type: 'array' });
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            setSpreadsheetContent({
                ...spreadsheetContent,
                data: jsonData as any[][],
                activeSheet: sheetName
            });
        } catch (err) {
            setError('Failed to switch sheets. Please try again.');
        }
    };

    const formatCellContent = (content: any): string => {
        if (content === null || content === undefined) return '';
        if (typeof content === 'number') return content.toString();
        return content;
    };

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-6xl mx-auto bg-zinc-900 border-2 border-zinc-800 p-6 rounded-none">
                <div className="space-y-6">
                    <div className="space-y-4">
                        <form onSubmit={handleUrlSubmit} className="flex gap-2">
                            <input
                                type="url"
                                placeholder="Enter Excel file URL"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className="flex-1 px-3 py-2 bg-zinc-800 text-white rounded border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 bg-orange-500 text-black rounded hover:bg-orange-600 disabled:bg-orange-300"
                            >
                                <FiLink className="inline mr-2" />
                                Load URL
                            </button>
                        </form>

                        <div>
                            <input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleFileUpload}
                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded border border-zinc-700"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{error}</div>
                    )}

                    {loading ? (
                        <div className="text-center py-10 text-zinc-300">Loading spreadsheet...</div>
                    ) : spreadsheetContent ? (
                        <div className="border border-zinc-800 rounded-lg">
                            <div className="bg-black px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
                                <h3 className="font-medium flex items-center text-white">
                                    <FiFileText className="mr-2" />
                                    {spreadsheetContent.fileName}
                                </h3>
                                {spreadsheetContent.sheets.length > 1 && (
                                    <select
                                        value={spreadsheetContent.activeSheet}
                                        onChange={(e) => handleSheetChange(e.target.value)}
                                        className="ml-4 px-2 py-1 border border-zinc-700 rounded bg-zinc-800 text-white"
                                    >
                                        {spreadsheetContent.sheets.map(sheet => (
                                            <option key={sheet} value={sheet}>{sheet}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <div className="inline-block min-w-full align-middle">
                                    <div className="overflow-hidden">
                                        <table className="min-w-full divide-y divide-zinc-800">
                                            <tbody className="bg-transparent divide-y divide-zinc-800">
                                                {spreadsheetContent.data.map((row, rowIndex) => (
                                                    <tr key={rowIndex} className="hover:bg-zinc-800/40">
                                                        {row.map((cell: any, colIndex: number) => (
                                                            <td
                                                                key={colIndex}
                                                                className="border border-zinc-800 px-4 py-3 text-sm text-zinc-300"
                                                            >
                                                                <input
                                                                    type="text"
                                                                    value={
                                                                        editedCells[`${rowIndex}-${colIndex}`] !== undefined
                                                                            ? editedCells[`${rowIndex}-${colIndex}`]
                                                                            : formatCellContent(cell)
                                                                    }
                                                                    onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                                                                    className="w-full min-w-30 px-4 py-3 text-sm bg-transparent text-zinc-300 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                                                    style={{
                                                                        fontFamily: 'Arial, sans-serif'
                                                                    }}
                                                                />
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-zinc-400">Load an Excel file to begin editing</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Excel;