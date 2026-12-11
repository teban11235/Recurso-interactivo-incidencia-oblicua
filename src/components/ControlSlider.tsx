import React from 'react';

interface ControlSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  decimals?: number;
  onChange: (val: number) => void;
  markerValue?: number | null;
  markerLabel?: string;
  hint?: string;
}

export function ControlSlider({
  id,
  label,
  value,
  min,
  max,
  step = 0.1,
  unit = '',
  decimals = 1,
  onChange,
  markerValue = null,
  markerLabel,
  hint,
}: ControlSliderProps) {
  const markerPct =
    markerValue !== null && markerValue >= min && markerValue <= max
      ? ((markerValue - min) / (max - min)) * 100
      : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <span className="font-mono text-sm font-semibold tabular-nums text-[#003F6E]">
          {value.toFixed(decimals)}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      <div className="relative pt-1 pb-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onChange(parseFloat(e.target.value))
          }
          className="sci-slider"
        />
        {markerPct !== null && (
          <div
            className="pointer-events-none absolute top-0 flex flex-col items-center"
            style={{ left: `${markerPct}%`, transform: 'translateX(-50%)' }}
          >
            <div className="h-3.5 w-0.5 bg-[#D99B00]" />
            {markerLabel && (
              <span className="mt-2 whitespace-nowrap font-mono text-[11px] font-medium text-[#9A6E00]">
                {markerLabel}
              </span>
            )}
          </div>
        )}
      </div>

      {hint && <p className="text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}
