export interface CanvasMathTextOptions {
  color: string;
  font: string;
  align?: CanvasTextAlign;
  haloColor?: string;
}

interface TextSegment {
  text: string;
  script: 'normal' | 'sub' | 'sup';
}

function parseMathSegments(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /(_\{([^}]+)\}|_([A-Za-z0-9∥⊥]+)|\^\{([^}]+)\}|\^([A-Za-z0-9°+-]+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), script: 'normal' });
    }
    if (match[2] !== undefined || match[3] !== undefined) {
      segments.push({ text: match[2] ?? match[3], script: 'sub' });
    } else if (match[4] !== undefined || match[5] !== undefined) {
      segments.push({ text: match[4] ?? match[5], script: 'sup' });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), script: 'normal' });
  }

  return segments;
}

function makeScriptFont(baseFont: string, scale = 0.76): { font: string; baseSize: number } {
  const sizeMatch = baseFont.match(/(\d+(?:\.\d+)?)px/);
  const baseSize = sizeMatch ? parseFloat(sizeMatch[1]) : 12;
  const subSize = Math.max(8, Math.round(baseSize * scale * 10) / 10);
  const font = sizeMatch ? baseFont.replace(/(\d+(?:\.\d+)?)px/, `${subSize}px`) : baseFont;
  return { font, baseSize };
}

/**
 * Draws canvas text supporting _{sub} / _x and ^{sup} typographic subscripts/superscripts
 * with optional halo outline and alignment (left, center, right).
 */
export function drawMathCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: CanvasMathTextOptions
): void {
  const { color, font, align = 'left', haloColor } = options;
  const segments = parseMathSegments(text);
  const { font: scriptFont, baseSize } = makeScriptFont(font, 0.75);

  ctx.save();
  ctx.textAlign = 'left';

  // Measure total width for alignment
  let totalWidth = 0;
  const widths = segments.map((seg) => {
    ctx.font = seg.script === 'normal' ? font : scriptFont;
    const w = ctx.measureText(seg.text).width;
    totalWidth += w;
    return w;
  });

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right' || align === 'end') cursorX = x - totalWidth;

  const drawPass = (isHalo: boolean) => {
    let cx = cursorX;
    segments.forEach((seg, idx) => {
      ctx.font = seg.script === 'normal' ? font : scriptFont;
      const dy =
        seg.script === 'sub'
          ? baseSize * 0.26
          : seg.script === 'sup'
            ? -baseSize * 0.34
            : 0;
      if (isHalo && haloColor) {
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = haloColor;
        ctx.strokeText(seg.text, cx, y + dy);
      } else {
        ctx.fillStyle = color;
        ctx.fillText(seg.text, cx, y + dy);
      }
      cx += widths[idx];
    });
  };

  if (haloColor) drawPass(true);
  drawPass(false);
  ctx.restore();
}
