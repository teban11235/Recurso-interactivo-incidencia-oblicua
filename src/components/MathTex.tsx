import { Fragment, useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTexProps {
  math: string;
  block?: boolean;
  className?: string;
}

export function MathTex({ math, block = false, className = '' }: MathTexProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    try {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      containerRef.current.textContent = math;
    }
  }, [math, block]);

  return (
    <span
      ref={containerRef}
      className={`${block ? 'block overflow-x-auto py-1' : 'inline-block align-baseline'} ${className}`}
    />
  );
}

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders prose containing inline LaTeX delimited by $...$ via KaTeX.
 */
export function MathText({ text, className }: MathTextProps) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return <MathTex key={idx} math={part.slice(1, -1)} />;
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </span>
  );
}
