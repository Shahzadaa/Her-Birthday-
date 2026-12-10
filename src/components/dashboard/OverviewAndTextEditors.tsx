import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Heart,
  Image as ImageIcon,
  Mail,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatPersonalTokens } from '../../config/defaultConfig';
import { BirthdayConfig, DecorativeIconName } from '../../types/birthday';
import { generateId } from '../../utils/imageUtils';

export type DashboardTab =
  | 'overview'
  | 'personal'
  | 'messages'
  | 'letter'
  | 'nicknames'
  | 'memories'
  | 'reasons'
  | 'hidden'
  | 'future'
  | 'design'
  | 'bgm'
  | 'sections'
  | 'preview'
  | 'export';

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#F2C6D8] bg-[#FFFBFD] text-sm text-[#694657] focus:outline-none focus:ring-2 focus:ring-[#B85F83]';
const labelClass = 'block text-xs font-semibold text-[#694657] mb-1.5';

const ICON_OPTIONS: Array<{ value: DecorativeIconName; label: string }> = [
  { value: 'heart', label: 'Heart' },
  { value: 'flower', label: 'Flower' },
  { value: 'sparkle', label: 'Sparkle' },
  { value: 'star', label: 'Star' },
  { value: 'butterfly', label: 'Butterfly' },
  { value: 'ribbon', label: 'Ribbon' },
  { value: 'compass', label: 'Compass' },
];

