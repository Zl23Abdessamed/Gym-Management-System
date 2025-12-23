import React, { useEffect, useRef, useState } from "react";
import { createBlockSpec } from "@blocknote/core";
import { createRoot } from "react-dom/client";
import mermaid from "mermaid";
import { LatexRenderer } from "./Latex";
import BodyHighlighter from "./BodyHighlighter";
import Recharts from "./Recharts";
import Scheduler from "./Scheduler";
import type { UserRole } from '../../types/types';

const Mermaid = ({ chart }: { chart: string }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: "default",
    });

    if (ref.current) {
      mermaid.contentLoaded();
      setIsLoaded(true);
    }
  }, [chart]);

  return (
    <div className={`w-[90vw] h-[90vh] ${!isLoaded ? "invisible h-0" : ""}`}>
      <div ref={ref} className="mermaid">
        {chart}
      </div>
    </div>
  );
};

interface ExcelTableProps {
  data: string; 
}

const ExcelTable: React.FC<ExcelTableProps> = ({ data }) => {
  // Parse the JSON string back to array
  const parsedData = JSON.parse(data) as any[][];
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-zinc-800">
        <tbody className="bg-transparent divide-y divide-zinc-800">
          {parsedData.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-zinc-800/40">
              {row.map((cell, colIndex) => (
                <td key={colIndex} className="border border-zinc-800 px-4 py-3 text-sm text-zinc-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const ExcelBlock = createBlockSpec(
  {
    type: "excel",
    propSchema: {
      data: {
        default: "[]", 
      },
    },
    content: "none",
  },
  {
    render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(<ExcelTable data={block.props.data} />);
      return { dom };
    },
  }
);

interface WordDocumentProps {
  html: string;
}

const WordDocument: React.FC<WordDocumentProps> = ({ html }) => (
  <div className="prose max-w-none text-white bg-transparent" dangerouslySetInnerHTML={{ __html: html }} />
);

export const WordDocumentBlock = createBlockSpec(
  {
    type: "wordDocument",
    propSchema: {
      html: {
        default: "",
      },
    },
    content: "none",
  },
  {
    render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(<WordDocument html={block.props.html} />);
      return { dom };
    },
  }
);

export const LatexBlock = createBlockSpec(
  {
    type: "latex",
    propSchema: {
      latex: {
        default: "",
      },
    },
    content: "none",
  },
    {
      render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(<LatexRenderer latex={block.props.latex} />);
      return { dom };
    },
  }
);

export const MermaidBlock = createBlockSpec(
  {
    type: "mermaid",
    propSchema: {
      chart: {
        default: "",
      },
    },
    content: "none",
  },
  {
    render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(<Mermaid chart={block.props.chart} />);
      return { dom };
    },
  }
);

export const BodyHighlighterBlock = createBlockSpec(
  {
    type: "bodyHighlighter",
    propSchema: {
      role: {
        default: 'Coach',
      },
    },
    content: "none",
  },
  {
    render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(
        <div className="p-4">
          <BodyHighlighter role={block.props.role as UserRole} />
        </div>
      );
      return { dom };
    },
  }
);

export const RechartsBlock = createBlockSpec(
  {
    type: "recharts",
    propSchema: {
      config: {
        default: "",
      },
    },
    content: "none",
  },
  {
    render: (block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      let parsed: any;
      try {
        parsed = JSON.parse(block.props.config);
      } catch {
        parsed = { title: '', type: 'bar', datasets: [] };
      }
      root.render(
        <div className="p-4 bg-zinc-900 border-2 border-zinc-800 rounded-lg w-[70vw]">
          <Recharts config={parsed} />
        </div>
      );
      return { dom };
    },
  }
);

export const SchedulerBlock = createBlockSpec(
  {
    type: "scheduler",
    propSchema: {},
    content: "none",
  },
    {
    render: (_block, _) => {
      const dom = document.createElement("div");
      const root = createRoot(dom);
      root.render(
        <div className="p-4 bg-zinc-900 border-2 border-zinc-800 rounded-lg w-[70vw]">
          <Scheduler />
        </div>
      );
      return { dom };
    },
  }
);
