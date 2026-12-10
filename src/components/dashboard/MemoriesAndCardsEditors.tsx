import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  ImagePlus,
  Link as LinkIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BirthdayConfig,
  DecorativeIconName,
  MemoryItem,
  StoredImageRecord,
} from '../../types/birthday';
import { generateId, processUploadedImage } from '../../utils/imageUtils';
import { DecorativeIcon } from '../illustrations/DecorativeIcon';

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#F2C6D8] bg-[#FFFBFD] text-sm text-[#694657] focus:outline-none focus:ring-2 focus:ring-[#B85F83]';
const labelClass = 'block text-xs font-semibold text-[#694657] mb-1.5';

const STICKER_OPTIONS: Array<{ value: DecorativeIconName | 'none'; label: string }> = [
  { value: 'heart', label: 'Heart' },
  { value: 'flower', label: 'Flower' },
  { value: 'sparkle', label: 'Sparkle' },
  { value: 'butterfly', label: 'Butterfly' },
  { value: 'ribbon', label: 'Ribbon' },
  { value: 'star', label: 'Star' },
  { value: 'none', label: 'No Sticker' },
];

const ICON_OPTIONS: Array<{ value: DecorativeIconName; label: string }> = [
  { value: 'heart', label: 'Heart' },
  { value: 'flower', label: 'Flower' },
  { value: 'sparkle', label: 'Sparkle' },
  { value: 'star', label: 'Star' },
  { value: 'butterfly', label: 'Butterfly' },
  { value: 'ribbon', label: 'Ribbon' },
  { value: 'compass', label: 'Compass' },
];

