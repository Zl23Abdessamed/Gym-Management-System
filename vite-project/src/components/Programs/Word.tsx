
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { FiLink, FiFileText } from 'react-icons/fi';
import mammoth from 'mammoth';

interface DocumentContent {
    html: string;
    fileName: string;
}

const WordProcessor: React.FC = () => {
    const [url, setUrl] = useState<string>('');
    const [documentContent, setDocumentContent] = useState<DocumentContent | null>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const processWordDocument = async (arrayBuffer: ArrayBuffer, fileName: string): Promise<void> => {
        try {
            const result = await mammoth.convertToHtml({ arrayBuffer });
            setDocumentContent({
                html: result.value,
                fileName: fileName
            });
        } catch (err) {
            setError('Failed to process Word document. Please try again.');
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
            const fileName = url.split('/').pop() || 'document.docx';
            await processWordDocument(arrayBuffer, fileName);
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
            await processWordDocument(arrayBuffer, file.name);
        } catch (err) {
            setError('Failed to process the file. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleContentChange = (e: ChangeEvent<HTMLDivElement>) => {
        const content = e.currentTarget.innerHTML;
        setDocumentContent(prev => prev ? { ...prev, html: content } : null);
    };

    return (
        <div className="min-h-screen bg-zinc-950 p-8">
            <div className="max-w-4xl mx-auto bg-zinc-900 border-2 border-zinc-800 p-6 rounded-none">
                <div className="space-y-6">
                    {/* File Input Controls */}
                    <div className="space-y-4">
                        <form onSubmit={handleUrlSubmit} className="flex gap-2">
                            <input
                                type="url"
                                placeholder="Enter Word document URL"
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
                                accept=".doc,.docx"
                                onChange={handleFileUpload}
                                className="w-full px-3 py-2 bg-zinc-800 text-white rounded border border-zinc-700"
                            />
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="bg-red-500/20 border-2 border-red-500 p-4 text-red-500 font-bold">{error}</div>
                    )}

                    {/* Document Editor */}
                    {loading ? (
                        <div className="text-center py-10 text-zinc-300">Loading document...</div>
                    ) : documentContent ? (
                        <div className="border border-zinc-800 rounded-lg">
                            <div className="bg-black px-4 py-2 border-b border-zinc-800">
                                <h3 className="font-medium flex items-center text-white">
                                    <FiFileText className="mr-2" />
                                    {documentContent.fileName}
                                </h3>
                            </div>
                            <div
                                contentEditable={"false"}
                                className="p-6 min-h-125 prose max-w-none focus:outline-none text-white"
                                dangerouslySetInnerHTML={{ __html: documentContent.html }}
                                onInput={handleContentChange}
                                suppressContentEditableWarning={true}
                                style={{
                                    fontFamily: 'Calibri, sans-serif',
                                    fontSize: '12pt',
                                    lineHeight: '1.5',
                                }}
                            />
                        </div>
                    ) : (
                        <div className="text-center py-10 text-zinc-400">Load a Word document to begin editing</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WordProcessor;