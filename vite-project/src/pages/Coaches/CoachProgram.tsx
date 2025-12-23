import {
    Block,
    BlockNoteSchema,
    defaultBlockSpecs,
} from '@blocknote/core';
import { BlockNoteView } from '@blocknote/mantine';
import {
    SuggestionMenuController,
    getDefaultReactSlashMenuItems,
    useCreateBlockNote,
} from '@blocknote/react';
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";
import { useParams } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { coachProgramRoute } from '../../components/routes/routes';
import { useEffect, useState } from 'react';
import { useQueryClient, useQuery, useMutation } from '@tanstack/react-query';
import { userApi } from '../../utils/user';
import { User } from '../../types/user';
import { programApi } from '../../utils/program';
import { ProgramResponseDto } from '../../types/program';
import ExcelModal from '../../components/Programs/ExcelModal';
import LatexModal from '../../components/Programs/LatexModal';
import MermaidModal from '../../components/Programs/MermaidModal';
import RechartsModal from '../../components/Programs/RechartsModal';
import { filterSuggestionItems } from '@blocknote/core/extensions';
import { FaRegFileWord, FaRegFileExcel, FaSquareRootAlt } from 'react-icons/fa';
import { MermaidBlock, WordDocumentBlock, ExcelBlock, LatexBlock, BodyHighlighterBlock, RechartsBlock, SchedulerBlock } from '../../components/Programs/EditorBlocks';
import { FaCalendarAlt } from 'react-icons/fa';
import { BsDiagram3 } from "react-icons/bs";
import WordModal from '../../components/Programs/WordModal';
import { GiMuscleUp } from "react-icons/gi";
import { FaChartBar } from "react-icons/fa";

const insertOrUpdateBlock = (editor: any, blockData: any) => {
    const currentBlock = editor.getTextCursorPosition().block;
    editor.insertBlocks([blockData], currentBlock, "after");
    editor.setTextCursorPosition(editor.getTextCursorPosition().nextBlock);
};

