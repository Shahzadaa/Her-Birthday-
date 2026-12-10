import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Maximize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
  Upload,
} from 'lucide-react';
import { DEFAULT_DESIGN } from '../../config/defaultConfig';
import { buildStandaloneBirthdayHtml } from '../../export/exportStandaloneHtml';
import {
  BackupPayload,
  BirthdayConfig,
  DesignSettings,
  StoredAudioRecord,
  StoredImageRecord,
} from '../../types/birthday';
import { BirthdayExperience } from '../birthday/BirthdayExperience';

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#F2C6D8] bg-[#FFFBFD] text-sm text-[#694657] focus:outline-none focus:ring-2 focus:ring-[#B85F83]';
const labelClass = 'block text-xs font-semibold text-[#694657] mb-1.5';

const COLOR_FIELDS: Array<{ key: keyof DesignSettings; label: string }> = [
  { key: 'bgMain', label: 'Main Background' },
  { key: 'pinkBaby', label: 'Primary Baby Pink' },
  { key: 'pinkBlush', label: 'Soft Blush' },
  { key: 'pinkRose', label: 'Accent Rose Pink' },
  { key: 'pinkDusty', label: 'Dusty Rose' },
  { key: 'pinkDark', label: 'Deep Rose CTA' },
  { key: 'textMain', label: 'Main Text Colour' },
  { key: 'textSecondary', label: 'Secondary Text' },
  { key: 'cardBg', label: 'Card Surface' },
];

