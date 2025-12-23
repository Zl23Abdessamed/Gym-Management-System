import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

export default function Mermaid({ chart }: { chart: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: "default"
    });

    if (ref.current) {
      mermaid.contentLoaded();
      setIsLoaded(true);
    };
  }, [chart]);

  return (
    <div className={`w-full overflow-x-auto ${!isLoaded ? "opacity-0 h-0" : "opacity-100"}`}>
      <div
        ref={ref}
        className="mermaid bg-zinc-900 border-2 border-zinc-800 p-4 min-h-50"
      >
        {chart}
      </div>
    </div>
  );
};