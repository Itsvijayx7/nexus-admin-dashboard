import { useState } from 'react';
import { Calendar, Check, ChevronDown } from 'lucide-react';
import { Dropdown } from './Dropdown';
import { Button } from './Button';
import { DATE_RANGE_PRESETS } from '../../data/mockAnalytics';
import { cn, formatDate } from '../../utils/formatters';

export function DateRangePicker({ value, onChange, align = 'right', className = '' }) {
  const [open, setOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value?.startDate || '');
  const [customEnd, setCustomEnd] = useState(value?.endDate || '');

  const activePreset = DATE_RANGE_PRESETS.find((p) => p.id === value?.preset);
  const displayLabel =
    value?.preset === 'custom' && value?.startDate && value?.endDate
      ? `${formatDate(value.startDate, 'MMM d')} – ${formatDate(value.endDate, 'MMM d')}`
      : activePreset?.label || 'Last 30 days';

  const handleApplyCustom = () => {
    if (!customStart || !customEnd) return;
    onChange({
      preset: 'custom',
      startDate: customStart <= customEnd ? customStart : customEnd,
      endDate: customStart <= customEnd ? customEnd : customStart,
    });
    setOpen(false);
  };

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      align={align}
      widthClass="w-72"
      className={className}
      trigger={
        <button
          type="button"
          aria-label="Select date range"
          className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 text-xs font-medium text-text-primary shadow-xs transition-colors hover:bg-bg-subtle cursor-pointer"
        >
          <Calendar className="h-3.5 w-3.5 text-text-muted shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{displayLabel}</span>
          <ChevronDown className="h-3.5 w-3.5 text-text-muted shrink-0" aria-hidden="true" />
        </button>
      }
    >
      <div className="space-y-2 p-1.5">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Quick ranges
        </p>
        <div className="space-y-0.5">
          {DATE_RANGE_PRESETS.map((preset) => {
            const isSelected = value?.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChange({ preset: preset.id, startDate: null, endDate: null });
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-primary-soft font-medium text-primary'
                    : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
                )}
              >
                <span>{preset.label}</span>
                {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
              </button>
            );
          })}
        </div>

        <div className="border-t border-border pt-2.5 space-y-2">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Custom range
          </p>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="block text-[11px] text-text-muted">From</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-8 w-full rounded-[var(--radius-sm)] border border-border bg-bg-surface px-2 text-xs text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] text-text-muted">To</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-8 w-full rounded-[var(--radius-sm)] border border-border bg-bg-surface px-2 text-xs text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <Button
            size="sm"
            variant="primary"
            className="w-full"
            disabled={!customStart || !customEnd}
            onClick={handleApplyCustom}
          >
            Apply custom range
          </Button>
        </div>
      </div>
    </Dropdown>
  );
}
