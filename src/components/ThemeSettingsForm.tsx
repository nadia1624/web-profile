'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Palette,
  RotateCcw,
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
  X,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_THEME_SETTINGS,
  THEME_PRESETS,
  buildThemeCss,
  isValidHexColor,
  type ThemeSettingsData,
} from '@/lib/theme';
import { resetThemeSettings, updateThemeSettings } from '@/actions/theme';

interface ThemeSettingsFormProps {
  initialTheme: ThemeSettingsData;
}

export default function ThemeSettingsForm({ initialTheme }: ThemeSettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [primaryColor, setPrimaryColor] = useState(initialTheme.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(initialTheme.secondaryColor);
  const [defaultMode, setDefaultMode] = useState<'dark' | 'light'>(initialTheme.defaultMode);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Live preview: update #custom-theme-vars in <head> as user picks colors
  useEffect(() => {
    const styleEl = document.getElementById('custom-theme-vars');
    if (!styleEl) return;
    if (isValidHexColor(primaryColor) && isValidHexColor(secondaryColor)) {
      styleEl.textContent = buildThemeCss({
        primaryColor,
        secondaryColor,
        defaultMode,
      });
    }
  }, [primaryColor, secondaryColor, defaultMode]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    if (!isValidHexColor(primaryColor) || !isValidHexColor(secondaryColor)) {
      setToast({ type: 'error', text: 'Format warna hex tidak valid (contoh: #8b5cf6).' });
      return;
    }

    startTransition(async () => {
      const result = await updateThemeSettings({
        primaryColor,
        secondaryColor,
        defaultMode,
      });

      if (result.success) {
        setToast({ type: 'success', text: 'Warna tema berhasil disimpan & diterapkan!' });
        router.refresh();
      } else {
        setToast({ type: 'error', text: result.error || 'Gagal menyimpan tema.' });
      }
    });
  };

  const handleReset = () => {
    setToast(null);
    setPrimaryColor(DEFAULT_THEME_SETTINGS.primaryColor);
    setSecondaryColor(DEFAULT_THEME_SETTINGS.secondaryColor);
    setDefaultMode(DEFAULT_THEME_SETTINGS.defaultMode);

    startTransition(async () => {
      const result = await resetThemeSettings();
      if (result.success) {
        setToast({ type: 'success', text: 'Tema dikembalikan ke pengaturan default.' });
        router.refresh();
      } else {
        setToast({ type: 'error', text: result.error || 'Gagal mereset tema.' });
      }
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="glass-panel p-6 sm:p-8 rounded-2xl border border-zinc-900 space-y-6"
    >
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 p-4 rounded-xl border shadow-xl animate-slide-up ${
            toast.type === 'success'
              ? 'border-emerald-500/20 bg-zinc-900 text-emerald-400'
              : 'border-red-500/20 bg-zinc-900 text-red-400'
          } text-sm`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-zinc-500 hover:text-white ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-900 pb-3">
        <h2 className="text-sm font-bold font-heading text-white flex items-center gap-2">
          <Palette className="w-4 h-4 text-purple-400" />
          Theme &amp; Appearance
        </h2>
        <span className="text-[11px] text-zinc-500">
          Berlaku di seluruh halaman publik &amp; panel admin (live preview aktif)
        </span>
      </div>

      {/* Presets */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          Preset Warna Tema
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {THEME_PRESETS.map((preset) => {
            const isActive =
              primaryColor.toLowerCase() === preset.primaryColor.toLowerCase() &&
              secondaryColor.toLowerCase() === preset.secondaryColor.toLowerCase();
            return (
              <button
                key={preset.name}
                type="button"
                disabled={isPending}
                onClick={() => {
                  setPrimaryColor(preset.primaryColor);
                  setSecondaryColor(preset.secondaryColor);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'border-purple-500 bg-purple-500/15 text-white'
                    : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <span className="flex items-center -space-x-1 shrink-0">
                  <span
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: preset.primaryColor }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: preset.secondaryColor }}
                  />
                </span>
                <span className="truncate">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Color Pickers + Default Mode */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Primary Color */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Primary Accent Color
          </label>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={isValidHexColor(primaryColor) ? primaryColor : '#8b5cf6'}
              onChange={(e) => setPrimaryColor(e.target.value)}
              disabled={isPending}
              className="w-11 h-10 p-1 rounded-xl bg-zinc-900/50 border border-zinc-800 cursor-pointer shrink-0"
              aria-label="Pick primary color"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              placeholder="#8b5cf6"
              maxLength={7}
              disabled={isPending}
              className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
            />
          </div>
        </div>

        {/* Secondary Glow Color */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Secondary Glow Color
          </label>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={isValidHexColor(secondaryColor) ? secondaryColor : '#ec4899'}
              onChange={(e) => setSecondaryColor(e.target.value)}
              disabled={isPending}
              className="w-11 h-10 p-1 rounded-xl bg-zinc-900/50 border border-zinc-800 cursor-pointer shrink-0"
              aria-label="Pick secondary glow color"
            />
            <input
              type="text"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              placeholder="#ec4899"
              maxLength={7}
              disabled={isPending}
              className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
            />
          </div>
        </div>

        {/* Default Mode */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Default Mode (Pengunjung Baru)
          </label>
          <div className="grid grid-cols-2 gap-2 h-10">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setDefaultMode('dark')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                defaultMode === 'dark'
                  ? 'border-purple-500 bg-purple-500/15 text-white'
                  : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setDefaultMode('light')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                defaultMode === 'light'
                  ? 'border-purple-500 bg-purple-500/15 text-white'
                  : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
          </div>
        </div>
      </div>

      {/* Live Preview Box */}
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-3 h-3" />
              Preview Badge
            </span>
            <span className="text-xs font-semibold text-white">Contoh Tampilan Komponen</span>
          </div>
          <p className="text-xs text-zinc-400">
            Tombol, tautan aktif, border fokus, dan efek glow akan mengikuti warna ini.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3.5 py-2 rounded-xl border border-purple-500/40 text-purple-400 text-xs font-semibold">
            Secondary
          </span>
          <span className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold shadow-lg shadow-purple-500/20">
            Primary CTA
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleReset}
          disabled={isPending}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Theme
        </button>
      </div>
    </form>
  );
}