export const OverviewPanel: React.FC<{
  config: BirthdayConfig;
  hasUnsavedChanges: boolean;
  onNavigate: (tab: DashboardTab) => void;
}> = ({ config, hasUnsavedChanges, onNavigate }) => {
  const stats = [
    { label: 'Nickname Balloons', value: config.nicknames.length, tab: 'nicknames' as DashboardTab },
    { label: 'Reasons I Love You', value: config.reasons.length, tab: 'reasons' as DashboardTab },
    { label: 'Uploaded Memories', value: config.memories.length, tab: 'memories' as DashboardTab },
    { label: 'Hidden Envelopes', value: config.hiddenMessages.length, tab: 'hidden' as DashboardTab },
  ];

  const savedLabel = config.lastSavedAt
    ? new Date(config.lastSavedAt).toLocaleString()
    : 'Using initial default template';

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#B85F83] mb-1">
            {config.personal.websiteTitle || 'Personalized Birthday Website'}
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#694657]">
            Prepared for {config.personal.herName || 'Her'} ♡
          </h2>
          <p className="text-sm text-[#8A6174] mt-1.5">
            Last saved: {savedLabel}
            {hasUnsavedChanges ? ' · Unsaved edits in progress' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('preview')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye size={16} aria-hidden="true" />
            <span>Preview Birthday Website</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#EFA7C1] bg-[#FFF5F8] hover:bg-[#FCE4EC] text-[#694657] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Export Shareable HTML
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onNavigate(s.tab)}
            className="bg-white border border-[#F5D0E0] rounded-2xl p-5 text-left hover:border-[#D989A9] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#8A6174]">{s.label}</p>
            <p className="font-heading text-3xl font-semibold text-[#694657] mt-2 tabular-nums">
              {s.value}
            </p>
            <span className="text-xs font-medium text-[#B85F83] mt-2 inline-block">
              Edit section ›
            </span>
          </button>
        ))}
      </div>

      {/* Quick Access & How-To Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-4">
          <h3 className="font-heading text-xl font-semibold text-[#694657]">
            Quick Editing Shortcuts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Names & Greetings', tab: 'personal' as DashboardTab, icon: Sparkles },
              { label: 'Nickname Balloons', tab: 'nicknames' as DashboardTab, icon: Heart },
              { label: 'Write Love Letter', tab: 'letter' as DashboardTab, icon: ImageIcon },
              { label: 'Background Music', tab: 'bgm' as DashboardTab, icon: Mail },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="p-3.5 rounded-xl border border-[#FCE4EC] bg-[#FFFBFD] hover:bg-[#FCE4EC]/50 text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-lg bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center shrink-0">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-[#694657]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-3 text-sm text-[#694657]">
          <h3 className="font-heading text-xl font-semibold text-[#694657]">
            Access & Sharing Guide
          </h3>
          <p>
            <strong>1. Birthday Mode (Default):</strong> Opens automatically at the main URL
            with zero editing controls visible.
          </p>
          <p>
            <strong>2. Opening This Editor:</strong> Append <code className="px-1.5 py-0.5 rounded bg-[#FCE4EC] text-xs">#editor</code>{' '}
            to the URL, press <code className="px-1.5 py-0.5 rounded bg-[#FCE4EC] text-xs">Ctrl+Shift+E</code>,
            or tap the small heart <code className="px-1.5 py-0.5 rounded bg-[#FCE4EC] text-xs">♡</code> in
            the footer 5 times.
          </p>
          <p>
            <strong>3. Sharing With Her:</strong> Browser storage stays only on this device.
            When finished, open <strong>Export &amp; Backup</strong> and click{' '}
            <strong>Export Standalone HTML</strong> to download a single self-contained file
            with all text and photos embedded, ready to send or host online.
          </p>
        </div>
      </div>
    </div>
  );
};

export const PersonalDetailsPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const p = config.personal;

  const updateField = <K extends keyof typeof p>(key: K, value: (typeof p)[K]) => {
    onChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, [key]: value },
    }));
  };

  return (
    <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-6 max-w-3xl">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-[#694657]">
          Personal Details &amp; Headings
        </h2>
        <p className="text-sm text-[#8A6174] mt-1">
          Use <code className="px-1.5 py-0.5 rounded bg-[#FCE4EC] text-xs">{'{HER_NAME}'}</code>{' '}
          inside any message to insert her name automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Her Name</label>
          <input
            type="text"
            value={p.herName}
            onChange={(e) => updateField('herName', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Your Name / Signature</label>
          <input
            type="text"
            value={p.myName}
            onChange={(e) => updateField('myName', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Website Title (Browser Tab)</label>
          <input
            type="text"
            value={p.websiteTitle}
            onChange={(e) => updateField('websiteTitle', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Birthday Date / Occasion Label</label>
          <input
            type="text"
            value={p.birthdayDate}
            onChange={(e) => updateField('birthdayDate', e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#FCE4EC] space-y-4">
        <h3 className="font-heading text-lg font-semibold text-[#694657]">
          Section 1: Surprise Invitation
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Opening Greeting</label>
            <input
              type="text"
              value={p.openingGreeting}
              onChange={(e) => updateField('openingGreeting', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Open Button Label</label>
            <input
              type="text"
              value={p.openingButtonText}
              onChange={(e) => updateField('openingButtonText', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Opening Subtitle</label>
          <input
            type="text"
            value={p.openingSubtitle}
            onChange={(e) => updateField('openingSubtitle', e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#FCE4EC] space-y-4">
        <h3 className="font-heading text-lg font-semibold text-[#694657]">
          Section 2: Birthday Reveal
        </h3>
        <div>
          <label className={labelClass}>Birthday Headline</label>
          <input
            type="text"
            value={p.birthdayHeadline}
            onChange={(e) => updateField('birthdayHeadline', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Personal Subtitle</label>
          <textarea
            rows={2}
            value={p.birthdaySubtitle}
            onChange={(e) => updateField('birthdaySubtitle', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Continue Button Label</label>
          <input
            type="text"
            value={p.birthdayButtonText}
            onChange={(e) => updateField('birthdayButtonText', e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#FCE4EC] space-y-3">
        <h3 className="font-heading text-lg font-semibold text-[#694657]">
          Editor Access Passcode
        </h3>
        <div className="max-w-xs">
          <label className={labelClass}>Passcode for Opening Dashboard</label>
          <input
            type="text"
            value={p.editorPasscode}
            onChange={(e) => updateField('editorPasscode', e.target.value)}
            className={inputClass}
          />
        </div>
        <p className="text-xs text-[#8A6174]">
          Client-side passcodes prevent accidental opening by the recipient. Exported HTML
          websites never include the editor or passcode.
        </p>
      </div>
    </div>
  );
};

export const BirthdayMessagesPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const addGiftMessage = () => {
    onChange((prev) => ({
      ...prev,
      gift: {
        ...prev.gift,
        messages: [
          ...prev.gift.messages,
          {
            id: generateId('gift'),
            title: 'A Sweet Extra Surprise',
            message: 'Write a cheerful note or coupon just for her here.',
            icon: 'heart',
          },
        ],
      },
    }));
  };

  const moveGift = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.gift.messages.length) return;
    onChange((prev) => {
      const next = [...prev.gift.messages];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, gift: { ...prev.gift, messages: next } };
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Through My Eyes */}
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-[#694657]">
          Through My Eyes (Appreciation Section)
        </h2>
        <div>
          <label className={labelClass}>Section Heading</label>
          <input
            type="text"
            value={config.throughMyEyes.heading}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                throughMyEyes: { ...prev.throughMyEyes, heading: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Main Heartfelt Message</label>
          <textarea
            rows={7}
            value={config.throughMyEyes.paragraphs}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                throughMyEyes: { ...prev.throughMyEyes, paragraphs: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Closing Highlight Quote</label>
          <input
            type="text"
            value={config.throughMyEyes.highlightQuote}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                throughMyEyes: { ...prev.throughMyEyes, highlightQuote: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Gift Box Section */}
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#694657]">
              Gift Box Surprises
            </h2>
            <p className="text-xs text-[#8A6174] mt-1">
              Add one or more gift messages she can cycle through when opening the gift box.
            </p>
          </div>
          <button
            type="button"
            onClick={addGiftMessage}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#B85F83] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} />
            <span>Add Gift Message</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Gift Box Heading</label>
            <input
              type="text"
              value={config.gift.heading}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  gift: { ...prev.gift, heading: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Gift Button Text</label>
            <input
              type="text"
              value={config.gift.buttonText}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  gift: { ...prev.gift, buttonText: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Gift Subtext</label>
          <input
            type="text"
            value={config.gift.subtext}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                gift: { ...prev.gift, subtext: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>

        <div className="space-y-4 pt-2">
          {config.gift.messages.map((g, idx) => (
            <div
              key={g.id}
              className="p-4 rounded-xl border border-[#F5D0E0] bg-[#FFFBFD] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#B85F83] tabular-nums">
                  Gift Message 0{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveGift(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveGift(idx, 1)}
                    disabled={idx === config.gift.messages.length - 1}
                    aria-label="Move down"
                    className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown size={15} />
                  </button>
                  {config.gift.messages.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          gift: {
                            ...prev.gift,
                            messages: prev.gift.messages.filter((item) => item.id !== g.id),
                          },
                        }))
                      }
                      aria-label="Delete gift message"
                      className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Gift Title</label>
                  <input
                    type="text"
                    value={g.title}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        gift: {
                          ...prev.gift,
                          messages: prev.gift.messages.map((m) =>
                            m.id === g.id ? { ...m, title: e.target.value } : m
                          ),
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Icon</label>
                  <select
                    value={g.icon}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        gift: {
                          ...prev.gift,
                          messages: prev.gift.messages.map((m) =>
                            m.id === g.id
                              ? { ...m, icon: e.target.value as DecorativeIconName }
                              : m
                          ),
                        },
                      }))
                    }
                    className={inputClass}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Gift Message</label>
                <textarea
                  rows={3}
                  value={g.message}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      gift: {
                        ...prev.gift,
                        messages: prev.gift.messages.map((m) =>
                          m.id === g.id ? { ...m, message: e.target.value } : m
                        ),
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Birthday Cake Wish */}
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-[#694657]">
          Birthday Cake &amp; Candle Wish
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Cake Section Heading</label>
            <input
              type="text"
              value={config.cake.heading}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  cake: { ...prev.cake, heading: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Blow Out Button Label</label>
            <input
              type="text"
              value={config.cake.buttonText}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  cake: { ...prev.cake, buttonText: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Wish Revealed After Blowing Out Candles</label>
          <textarea
            rows={3}
            value={config.cake.wishMessage}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                cake: { ...prev.cake, wishMessage: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
};

export const LoveLetterPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const herName = config.personal.herName || 'My Love';
  const myName = config.personal.myName || 'Yours Always';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Final Love Letter
          </h2>
          <p className="text-xs text-[#8A6174] mt-1">
            Paragraph breaks and emojis are preserved cleanly.
          </p>
        </div>

        <div>
          <label className={labelClass}>Letter Heading</label>
          <input
            type="text"
            value={config.finalLetter.heading}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                finalLetter: { ...prev.finalLetter, heading: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Letter Body</label>
          <textarea
            rows={12}
            value={config.finalLetter.body}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                finalLetter: { ...prev.finalLetter, body: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Closing Footer Line</label>
          <input
            type="text"
            value={config.finalLetter.closing}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                finalLetter: { ...prev.finalLetter, closing: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Live Letter Stationery Preview */}
      <div
        className="rounded-2xl border p-7 sm:p-10 shadow-sm"
        style={{
          backgroundColor: config.design.cardBg,
          borderColor: config.design.pinkRose,
          color: config.design.textMain,
        }}
      >
        <p className="text-xs uppercase tracking-wider mb-3" style={{ color: config.design.pinkDark }}>
          Stationery Preview
        </p>
        <h3 className="font-heading text-2xl sm:text-3xl font-semibold mb-6">
          {formatPersonalTokens(config.finalLetter.heading, herName, myName)}
        </h3>
        <div className="space-y-4 text-sm sm:text-base leading-relaxed whitespace-pre-line">
          {formatPersonalTokens(config.finalLetter.body, herName, myName)}
        </div>
        <div className="mt-8 pt-5 border-t border-[#FCE4EC]">
          <p className="font-script text-3xl" style={{ color: config.design.pinkDark }}>
            {myName}
          </p>
          <p className="text-xs mt-1" style={{ color: config.design.textSecondary }}>
            {formatPersonalTokens(config.finalLetter.closing, herName, myName)}
          </p>
        </div>
      </div>
    </div>
  );
};
