'use client';

import { useState } from 'react';
import { Upload, Grid } from 'lucide-react';
import { uploadAdminImage } from '@/lib/adminApi';

const BUILTIN_ASSETS = [
  { label: 'Atelier Sage', url: '/images/cases/case-atelier-sage.svg' },
  { label: 'Forest Ombre', url: '/images/cases/case-forest-ombre.svg' },
  { label: 'Frosted Mint', url: '/images/cases/case-frosted-mint.svg' },
  { label: 'Glacier Slate', url: '/images/cases/case-glacier-slate.svg' },
  { label: 'Sandstone Cream', url: '/images/cases/case-sandstone-cream.svg' },
  { label: 'Obsidian Aramid', url: '/images/cases/case-obsidian-aramid.svg' },
  { label: 'Espresso Saddle', url: '/images/cases/case-espresso-saddle.svg' },
  { label: 'Botanical Bio', url: '/images/cases/case-botanical-bio.svg' },
  { label: 'Hero Case Left', url: '/images/cases/hero-case-left.svg' },
  { label: 'Hero Duo', url: '/images/cases/hero-duo.svg' },
  { label: 'Col Leather', url: '/images/cases/col-leather.svg' },
  { label: 'Col MagSafe', url: '/images/cases/col-magsafe.svg' },
  { label: 'Col Armor', url: '/images/cases/col-armor.svg' },
  { label: 'Palm Macro', url: '/images/hero-right.jpg' },
];

export default function ImageField({ label = 'Image', value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#3b433b]">{label}</label>
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-lg border border-[#d6ddd4] bg-[#eef2ec] overflow-hidden shrink-0 flex items-center justify-center p-1">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-contain" />
          ) : (
            <span className="text-[10px] text-[#7c847b]">None</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/cases/..."
            className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-forest"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#eef2ec] hover:bg-[#dfe7dc] text-[11.5px] font-medium text-[#123123] cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFile}
                className="sr-only"
                disabled={uploading}
              />
            </label>
            <button
              type="button"
              onClick={() => setShowLibrary((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#d6ddd4] hover:border-[#123123] text-[11.5px] font-medium text-[#3b433b] transition-colors"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>{showLibrary ? 'Hide Library' : 'Pick Studio Asset'}</span>
            </button>
          </div>
        </div>
      </div>

      {error && <p className="text-[11px] text-[#b94a3e]">{error}</p>}

      {showLibrary && (
        <div className="p-2.5 rounded-xl border border-[#d6ddd4] bg-[#f7f9f6] grid grid-cols-4 sm:grid-cols-7 gap-2">
          {BUILTIN_ASSETS.map((asset) => (
            <button
              key={asset.url}
              type="button"
              onClick={() => {
                onChange(asset.url);
                setShowLibrary(false);
              }}
              title={asset.label}
              className={`aspect-square rounded-lg p-1 border bg-white overflow-hidden transition-all ${
                value === asset.url
                  ? 'border-[#123123] ring-1 ring-[#123123]'
                  : 'border-[#dde3db] hover:border-[#7c8769]'
              }`}
            >
              <img src={asset.url} alt={asset.label} className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
