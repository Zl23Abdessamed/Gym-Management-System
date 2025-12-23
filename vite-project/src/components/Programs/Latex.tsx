import React from "react";
import Latex from "react-latex-next";

interface LatexRendererProps {
    latex: string;
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({ latex }) => {
    return (
        <div className="p-6 bg-zinc-900 border-2 border-zinc-800 rounded-none text-white">
            <Latex>{latex}</Latex>
        </div>
    );
};

