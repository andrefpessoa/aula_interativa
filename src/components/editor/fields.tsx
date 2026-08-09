import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-[11px] font-bold uppercase tracking-wide text-text-secondary mb-1.5">{children}</div>
);

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <div className="text-[11px] font-bold uppercase tracking-wide text-accent-primary mb-2.5 pb-1.5 border-b border-border-subtle">
      {title}
    </div>
    {children}
  </div>
);

const inputClasses =
  'w-full box-border px-2.5 py-2 rounded-md border border-border-subtle bg-bg-surface text-[13px] text-text-primary outline-none focus:ring-2 focus:ring-accent-glow';

export const TextInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder, className }) => (
  <input
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className={`${inputClasses} ${className || ''}`}
  />
);

export const NumberInput: React.FC<{
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}> = ({ value, onChange, min, max }) => (
  <input
    type="number"
    value={value}
    min={min}
    max={max}
    onChange={(e) => onChange(Number(e.target.value))}
    className={inputClasses}
  />
);

export const TextArea: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}> = ({ value, onChange, placeholder, rows = 3 }) => (
  <textarea
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    rows={rows}
    className={`${inputClasses} resize-y leading-relaxed`}
  />
);

export const Field: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({
  label,
  children,
  className,
}) => (
  <div className={`mb-4 ${className || ''}`}>
    <FieldLabel>{label}</FieldLabel>
    {children}
  </div>
);

export const Toggle: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void }> = ({
  label,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between mb-4">
    <span className="text-[13px] text-text-primary">{label}</span>
    <button
      onClick={() => onChange(!checked)}
      className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors shrink-0 ${
        checked ? 'bg-accent-primary' : 'bg-border-subtle'
      }`}
    >
      <div
        className={`w-3.5 h-3.5 rounded-full bg-text-on-accent absolute top-[3px] transition-all ${
          checked ? 'left-[18px]' : 'left-[3px]'
        }`}
      />
    </button>
  </div>
);

// Generic add/remove list editor shared by topics, quadrants, parts, steps, and
// widget options — each caller supplies how to render one item and how to make a
// blank one; this owns the add/remove/replace mechanics.
export function ArrayEditor<T>({
  items,
  onChange,
  renderItem,
  newItem,
  minItems = 1,
  addLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number, setItem: (value: T) => void) => React.ReactNode;
  newItem: () => T;
  minItems?: number;
  addLabel: string;
}) {
  const setItem = (i: number, value: T) => onChange(items.map((it, j) => (j === i ? value : it)));
  const removeItem = (i: number) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="space-y-2.5">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex-1 min-w-0">{renderItem(item, i, (v) => setItem(i, v))}</div>
          {items.length > minItems && (
            <button
              type="button"
              onClick={() => removeItem(i)}
              title="Remover"
              className="shrink-0 mt-2 text-text-secondary hover:text-accent-alert cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, newItem()])}
        className="flex items-center gap-1.5 text-xs font-semibold text-accent-primary hover:brightness-110 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" /> {addLabel}
      </button>
    </div>
  );
}