export const DesignEditorPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const d = config.design;

  const updateDesign = <K extends keyof DesignSettings>(
    key: K,
    value: DesignSettings[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      design: { ...prev.design, [key]: value },
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#694657]">
              Design &amp; Colours
            </h2>
            <p className="text-sm text-[#8A6174] mt-1">
              Customize the baby-pink palette, fonts, roundedness, and motion speed.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({ ...prev, design: { ...DEFAULT_DESIGN } }))
            }
            className="min-h-[40px] px-4 py-2 rounded-xl border border-[#EFA7C1] bg-[#FFF5F8] hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reset to Default Baby-Pink</span>
          </button>
        </div>

        {/* Colour Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map(({ key, label }) => {
            const val = d[key] as string;
            return (
              <div
                key={key}
                className="p-3.5 rounded-xl border border-[#F5D0E0] bg-[#FFFBFD] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#694657] truncate">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => updateDesign(key, e.target.value as DesignSettings[typeof key])}
                    className="mt-1 w-24 text-xs font-mono text-[#8A6174] bg-transparent border-b border-[#F2C6D8] focus:outline-none"
                  />
                </div>
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#F8C8DC'}
                  onChange={(e) => updateDesign(key, e.target.value as DesignSettings[typeof key])}
                  aria-label={label}
                  className="w-10 h-10 rounded-lg border border-[#EFA7C1] cursor-pointer bg-transparent shrink-0"
                />
              </div>
            );
          })}
        </div>

        {/* Typography & Geometry */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#FCE4EC]">
          <div>
            <label className={labelClass}>Heading Font</label>
            <select
              value={d.headingFont}
              onChange={(e) =>
                updateDesign(
                  'headingFont',
                  e.target.value as DesignSettings['headingFont']
                )
              }
              className={inputClass}
            >
              <option value="Playfair Display">Playfair Display (Romantic Serif)</option>
              <option value="Cormorant Garamond">Cormorant Garamond (Editorial Serif)</option>
              <option value="Lora">Lora (Warm Classic Serif)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Body Font</label>
            <select
              value={d.bodyFont}
              onChange={(e) =>
                updateDesign('bodyFont', e.target.value as DesignSettings['bodyFont'])
              }
              className={inputClass}
            >
              <option value="DM Sans">DM Sans (Clean Modern)</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans (Soft Geometric)</option>
              <option value="Lora">Lora (Storybook Serif)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Card Corner Roundness</label>
            <select
              value={d.borderRadius}
              onChange={(e) =>
                updateDesign(
                  'borderRadius',
                  e.target.value as DesignSettings['borderRadius']
                )
              }
              className={inputClass}
            >
              <option value="soft">Soft (12px)</option>
              <option value="classic">Classic (20px)</option>
              <option value="rounded">Extra Rounded (28px)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Animation Intensity</label>
            <select
              value={d.animationIntensity}
              onChange={(e) =>
                updateDesign(
                  'animationIntensity',
                  e.target.value as DesignSettings['animationIntensity']
                )
              }
              className={inputClass}
            >
              <option value="gentle">Gentle (Recommended)</option>
              <option value="expressive">Expressive</option>
              <option value="reduced">Reduced Motion (Accessible)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SectionManagementPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.sections.length) return;
    onChange((prev) => {
      const next = [...prev.sections];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6">
        <h2 className="font-heading text-2xl font-semibold text-[#694657]">
          Section Management &amp; Order
        </h2>
        <p className="text-sm text-[#8A6174] mt-1">
          Hide sections you do not want, reorder the emotional journey, or customize
          section headings and navigation labels.
        </p>
      </div>

      <div className="space-y-3">
        {config.sections.map((sec, idx) => (
          <div
            key={sec.id}
            className={`bg-white border rounded-2xl p-5 transition-opacity ${
              sec.enabled ? 'border-[#F5D0E0]' : 'border-[#F3E3EA] opacity-65'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#B85F83] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-semibold text-[#694657]">
                  {sec.navLabel}
                </span>
                <span className="text-xs text-[#8A6174]">
                  {sec.enabled ? 'Visible' : 'Hidden'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.id === sec.id ? { ...s, enabled: !s.enabled } : s
                      ),
                    }))
                  }
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    sec.enabled
                      ? 'bg-[#FCE4EC] text-[#B85F83]'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {sec.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{sec.enabled ? 'Enabled' : 'Disabled'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move section up"
                  className="p-2 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === config.sections.length - 1}
                  aria-label="Move section down"
                  className="p-2 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Navigation Label</label>
                <input
                  type="text"
                  value={sec.navLabel}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.id === sec.id ? { ...s, navLabel: e.target.value } : s
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Section Heading Override</label>
                <input
                  type="text"
                  value={sec.customHeading}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.id === sec.id ? { ...s, customHeading: e.target.value } : s
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PreviewPanel: React.FC<{
  config: BirthdayConfig;
  imagesMap: Record<string, StoredImageRecord>;
  audioRecord: StoredAudioRecord | null;
  onOpenFullBirthdayMode: () => void;
}> = ({ config, imagesMap, audioRecord, onOpenFullBirthdayMode }) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [startFromInvitation, setStartFromInvitation] = useState(false);

  const frameWidth =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'w-full';

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#FFF1F5] rounded-xl border border-[#F5D0E0]">
          {[
            { id: 'desktop' as const, label: 'Desktop', icon: Monitor },
            { id: 'tablet' as const, label: 'Tablet', icon: Tablet },
            { id: 'mobile' as const, label: 'Mobile', icon: Smartphone },
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewport(mode.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewport === mode.id
                    ? 'bg-white text-[#694657] shadow-sm'
                    : 'text-[#8A6174] hover:text-[#694657]'
                }`}
              >
                <Icon size={14} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStartFromInvitation((v) => !v)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-[#EFA7C1] bg-[#FFFBFD] text-xs font-medium text-[#694657] cursor-pointer"
          >
            {startFromInvitation ? 'Show Revealed Sections' : 'Test Invitation Screen'}
          </button>
          <button
            type="button"
            onClick={onOpenFullBirthdayMode}
            className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#B85F83] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 size={14} />
            <span>Open Full-Screen Birthday Mode</span>
          </button>
        </div>
      </div>

      <div className="bg-[#F3E4EB] rounded-2xl p-3 sm:p-6 flex justify-center border border-[#EFA7C1]">
        <div
          className={`${frameWidth} mx-auto bg-white rounded-2xl shadow-xl overflow-y-auto overflow-x-hidden border border-[#F5D0E0] max-h-[74vh]`}
        >
          <BirthdayExperience
            key={`${startFromInvitation ? 'inv' : 'rev'}-${viewport}`}
            config={config}
            imagesMap={imagesMap}
            audioRecord={audioRecord}
            isPreview={true}
            forceRevealed={!startFromInvitation}
          />
        </div>
      </div>
    </div>
  );
};

export const ExportAndBackupPanel: React.FC<{
  config: BirthdayConfig;
  imagesMap: Record<string, StoredImageRecord>;
  audioRecord: StoredAudioRecord | null;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
}> = ({ config, imagesMap, audioRecord, onImportBackup, onRestoreDefaults }) => {
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [backupMessage, setBackupMessage] = useState<string>('');
  const [confirmRestore, setConfirmRestore] = useState(false);

  const handleExportStandaloneHtml = () => {
    const html = buildStandaloneBirthdayHtml(config, imagesMap, audioRecord);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const safeSlug = (config.personal.herName || 'birthday')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const fileName = `happy-birthday-${safeSlug || 'gift'}.html`;

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    const kb = Math.round(blob.size / 1024);
    setExportStatus(
      `Exported "${fileName}" (${kb.toLocaleString()} KB) with all customized text, design, and ${config.memories.length} memory entries. Editing controls are completely omitted.`
    );
  };

  const handleExportBackupJson = () => {
    const payload: BackupPayload = {
      type: 'romantic-birthday-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      config,
      images: Object.values(imagesMap),
      audio: audioRecord,
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `birthday-editor-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupMessage('Backup file downloaded with all settings and uploaded images.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      if (parsed?.type !== 'romantic-birthday-backup' || !parsed.config) {
        throw new Error('Selected file is not a valid birthday editor backup.');
      }
      await onImportBackup(parsed);
      setBackupMessage('Backup imported and saved successfully.');
    } catch (err) {
      setBackupMessage(
        err instanceof Error ? err.message : 'Unable to import backup file.'
      );
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Standalone HTML Export */}
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Export Standalone Birthday Website
          </h2>
          <p className="text-sm text-[#8A6174] mt-1 leading-relaxed">
            Generates a single, self-contained HTML file containing your finalized design,
            all messages, interactive surprises, and uploaded photographs embedded inside.
            It works independently on any phone or computer without needing this editor or
            browser storage.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportStandaloneHtml}
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <Download size={18} aria-hidden="true" />
          <span>Export Final Birthday Website (.html)</span>
        </button>

        {exportStatus && (
          <div className="p-4 rounded-xl bg-[#FFF5F8] border border-[#EFA7C1] flex items-start gap-3 text-sm text-[#694657]">
            <CheckCircle2
              size={18}
              className="text-[#B85F83] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">{exportStatus}</p>
              <p className="text-xs text-[#8A6174] mt-1">
                Sharing tip: Send the HTML file directly, or drag-and-drop it onto a free
                static host (such as Netlify Drop or GitHub Pages) to get a shareable link.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Backup & Restore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-4">
          <h3 className="font-heading text-xl font-semibold text-[#694657]">
            Backup &amp; Transfer Editing Data
          </h3>
          <p className="text-xs text-[#8A6174] leading-relaxed">
            Because browser storage stays local to this device and browser, export a JSON
            backup to save your project or continue editing on another computer.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportBackupJson}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#EFA7C1] bg-[#FFF5F8] hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download size={15} />
              <span>Download Backup (.json)</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#EFA7C1] bg-white hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload size={15} />
              <span>Import Backup</span>
            </button>
          </div>

          {backupMessage && (
            <p className="text-xs font-medium text-[#B85F83]">{backupMessage}</p>
          )}
        </div>

        {/* Restore Defaults */}
        <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-4">
          <h3 className="font-heading text-xl font-semibold text-[#694657]">
            Restore Default Content
          </h3>
          <p className="text-xs text-[#8A6174] leading-relaxed">
            Resets all text, colours, sections, and uploaded photographs back to the
            original baby-pink starter template. Export a backup first if you want to keep
            your current draft.
          </p>

          {!confirmRestore ? (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-[#B91C1C] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>Restore Defaults...</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-3">
              <p className="text-xs font-medium text-[#991B1B]">
                Are you sure? This will replace your saved edits and uploaded photos.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onRestoreDefaults();
                    setConfirmRestore(false);
                  }}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-medium cursor-pointer"
                >
                  Yes, Restore Defaults
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestore(false)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-white border border-red-200 text-[#694657] text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