export const MemoriesEditorPanel: React.FC<{
  config: BirthdayConfig;
  imagesMap: Record<string, StoredImageRecord>;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
  onImageSaved: (record: StoredImageRecord) => Promise<void>;
  onImageDeleted: (imageId: string) => Promise<void>;
}> = ({ config, imagesMap, onChange, onImageSaved, onImageDeleted }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlCaption, setUrlCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError('');

    try {
      const addedMemories: MemoryItem[] = [];
      for (const file of Array.from(files)) {
        const record = await processUploadedImage(file);
        await onImageSaved(record);
        const cleanCaption = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        addedMemories.push({
          id: generateId('mem'),
          imageType: 'idb',
          imageId: record.id,
          caption: cleanCaption || 'A favorite memory',
          date: '',
          sticker: 'heart',
        });
      }
      onChange((prev) => ({
        ...prev,
        memories: [...prev.memories, ...addedMemories],
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process selected image.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const item: MemoryItem = {
      id: generateId('mem'),
      imageType: 'url',
      imageUrl: trimmed,
      caption: urlCaption.trim() || 'A special moment',
      date: '',
      sticker: 'flower',
    };
    onChange((prev) => ({ ...prev, memories: [...prev.memories, item] }));
    setUrlInput('');
    setUrlCaption('');
  };

  const moveMemory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.memories.length) return;
    onChange((prev) => {
      const next = [...prev.memories];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, memories: next };
    });
  };

  const deleteMemory = async (mem: MemoryItem) => {
    onChange((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== mem.id),
    }));
    if (mem.imageType === 'idb' && mem.imageId) {
      await onImageDeleted(mem.imageId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Our Little Memories Scrapbook
          </h2>
          <p className="text-sm text-[#8A6174] mt-1">
            Upload photographs directly from your device (stored persistently in IndexedDB)
            or paste an image URL. Unlimited memories supported.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Device Upload Box */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-[#EFA7C1] bg-[#FFF8FA] rounded-2xl p-6 text-center flex flex-col items-center justify-center"
          >
            <div className="w-11 h-11 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center mb-3">
              <ImagePlus size={20} aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#694657]">
              Upload Photographs From Your Device
            </p>
            <p className="text-xs text-[#8A6174] mt-1 mb-4">
              Drag &amp; drop or choose one or multiple JPG, PNG, WebP images
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handleFiles(e.target.files)}
              className="hidden"
              id="memory-file-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {uploading ? 'Optimizing & Saving...' : 'Choose Photos'}
            </button>
            {uploadError && (
              <p className="mt-3 text-xs text-[#B91C1C]" role="alert">
                {uploadError}
              </p>
            )}
          </div>

          {/* Image URL Form */}
          <form
            onSubmit={handleAddUrl}
            className="border border-[#F5D0E0] bg-[#FFFBFD] rounded-2xl p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-[#694657]">
              <LinkIcon size={16} className="text-[#B85F83]" aria-hidden="true" />
              <span>Or Add Photo by Image URL</span>
            </div>
            <div>
              <label className={labelClass}>Image URL</label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Initial Caption (Optional)</label>
              <input
                type="text"
                value={urlCaption}
                onChange={(e) => setUrlCaption(e.target.value)}
                placeholder="Coffee together in spring"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#EFA7C1] bg-white hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium cursor-pointer"
            >
              Add Image URL
            </button>
          </form>
        </div>
      </div>

      {/* Live Memories Editor List */}
      {config.memories.length === 0 ? (
        <div className="bg-white border border-[#F5D0E0] rounded-2xl p-10 text-center">
          <Camera size={32} className="mx-auto text-[#D989A9] mb-3" aria-hidden="true" />
          <h3 className="font-heading text-xl font-semibold text-[#694657]">
            No photographs added yet
          </h3>
          <p className="text-sm text-[#8A6174] mt-1 max-w-md mx-auto">
            Upload your favorite shared moments above. Until photos are added, the birthday
            page shows gentle scrapbook placeholder frames.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {config.memories.map((mem, idx) => {
            const src =
              mem.imageType === 'idb' && mem.imageId
                ? imagesMap[mem.imageId]?.dataUrl
                : mem.imageUrl;

            return (
              <div
                key={mem.id}
                className="bg-white border border-[#F5D0E0] rounded-2xl p-5 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#B85F83] tabular-nums">
                    Memory 0{idx + 1} · {mem.imageType === 'idb' ? 'Uploaded File' : 'Image URL'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMemory(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move memory up"
                      className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMemory(idx, 1)}
                      disabled={idx === config.memories.length - 1}
                      aria-label="Move memory down"
                      className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteMemory(mem)}
                      aria-label="Delete memory"
                      className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#FCE4EC] border border-[#F5D0E0]">
                  {src ? (
                    <img
                      src={src}
                      alt={mem.caption || 'Memory preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#8A6174]">
                      Preview unavailable
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Caption</label>
                    <input
                      type="text"
                      value={mem.caption}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          memories: prev.memories.map((m) =>
                            m.id === mem.id ? { ...m, caption: e.target.value } : m
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Date (Optional)</label>
                      <input
                        type="text"
                        value={mem.date ?? ''}
                        placeholder="Oct 2025"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            memories: prev.memories.map((m) =>
                              m.id === mem.id ? { ...m, date: e.target.value } : m
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Corner Sticker</label>
                      <select
                        value={mem.sticker}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            memories: prev.memories.map((m) =>
                              m.id === mem.id
                                ? { ...m, sticker: e.target.value as DecorativeIconName | 'none' }
                                : m
                            ),
                          }))
                        }
                        className={inputClass}
                      >
                        {STICKER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ReasonsEditorPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const addReason = () => {
    onChange((prev) => ({
      ...prev,
      reasons: [
        ...prev.reasons,
        {
          id: generateId('reason'),
          title: 'Another reason I adore you',
          description: 'Write what makes this quality so special to you.',
          icon: 'heart',
        },
      ],
    }));
  };

  const moveReason = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.reasons.length) return;
    onChange((prev) => {
      const next = [...prev.reasons];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, reasons: next };
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Reasons I Love You
          </h2>
          <p className="text-sm text-[#8A6174] mt-1">
            Add unlimited interactive flip cards. She taps each card to reveal the note inside.
          </p>
        </div>
        <button
          type="button"
          onClick={addReason}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Reason</span>
        </button>
      </div>

      <div className="space-y-4">
        {config.reasons.map((reason, idx) => (
          <div
            key={reason.id}
            className="bg-white border border-[#F5D0E0] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#B85F83]">
                <DecorativeIcon name={reason.icon} size={15} />
                <span className="tabular-nums">Reason 0{idx + 1}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveReason(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveReason(idx, 1)}
                  disabled={idx === config.reasons.length - 1}
                  aria-label="Move down"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      reasons: prev.reasons.filter((r) => r.id !== reason.id),
                    }))
                  }
                  aria-label="Delete reason"
                  className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Card Title (Front)</label>
                <input
                  type="text"
                  value={reason.title}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      reasons: prev.reasons.map((r) =>
                        r.id === reason.id ? { ...r, title: e.target.value } : r
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Icon</label>
                <select
                  value={reason.icon}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      reasons: prev.reasons.map((r) =>
                        r.id === reason.id
                          ? { ...r, icon: e.target.value as DecorativeIconName }
                          : r
                      ),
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
              <label className={labelClass}>Revealed Note (Back)</label>
              <textarea
                rows={2}
                value={reason.description}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    reasons: prev.reasons.map((r) =>
                      r.id === reason.id ? { ...r, description: e.target.value } : r
                    ),
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HiddenMessagesEditorPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const addNote = () => {
    onChange((prev) => ({
      ...prev,
      hiddenMessages: [
        ...prev.hiddenMessages,
        {
          id: generateId('note'),
          category: 'When you need a reminder',
          title: 'A little note just for you',
          content: 'Write a personal hidden message here.',
          icon: 'heart',
        },
      ],
    }));
  };

  const moveNote = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.hiddenMessages.length) return;
    onChange((prev) => {
      const next = [...prev.hiddenMessages];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, hiddenMessages: next };
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Little Hidden Messages
          </h2>
          <p className="text-sm text-[#8A6174] mt-1">
            Clickable envelopes she can open whenever she needs comfort, encouragement, or a
            smile.
          </p>
        </div>
        <button
          type="button"
          onClick={addNote}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Envelope</span>
        </button>
      </div>

      <div className="space-y-4">
        {config.hiddenMessages.map((note, idx) => (
          <div
            key={note.id}
            className="bg-white border border-[#F5D0E0] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#B85F83] tabular-nums">
                Envelope 0{idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveNote(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveNote(idx, 1)}
                  disabled={idx === config.hiddenMessages.length - 1}
                  aria-label="Move down"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      hiddenMessages: prev.hiddenMessages.filter((n) => n.id !== note.id),
                    }))
                  }
                  aria-label="Delete envelope"
                  className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Category / Prompt</label>
                <input
                  type="text"
                  value={note.category}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hiddenMessages: prev.hiddenMessages.map((n) =>
                        n.id === note.id ? { ...n, category: e.target.value } : n
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Envelope Title</label>
                <input
                  type="text"
                  value={note.title}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hiddenMessages: prev.hiddenMessages.map((n) =>
                        n.id === note.id ? { ...n, title: e.target.value } : n
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Icon</label>
                <select
                  value={note.icon}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      hiddenMessages: prev.hiddenMessages.map((n) =>
                        n.id === note.id
                          ? { ...n, icon: e.target.value as DecorativeIconName }
                          : n
                      ),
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
              <label className={labelClass}>Hidden Message Content</label>
              <textarea
                rows={3}
                value={note.content}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    hiddenMessages: prev.hiddenMessages.map((n) =>
                      n.id === note.id ? { ...n, content: e.target.value } : n
                    ),
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FutureEditorPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const addFuture = () => {
    onChange((prev) => ({
      ...prev,
      future: {
        ...prev.future,
        items: [
          ...prev.future.items,
          {
            id: generateId('future'),
            title: 'A New Adventure Together',
            description: 'Describe a place to visit, promise, or future memory.',
            date: 'Someday Soon',
            icon: 'sparkle',
          },
        ],
      },
    }));
  };

  const moveFuture = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.future.items.length) return;
    onChange((prev) => {
      const next = [...prev.future.items];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, future: { ...prev.future, items: next } };
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#694657]">
              Our Future Hopes &amp; Plans
            </h2>
            <p className="text-sm text-[#8A6174] mt-1">
              Add places to visit, experiences, or little promises you hope to share.
            </p>
          </div>
          <button
            type="button"
            onClick={addFuture}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Future Memory</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className={labelClass}>Section Heading</label>
            <input
              type="text"
              value={config.future.heading}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  future: { ...prev.future, heading: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Section Subtitle</label>
            <input
              type="text"
              value={config.future.subtitle}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  future: { ...prev.future, subtitle: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {config.future.items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-white border border-[#F5D0E0] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#B85F83] tabular-nums">
                Plan 0{idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveFuture(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveFuture(idx, 1)}
                  disabled={idx === config.future.items.length - 1}
                  aria-label="Move down"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      future: {
                        ...prev.future,
                        items: prev.future.items.filter((f) => f.id !== item.id),
                      },
                    }))
                  }
                  aria-label="Delete item"
                  className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Title</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      future: {
                        ...prev.future,
                        items: prev.future.items.map((f) =>
                          f.id === item.id ? { ...f, title: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Date / Timeframe (Optional)</label>
                <input
                  type="text"
                  value={item.date ?? ''}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      future: {
                        ...prev.future,
                        items: prev.future.items.map((f) =>
                          f.id === item.id ? { ...f, date: e.target.value } : f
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
                  value={item.icon}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      future: {
                        ...prev.future,
                        items: prev.future.items.map((f) =>
                          f.id === item.id
                            ? { ...f, icon: e.target.value as DecorativeIconName }
                            : f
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
              <label className={labelClass}>Description</label>
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    future: {
                      ...prev.future,
                      items: prev.future.items.map((f) =>
                        f.id === item.id ? { ...f, description: e.target.value } : f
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
  );
};

export const NicknamesEditorPanel: React.FC<{
  config: BirthdayConfig;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
}> = ({ config, onChange }) => {
  const [newNickname, setNewNickname] = useState('');

  const addNickname = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newNickname.trim();
    if (!trimmed) return;
    onChange((prev) => ({
      ...prev,
      nicknames: [
        ...prev.nicknames,
        { id: generateId('nick'), text: trimmed },
      ],
    }));
    setNewNickname('');
  };

  const moveNickname = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.nicknames.length) return;
    onChange((prev) => {
      const next = [...prev.nicknames];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, nicknames: next };
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-[#694657]">
            Nickname Balloons
          </h2>
          <p className="text-sm text-[#8A6174] mt-1">
            One pastel-pink balloon is automatically created for each nickname below. After
            all balloons are burst, the fixed final surprise (&ldquo;Love ♡&rdquo;) unlocks
            separately.
          </p>
        </div>

        <div>
          <label className={labelClass}>Section Heading</label>
          <input
            type="text"
            value={config.balloonsHeading}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, balloonsHeading: e.target.value }))
            }
            className={inputClass}
          />
        </div>

        <form onSubmit={addNickname} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            value={newNickname}
            onChange={(e) => setNewNickname(e.target.value)}
            placeholder="Add a new nickname (e.g., Sweetheart)"
            className={inputClass}
          />
          <button
            type="submit"
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={16} />
            <span>Add Nickname</span>
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {config.nicknames.length === 0 ? (
          <div className="bg-white border border-[#F5D0E0] rounded-2xl p-8 text-center text-sm text-[#8A6174]">
            No nicknames added yet. Add at least one nickname above to generate floating
            balloons.
          </div>
        ) : (
          config.nicknames.map((nick, idx) => (
            <div
              key={nick.id}
              className="bg-white border border-[#F5D0E0] rounded-2xl p-4 flex items-center gap-3"
            >
              <span className="text-xs font-semibold text-[#B85F83] tabular-nums w-7 shrink-0">
                0{idx + 1}
              </span>
              <input
                type="text"
                value={nick.text}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    nicknames: prev.nicknames.map((n) =>
                      n.id === nick.id ? { ...n, text: e.target.value } : n
                    ),
                  }))
                }
                aria-label={`Nickname ${idx + 1}`}
                className={inputClass}
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => moveNickname(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move nickname up"
                  className="p-2 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveNickname(idx, 1)}
                  disabled={idx === config.nicknames.length - 1}
                  aria-label="Move nickname down"
                  className="p-2 rounded-lg hover:bg-[#FCE4EC] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      nicknames: prev.nicknames.filter((n) => n.id !== nick.id),
                    }))
                  }
                  aria-label="Delete nickname"
                  className="p-2 rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 rounded-xl bg-[#FFF5F8] border border-[#F5D0E0] text-xs text-[#8A6174]">
        Final Surprise Note: The final balloon always reveals <strong>Love ♡</strong> and is
        kept fixed outside this editable list.
      </div>
    </div>
  );
};

