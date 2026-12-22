'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

/**
 * Icon luxury custom dropdown select (replaces native OS blue dropdowns).
 *
 * Props:
 * - value: current selected value
 * - onChange: (nextValue) => void
 * - options: Array<{ value: string, label: string } | string>
 * - placeholder?: string
 * - variant?: 'pill' | 'field' | 'compact'
 * - icon?: Lucide icon component (left side of trigger)
 * - searchable?: boolean (great for long lists like Indian states)
 * - align?: 'left' | 'right'
 * - className?: string
 * - ariaLabel?: string
 */
export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  variant = 'field',
  icon: Icon = null,
  searchable = false,
  align = 'left',
  className = '',
  ariaLabel,
  id,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);
  const searchRef = useRef(null);

  const normalized = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const selected = normalized.find((o) => String(o.value) === String(value));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return normalized;
    return normalized.filter((o) => o.label.toLowerCase().includes(q));
  }, [normalized, query, searchable]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    if (searchable) {
      setTimeout(() => searchRef.current?.focus(), 40);
    }
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, searchable]);

  const triggerStyles =
    variant === 'pill'
      ? `h-10 pl-3.5 pr-3 rounded-full border bg-white text-[12.5px] font-medium inline-flex items-center justify-between gap-2.5 transition-all ${
          open
            ? 'border-forest ring-2 ring-forest/10 text-forest'
            : 'border-[#d9dfd7] text-[#19221a] hover:border-forest/60'
        }`
      : variant === 'compact'
        ? `h-9 pl-3 pr-2.5 rounded-lg border bg-white text-xs font-medium inline-flex items-center justify-between gap-2 transition-all ${
            open
              ? 'border-forest ring-2 ring-forest/10 text-forest'
              : 'border-[#d6ddd4] text-[#19221a] hover:border-forest/50'
          }`
        : `w-full h-11 pl-3.5 pr-3 rounded-xl border bg-white text-[13.5px] flex items-center justify-between gap-2 transition-all ${
            open
              ? 'border-forest ring-2 ring-forest/10 text-[#111311]'
              : 'border-[#d6dcd4] text-[#111311] hover:border-[#aeb9aa]'
          }`;

  return (
    <div ref={rootRef} className={`relative ${variant === 'field' ? 'w-full' : 'inline-block'} ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        onClick={() => setOpen((prev) => !prev)}
        className={triggerStyles}
      >
        <span className="inline-flex items-center gap-2 min-w-0 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-[#5b655a] shrink-0" />}
          <span className={`truncate ${selected ? '' : 'text-[#8e968d]'}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#667065] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-forest' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-[80] mt-2 min-w-full ${
            variant === 'pill' ? 'min-w-[195px]' : 'w-full min-w-[180px]'
          } ${
            align === 'right' ? 'right-0' : 'left-0'
          } rounded-2xl bg-white border border-[#e0e6dd] shadow-[0_14px_38px_rgba(18,49,35,0.12)] overflow-hidden animate-modal-in`}
        >
          {searchable && (
            <div className="p-2 border-b border-[#edf1eb]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7f897e] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#f5f7f3] text-xs text-[#111311] placeholder:text-[#8c958b] focus:outline-none focus:ring-1 focus:ring-forest/30"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="px-3 py-2.5 text-xs text-[#7c857b] text-center">No options found</p>
            ) : (
              filtered.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-[12.5px] flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-forest text-white font-medium'
                        : 'text-[#242c24] hover:bg-[#f2f5f0] hover:text-forest'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-limepill shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
