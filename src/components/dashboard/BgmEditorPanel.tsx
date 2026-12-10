import React, { useEffect, useRef, useState } from 'react';
import { Link as LinkIcon, Music, Pause, Play, Sparkles, Trash2, Upload, Volume2 } from 'lucide-react';
import { BirthdayConfig, StoredAudioRecord } from '../../types/birthday';
import { processUploadedAudio } from '../../utils/imageUtils';
import { BlueBgmPlayer } from '../../utils/soundEngine';
import { extractYouTubeVideoId } from '../../utils/youtubePlayer';

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#F2C6D8] bg-[#FFFBFD] text-sm text-[#694657] focus:outline-none focus:ring-2 focus:ring-[#B85F83]';
const labelClass = 'block text-xs font-semibold text-[#694657] mb-1.5';

interface BgmEditorPanelProps {
  config: BirthdayConfig;
  audioRecord: StoredAudioRecord | null;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
  onAudioSaved: (record: StoredAudioRecord) => Promise<void>;
  onAudioCleared: () => Promise<void>;
}

export const BgmEditorPanel: React.FC<BgmEditorPanelProps> = ({
  config,
  audioRecord,
  onChange,
  onAudioSaved,
  onAudioCleared,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewPlayerRef = useRef<BlueBgmPlayer | null>(null);
  const [urlInput, setUrlInput] = useState(
    config.bgm.sourceType === 'youtube'
      ? config.bgm.youtubeUrl ?? ''
      : config.bgm.audioUrl ?? ''
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const bgm = config.bgm;
  const resolvedSrc =
    bgm.sourceType === 'idb'
      ? audioRecord?.dataUrl
      : bgm.sourceType === 'url'
      ? bgm.audioUrl
      : undefined;

  useEffect(() => {
    return () => {
      previewPlayerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    previewPlayerRef.current?.setVolume(bgm.volume);
  }, [bgm.volume]);

  const toggleBuiltinPreview = () => {
    if (!previewPlayerRef.current) {
      previewPlayerRef.current = new BlueBgmPlayer();
    }
    if (previewPlayerRef.current.isPlaying()) {
      previewPlayerRef.current.stop();
      setPreviewPlaying(false);
    } else {
      const ok = previewPlayerRef.current.start({
        volume: bgm.volume,
        loop: true,
      });
      setPreviewPlaying(ok);
    }
  };

  const handleUseBuiltinBlue = async () => {
    await onAudioCleared();
    setUrlInput('');
    onChange((prev) => ({
      ...prev,
      bgm: {
        ...prev.bgm,
        enabled: true,
        sourceType: 'builtin',
        audioId: undefined,
        audioUrl: '',
        songTitle:
          !prev.bgm.songTitle || prev.bgm.songTitle === 'Our Song'
            ? 'Blue ♡'
            : prev.bgm.songTitle,
      },
    }));
  };

  const handleFileChange = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    previewPlayerRef.current?.stop();
    setPreviewPlaying(false);
    setUploading(true);
    setError('');
    try {
      const record = await processUploadedAudio(file);
      await onAudioSaved(record);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      onChange((prev) => ({
        ...prev,
        bgm: {
          ...prev.bgm,
          enabled: true,
          sourceType: 'idb',
          audioId: record.id,
          songTitle:
            (prev.bgm.songTitle === 'Our Song' || prev.bgm.songTitle === 'Blue ♡') && cleanName
              ? cleanName
              : prev.bgm.songTitle,
        },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load audio file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    previewPlayerRef.current?.stop();
    setPreviewPlaying(false);
    setError('');

    const ytId = extractYouTubeVideoId(trimmed);
    if (ytId) {
      onChange((prev) => ({
        ...prev,
        bgm: {
          ...prev.bgm,
          enabled: true,
          sourceType: 'youtube',
          youtubeUrl: trimmed,
          youtubeId: ytId,
          audioUrl: '',
        },
      }));
      return;
    }

    onChange((prev) => ({
      ...prev,
      bgm: {
        ...prev.bgm,
        enabled: true,
        sourceType: 'url',
        audioUrl: trimmed,
        youtubeUrl: '',
        youtubeId: '',
      },
    }));
  };

  const handleRemoveTrack = async () => {
    previewPlayerRef.current?.stop();
    setPreviewPlaying(false);
    await onAudioCleared();
    setUrlInput('');
    onChange((prev) => ({
      ...prev,
      bgm: {
        ...prev.bgm,
        enabled: false,
        sourceType: 'none',
        audioId: undefined,
        audioUrl: '',
        youtubeUrl: '',
        youtubeId: '',
      },
    }));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-white border border-[#F5D0E0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#694657]">
              Background Music (BGM)
            </h2>
            <p className="text-sm text-[#8A6174] mt-1">
              Add a romantic song that starts gently when she clicks &ldquo;Open Your Surprise&rdquo;
              and includes a discreet Play/Pause button on the birthday page.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                bgm: { ...prev.bgm, enabled: !prev.bgm.enabled },
              }))
            }
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              bgm.enabled
                ? 'bg-[#B85F83] text-white'
                : 'bg-[#FCE4EC] text-[#694657]'
            }`}
          >
            {bgm.enabled ? 'BGM Enabled' : 'BGM Disabled'}
          </button>
        </div>

        {/* Built-in Blue Melody Option */}
        <div
          className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
            bgm.sourceType === 'builtin'
              ? 'border-[#B85F83] bg-[#FFF5F8]'
              : 'border-[#F5D0E0] bg-[#FFFBFD]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center shrink-0">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#694657]">
                Built-in &ldquo;Blue ♡&rdquo; Romantic Melody
              </p>
              <p className="text-xs text-[#8A6174]">
                Soft dreamy indie music-box &amp; warm pad instrumental (works offline, or upload your own MP3 below).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleBuiltinPreview}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#EFA7C1] bg-white hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              {previewPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{previewPlaying ? 'Stop Preview' : 'Preview'}</span>
            </button>
            {bgm.sourceType !== 'builtin' && (
              <button
                type="button"
                onClick={() => void handleUseBuiltinBlue()}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-xs font-medium cursor-pointer"
              >
                Use Built-in
              </button>
            )}
          </div>
        </div>

        {/* Upload or URL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border-2 border-dashed border-[#EFA7C1] bg-[#FFF8FA] rounded-2xl p-5 text-center flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center mb-2.5">
              <Upload size={18} aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#694657]">Upload Audio File</p>
            <p className="text-xs text-[#8A6174] mt-1 mb-3.5">
              MP3, M4A, WAV, or OGG — e.g. upload &ldquo;blue&rdquo; MP3 (up to 15 MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => void handleFileChange(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              {uploading ? 'Loading Audio...' : 'Choose Audio File'}
            </button>
          </div>

          <form
            onSubmit={handleApplyUrl}
            className="border border-[#F5D0E0] bg-[#FFFBFD] rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-[#694657]">
              <LinkIcon size={15} className="text-[#B85F83]" aria-hidden="true" />
              <span>YouTube or Direct Audio URL</span>
            </div>
            <div>
              <label className={labelClass}>YouTube Link or Direct MP3 URL</label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://youtu.be/4adZ7AguVcw"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-xl border border-[#EFA7C1] bg-white hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium cursor-pointer"
            >
              Use Song Link
            </button>
          </form>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {error}
          </p>
        )}

        {/* Active Track Preview */}
        {resolvedSrc ? (
          <div className="p-4 rounded-2xl border border-[#F5D0E0] bg-[#FFF8FA] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center shrink-0">
                  <Music size={17} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#694657] truncate">
                    {bgm.sourceType === 'idb' && audioRecord
                      ? audioRecord.fileName
                      : bgm.songTitle || 'Linked Audio Track'}
                  </p>
                  <p className="text-xs text-[#8A6174]">
                    {bgm.sourceType === 'idb' && audioRecord
                      ? `Uploaded file · ${Math.round(audioRecord.sizeBytes / 1024).toLocaleString()} KB`
                      : 'External audio URL'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleRemoveTrack()}
                className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            </div>
            <audio controls src={resolvedSrc} className="w-full h-10" />
          </div>
        ) : bgm.sourceType === 'youtube' && bgm.youtubeId ? (
          <div className="p-4 rounded-2xl border border-[#F5D0E0] bg-[#FFF8FA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center shrink-0">
                <Music size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#694657] truncate">
                  YouTube Song · {bgm.songTitle || 'Blue ♡'}
                </p>
                <p className="text-xs text-[#8A6174] truncate">
                  {bgm.youtubeUrl || `https://youtu.be/${bgm.youtubeId}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleRemoveTrack()}
              className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          </div>
        ) : bgm.sourceType === 'builtin' ? (
          <div className="p-4 rounded-xl bg-[#FFF8FA] border border-[#F5D0E0] text-xs text-[#694657]">
            Active track: <strong>{bgm.songTitle || 'Blue ♡'}</strong> (built-in dreamy melody).
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#FFFBFD] border border-[#FCE4EC] text-xs text-[#8A6174]">
            No background song selected yet. Paste a YouTube link, choose the built-in &ldquo;Blue ♡&rdquo; melody, or upload an audio file above.
          </div>
        )}

        {/* Settings */}
        <div className="pt-4 border-t border-[#FCE4EC] grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Song Label (Shown on Music Button)</label>
            <input
              type="text"
              value={bgm.songTitle}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  bgm: { ...prev.bgm, songTitle: e.target.value },
                }))
              }
              placeholder="Our Song"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1.5">
                <Volume2 size={14} className="text-[#B85F83]" />
                <span>Soft Volume ({Math.round(bgm.volume * 100)}%)</span>
              </span>
            </label>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={Math.round(bgm.volume * 100)}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  bgm: { ...prev.bgm, volume: Number(e.target.value) / 100 },
                }))
              }
              className="w-full accent-[#B85F83] mt-2 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#694657] cursor-pointer">
            <input
              type="checkbox"
              checked={bgm.playOnOpen}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  bgm: { ...prev.bgm, playOnOpen: e.target.checked },
                }))
              }
              className="w-4 h-4 accent-[#B85F83] rounded"
            />
            <span>Start automatically when she arrives on the website</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#694657] cursor-pointer">
            <input
              type="checkbox"
              checked={bgm.loop}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  bgm: { ...prev.bgm, loop: e.target.checked },
                }))
              }
              className="w-4 h-4 accent-[#B85F83] rounded"
            />
            <span>Loop song continuously</span>
          </label>
        </div>
      </div>
    </div>
  );
};