const CoachProgram = () => {
    const { programId } = useParams({ from: coachProgramRoute.id });
    const queryClient = useQueryClient();
    const [isSaving, setIsSaving] = useState(false);
    const [isMermaidModalOpen, setIsMermaidModalOpen] = useState(false);
    const [isWordDocumentModalOpen, setIsWordDocumentModalOpen] = useState(false);
    const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
    const [isLatexModalOpen, setIsLatexModalOpen] = useState(false);
    const [isRechartsModalOpen, setIsRechartsModalOpen] = useState(false);
    const { data: user } = useQuery<User>({
        queryKey: ['me'],
        queryFn: userApi.getCurrentUser,
        placeholderData: () => queryClient.getQueryData<User>(['me']),
        staleTime: 5 * 60 * 1000,
    });

    const gymId = user?.gymId;

    const { data: program, isLoading, error } = useQuery<ProgramResponseDto>({
        queryKey: ['program', programId, gymId],
        queryFn: () => programApi.getById(programId, gymId!),
        enabled: !!gymId && !!programId,
    });

    const updateMutation = useMutation({
        mutationFn: (schema: string) =>
            programApi.update(programId, gymId!, { schema }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['program', programId, gymId] });
        },
        onError: (error: any) => {
            console.log(error);
        },
        onSettled: () => {
            setIsSaving(false);
        },
    });

    const schema = BlockNoteSchema.create({
        blockSpecs: {
            ...defaultBlockSpecs,
            mermaid: MermaidBlock(),
            wordDocument: WordDocumentBlock(),
            excel: ExcelBlock(),
            latex: LatexBlock(),
            bodyHighlighter: BodyHighlighterBlock(),
            recharts: RechartsBlock(),
            scheduler: SchedulerBlock(),
        },
    });

    const getInitialContent = (): Block[] | undefined => {
        if (!program?.schema || program.schema === '{}' || program.schema === '') {
            return undefined;
        }

        try {
            return JSON.parse(program.schema);
        } catch (e) {
            console.error('Failed to parse program schema:', e);
            return undefined;
        }
    };

    const editor = useCreateBlockNote({
        schema,
    });

    // Update editor content when program data loads
    useEffect(() => {
        if (program && editor) {
            const content = getInitialContent();
            if (content) {
                editor.replaceBlocks(editor.document, content);
            }
        }
    }, [program?.schema, editor]);

    const handleSave = async () => {
        setIsSaving(true);
        const blocks = editor.document;
        const schemaJson = JSON.stringify(blocks);
        updateMutation.mutate(schemaJson);
    };

    const handleInsertWordDocument = (html: string) => {
        insertOrUpdateBlock(editor, {
            type: "wordDocument",
            props: {
                html,
            },
        });
    };

    const handleInsertMermaid = (chart: string) => {
        insertOrUpdateBlock(editor, {
            type: "mermaid",
            props: {
                chart,
            },
        });
    };

    const handleInsertExcel = (data: any[][]) => {
        insertOrUpdateBlock(editor, {
            type: "excel",
            props: {
                data: JSON.stringify(data),
            },
        });
    };

    const handleInsertLatex = (latex: string) => {
        insertOrUpdateBlock(editor, {
            type: "latex",
            props: {
                latex,
            },
        });
    };

    const insertMermaid = {
        title: "Add Mermaid Chart",
        onItemClick: () => setIsMermaidModalOpen(true),
        aliases: ["mermaid", "chart", "diagram"],
        group: "Media",
        icon: <BsDiagram3 className='size-5' />,
    };

    const insertWordDocument = {
        title: "Add Word Document",
        onItemClick: () => setIsWordDocumentModalOpen(true),
        aliases: ["word", "document", "doc"],
        group: "Media",
        icon: <FaRegFileWord className='size-5' />,
    };

    const insertExcel = {
        title: "Add Excel Spreadsheet",
        onItemClick: () => setIsExcelModalOpen(true),
        aliases: ["excel", "spreadsheet", "table"],
        group: "Media",
        icon: <FaRegFileExcel className='size-5' />,
    };

    const insertLatex = {
        title: "Add LaTeX",
        onItemClick: () => setIsLatexModalOpen(true),
        aliases: ["latex", "math", "equation"],
        group: "Media",
        icon: <FaSquareRootAlt className='size-5' />,
    };

    const insertRecharts = {
        title: "Add Chart",
        onItemClick: () => setIsRechartsModalOpen(true),
        aliases: ["chart", "recharts", "graph"],
        group: "Media",
        icon: <FaChartBar className='size-5' />,
    };

    const insertBodyHighlighter = {
        title: "Add Body Highlighter",
        onItemClick: () => insertOrUpdateBlock(editor, { type: 'bodyHighlighter', props: { role: 'Coach' } }),
        aliases: ["body", "highlighter", "muscles"],
        group: "Media",
        icon: <GiMuscleUp className='size-5' />,
    };

    const insertScheduler = {
        title: "Add Scheduler",
        onItemClick: () => insertOrUpdateBlock(editor, { type: 'scheduler' }),
        aliases: ["scheduler", "calendar", "events"],
        group: "Media",
        icon: <FaCalendarAlt className='size-5' />,
    };

    return (
        <div className="min-h-screen h-fit bg-zinc-950 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-black mb-2">
                            <span className="text-white">{program?.title || 'PROGRAM'}</span>
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">{' '}DETAILS</span>
                        </h1>
                        <p className="text-zinc-400 text-lg">{program?.createdAt ? `Created ${new Date(program.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}` : ''}</p>
                        <p className="text-zinc-400 text-sm mt-1">Coach: <span className="text-white font-bold">{program?.coachName}</span> | Gym: <span className="text-white font-bold">{program?.gymName}</span></p>
                    </motion.div>

                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSave}
                        disabled={isSaving || updateMutation.isPending}
                        className="bg-orange-500 text-black px-6 py-4 font-black text-lg flex items-center gap-3 hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving || updateMutation.isPending ? 'SAVING...' : 'SAVE'}
                    </motion.button>
                </div>

                <div>
                    {isLoading ? (
                        <div className="bg-zinc-900 border-2 border-zinc-800 p-20 text-center">
                            <div className="inline-block w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
                            <p className="text-zinc-400 text-lg font-bold">Loading program...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/20 border-2 border-red-500 p-6 text-red-500 font-bold">Error loading program: {(error as any)?.message || 'Unknown error'}</div>
                    ) : (
                        <div className="bg-zinc-900 border-2 border-zinc-800 p-6">
                            <BlockNoteView editor={editor} slashMenu={false} className="w-full h-fit pb-28">
                                <SuggestionMenuController
                                    triggerCharacter="/"
                                    getItems={async (query) =>
                                        filterSuggestionItems(
                                            [...getDefaultReactSlashMenuItems(editor), insertMermaid, insertWordDocument, insertExcel, insertLatex, insertBodyHighlighter, insertRecharts, insertScheduler],
                                            query
                                        )
                                    }
                                />
                            </BlockNoteView>

                            <MermaidModal
                                isOpen={isMermaidModalOpen}
                                onClose={() => setIsMermaidModalOpen(false)}
                                onSubmit={handleInsertMermaid}
                            />
                            <WordModal
                                isOpen={isWordDocumentModalOpen}
                                onClose={() => setIsWordDocumentModalOpen(false)}
                                onSubmit={handleInsertWordDocument}
                            />
                            <ExcelModal
                                isOpen={isExcelModalOpen}
                                onClose={() => setIsExcelModalOpen(false)}
                                onSubmit={handleInsertExcel}
                            />
                            <LatexModal
                                isOpen={isLatexModalOpen}
                                onClose={() => setIsLatexModalOpen(false)}
                                onSubmit={handleInsertLatex}
                            />
                            <RechartsModal
                                isOpen={isRechartsModalOpen}
                                onClose={() => setIsRechartsModalOpen(false)}
                                onSubmit={(config) => {
                                    insertOrUpdateBlock(editor, {
                                        type: 'recharts',
                                        props: { config: JSON.stringify(config) },
                                    });
                                    setIsRechartsModalOpen(false);
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CoachProgram;