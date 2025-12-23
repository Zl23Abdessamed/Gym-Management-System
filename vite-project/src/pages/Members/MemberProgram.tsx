import {
    Block,
    BlockNoteSchema,
    defaultBlockSpecs,
} from '@blocknote/core';
import { BlockNoteView } from '@blocknote/mantine';
import {
    useCreateBlockNote,
} from '@blocknote/react';
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";
import { useParams } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { memberProgramRoute } from '../../components/routes/routes';
import { useEffect} from 'react';
import { useQueryClient, useQuery} from '@tanstack/react-query';
import { userApi } from '../../utils/user';
import { User } from '../../types/user';
import { programApi } from '../../utils/program';
import { ProgramResponseDto } from '../../types/program';
import { MermaidBlock, WordDocumentBlock, ExcelBlock, LatexBlock, BodyHighlighterBlock, RechartsBlock } from '../../components/Programs/EditorBlocks';



const MemberProgram = () => {
    const { programId } = useParams({ from: memberProgramRoute.id });
    const queryClient = useQueryClient();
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

    const schema = BlockNoteSchema.create({
        blockSpecs: {
            ...defaultBlockSpecs,
            mermaid: MermaidBlock(),
            wordDocument: WordDocumentBlock(),
            excel: ExcelBlock(),
            latex: LatexBlock(),
            bodyHighlighter: BodyHighlighterBlock(),
            recharts: RechartsBlock(),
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
                            <BlockNoteView editor={editor} slashMenu={false} editable={false} className="w-full h-fit pb-28">
                            </BlockNoteView>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MemberProgram;