import { useCallback, useEffect, useRef, useState } from 'react';
import { BirthdayExperience } from './components/birthday/BirthdayExperience';
import { EditingDashboard } from './components/dashboard/EditingDashboard';
import { PasscodeGate } from './components/dashboard/PasscodeGate';
import { cloneConfig, DEFAULT_CONFIG, formatPersonalTokens } from './config/defaultConfig';
import {
  clearAllAudio,
  clearAllImages,
  deleteImageRecord,
  loadActiveAudio,
  loadAllImages,
  loadConfig,
  restoreDefaultStorage,
  saveAudioRecord,
  saveConfig,
  saveImageRecord,
} from './storage/birthdayDb';
import {
  BackupPayload,
  BirthdayConfig,
  StoredAudioRecord,
  StoredImageRecord,
} from './types/birthday';
import { applyDesignToRoot } from './utils/themeUtils';

type AppMode = 'birthday' | 'editor';

function detectInitialMode(): AppMode {
  if (typeof window === 'undefined') return 'birthday';
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  if (
    hash === '#editor' ||
    hash === '#/editor' ||
    params.get('edit') === '1' ||
    params.get('mode') === 'editor'
  ) {
    return 'editor';
  }
  return 'birthday';
}

export default function App() {
  const [config, setConfig] = useState<BirthdayConfig>(() =>
    cloneConfig(DEFAULT_CONFIG)
  );
  const [imagesMap, setImagesMap] = useState<Record<string, StoredImageRecord>>(
    {}
  );
  const [audioRecord, setAudioRecord] = useState<StoredAudioRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<AppMode>(detectInitialMode);
  const [editorUnlocked, setEditorUnlocked] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const autoSaveTimerRef = useRef<number | null>(null);

  // Load persisted config, images, & audio from IndexedDB/localStorage once on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const [loadedCfg, loadedImgs, loadedAudio] = await Promise.all([
        loadConfig(),
        loadAllImages(),
        loadActiveAudio(),
      ]);
      if (!active) return;
      setConfig(loadedCfg);
      setImagesMap(loadedImgs);
      setAudioRecord(loadedAudio);
      applyDesignToRoot(loadedCfg.design);
      setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Keep CSS variables & browser tab title synced
  useEffect(() => {
    applyDesignToRoot(config.design);
    const title = formatPersonalTokens(
      config.personal.websiteTitle || 'A Little Surprise For You',
      config.personal.herName,
      config.personal.myName
    );
    document.title =
      mode === 'editor'
        ? `Birthday Studio — ${title}`
        : `${title} ♡`;
  }, [config.design, config.personal, mode]);

  // Listen to URL hash changes & Ctrl/Cmd+Shift+E shortcut for opening editor
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#editor' || hash === '#/editor') {
        setMode('editor');
      } else if (!hash) {
        setMode('birthday');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setMode((prev) => {
          const next = prev === 'birthday' ? 'editor' : 'birthday';
          window.history.replaceState(
            null,
            '',
            next === 'editor' ? '#editor' : window.location.pathname
          );
          return next;
        });
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const persistNow = useCallback(async (cfgToSave: BirthdayConfig) => {
    setIsSaving(true);
    try {
      const saved = await saveConfig(cfgToSave);
      setConfig(saved);
      setHasUnsavedChanges(false);
    } finally {
      setIsSaving(false);
    }
  }, []);

  const handleConfigChange = useCallback(
    (updater: (prev: BirthdayConfig) => BirthdayConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        setHasUnsavedChanges(true);
        if (autoSaveTimerRef.current) {
          window.clearTimeout(autoSaveTimerRef.current);
        }
        autoSaveTimerRef.current = window.setTimeout(() => {
          void persistNow(next);
        }, 900);
        return next;
      });
    },
    [persistNow]
  );

  const handleManualSave = useCallback(async () => {
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    await persistNow(config);
  }, [config, persistNow]);

  const handleImageSaved = useCallback(async (record: StoredImageRecord) => {
    await saveImageRecord(record);
    setImagesMap((prev) => ({ ...prev, [record.id]: record }));
  }, []);

  const handleImageDeleted = useCallback(async (imageId: string) => {
    await deleteImageRecord(imageId);
    setImagesMap((prev) => {
      const next = { ...prev };
      delete next[imageId];
      return next;
    });
  }, []);

  const handleAudioSaved = useCallback(async (record: StoredAudioRecord) => {
    await saveAudioRecord(record);
    setAudioRecord(record);
  }, []);

  const handleAudioCleared = useCallback(async () => {
    await clearAllAudio();
    setAudioRecord(null);
  }, []);

  const handleImportBackup = useCallback(
    async (payload: BackupPayload) => {
      await Promise.all([clearAllImages(), clearAllAudio()]);
      const nextImages: Record<string, StoredImageRecord> = {};
      if (Array.isArray(payload.images)) {
        for (const img of payload.images) {
          await saveImageRecord(img);
          nextImages[img.id] = img;
        }
      }
      setImagesMap(nextImages);
      if (payload.audio) {
        await saveAudioRecord(payload.audio);
        setAudioRecord(payload.audio);
      } else {
        setAudioRecord(null);
      }
      const saved = await saveConfig(payload.config);
      setConfig(saved);
      setHasUnsavedChanges(false);
    },
    []
  );

  const handleRestoreDefaults = useCallback(async () => {
    const fresh = await restoreDefaultStorage();
    setImagesMap({});
    setAudioRecord(null);
    setConfig(fresh);
    setHasUnsavedChanges(false);
  }, []);

  const openEditorMode = useCallback(() => {
    setMode('editor');
    window.history.replaceState(null, '', '#editor');
  }, []);

  const exitToBirthdayMode = useCallback(() => {
    setMode('birthday');
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#FFF1F5] text-[#694657] flex items-center justify-center p-6">
        <p className="font-heading text-xl">Preparing something special...</p>
      </div>
    );
  }

  if (mode === 'editor') {
    if (!editorUnlocked) {
      return (
        <PasscodeGate
          expectedPasscode={config.personal.editorPasscode || 'mylove'}
          onUnlock={() => setEditorUnlocked(true)}
          onReturnToBirthday={exitToBirthdayMode}
        />
      );
    }

    return (
      <EditingDashboard
        config={config}
        imagesMap={imagesMap}
        audioRecord={audioRecord}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        onChange={handleConfigChange}
        onSave={handleManualSave}
        onImageSaved={handleImageSaved}
        onImageDeleted={handleImageDeleted}
        onAudioSaved={handleAudioSaved}
        onAudioCleared={handleAudioCleared}
        onImportBackup={handleImportBackup}
        onRestoreDefaults={handleRestoreDefaults}
        onExitToBirthdayMode={exitToBirthdayMode}
      />
    );
  }

  return (
    <BirthdayExperience
      config={config}
      imagesMap={imagesMap}
      audioRecord={audioRecord}
      onSecretEditorTrigger={openEditorMode}
    />
  );
}
