import { cloneConfig, DEFAULT_CONFIG } from '../config/defaultConfig';
import { BirthdayConfig, StoredAudioRecord, StoredImageRecord } from '../types/birthday';

const DB_NAME = 'RomanticBirthdayGiftDB';
const DB_VERSION = 2;
const STORE_CONFIG = 'config';
const STORE_IMAGES = 'images';
const STORE_AUDIO = 'audio';
const CONFIG_KEY = 'active_config';
const LS_FALLBACK_KEY = 'romantic_birthday_config_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_IMAGES)) {
        db.createObjectStore(STORE_IMAGES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function mergeWithDefaults(partial: Partial<BirthdayConfig>): BirthdayConfig {
  const base = cloneConfig(DEFAULT_CONFIG);
  let mergedSections =
    Array.isArray(partial.sections) && partial.sections.length > 0
      ? [...partial.sections]
      : base.sections;

  if (!mergedSections.some((s) => s.id === 'balloons')) {
    const balloonsDef = base.sections.find((s) => s.id === 'balloons');
    if (balloonsDef) {
      const throughIdx = mergedSections.findIndex((s) => s.id === 'throughMyEyes');
      const insertAt = throughIdx >= 0 ? throughIdx + 1 : 2;
      mergedSections.splice(insertAt, 0, { ...balloonsDef });
    }
  }

  const isUntouchedLegacyBgm =
    partial.bgm &&
    !partial.bgm.audioId &&
    !partial.bgm.audioUrl &&
    !partial.bgm.youtubeId &&
    ((!partial.bgm.enabled &&
      partial.bgm.sourceType === 'none' &&
      (!partial.bgm.songTitle || partial.bgm.songTitle === 'Our Song')) ||
      (partial.bgm.enabled &&
        partial.bgm.sourceType === 'builtin' &&
        partial.bgm.songTitle === 'Blue ♡'));

  return {
    ...base,
    ...partial,
    personal: { ...base.personal, ...(partial.personal ?? {}) },
    throughMyEyes: { ...base.throughMyEyes, ...(partial.throughMyEyes ?? {}) },
    memories: Array.isArray(partial.memories) ? partial.memories : base.memories,
    nicknames: Array.isArray(partial.nicknames) ? partial.nicknames : base.nicknames,
    reasons: Array.isArray(partial.reasons) ? partial.reasons : base.reasons,
    gift: {
      ...base.gift,
      ...(partial.gift ?? {}),
      messages: Array.isArray(partial.gift?.messages)
        ? partial.gift.messages
        : base.gift.messages,
    },
    hiddenMessages: Array.isArray(partial.hiddenMessages)
      ? partial.hiddenMessages
      : base.hiddenMessages,
    future: {
      ...base.future,
      ...(partial.future ?? {}),
      items: Array.isArray(partial.future?.items)
        ? partial.future.items
        : base.future.items,
    },
    cake: { ...base.cake, ...(partial.cake ?? {}) },
    finalLetter: { ...base.finalLetter, ...(partial.finalLetter ?? {}) },
    bgm: isUntouchedLegacyBgm
      ? { ...base.bgm }
      : { ...base.bgm, ...(partial.bgm ?? {}) },
    design: { ...base.design, ...(partial.design ?? {}) },
    sections: mergedSections,
  };
}

export async function loadConfig(): Promise<BirthdayConfig> {
  try {
    const db = await openDb();
    const record = await new Promise<{ key: string; value: BirthdayConfig } | undefined>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_CONFIG, 'readonly');
        const store = tx.objectStore(STORE_CONFIG);
        const req = store.get(CONFIG_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    if (record?.value) {
      return mergeWithDefaults(record.value);
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<BirthdayConfig>);
    }
  } catch {
    // Ignore storage read errors
  }

  return cloneConfig(DEFAULT_CONFIG);
}

export async function saveConfig(config: BirthdayConfig): Promise<BirthdayConfig> {
  const updated: BirthdayConfig = {
    ...config,
    lastSavedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(updated));
  } catch {
    // Non-fatal if localStorage quota is tight
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CONFIG, 'readwrite');
      const store = tx.objectStore(STORE_CONFIG);
      const req = store.put({ key: CONFIG_KEY, value: updated });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // localStorage already saved above
  }

  return updated;
}

export async function saveImageRecord(record: StoredImageRecord): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_IMAGES, 'readwrite');
    const store = tx.objectStore(STORE_IMAGES);
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  db.close();
}

export async function loadAllImages(): Promise<Record<string, StoredImageRecord>> {
  try {
    const db = await openDb();
    const list = await new Promise<StoredImageRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_IMAGES, 'readonly');
      const store = tx.objectStore(STORE_IMAGES);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredImageRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    const map: Record<string, StoredImageRecord> = {};
    for (const item of list) {
      map[item.id] = item;
    }
    return map;
  } catch {
    return {};
  }
}

export async function deleteImageRecord(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_IMAGES, 'readwrite');
      const store = tx.objectStore(STORE_IMAGES);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Ignore if unavailable
  }
}

export async function clearAllImages(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_IMAGES, 'readwrite');
      const store = tx.objectStore(STORE_IMAGES);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function saveAudioRecord(record: StoredAudioRecord): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    const store = tx.objectStore(STORE_AUDIO);
    store.clear();
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  db.close();
}

export async function loadActiveAudio(): Promise<StoredAudioRecord | null> {
  try {
    const db = await openDb();
    const list = await new Promise<StoredAudioRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredAudioRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return list[0] ?? null;
  } catch {
    return null;
  }
}

export async function clearAllAudio(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function restoreDefaultStorage(): Promise<BirthdayConfig> {
  await Promise.all([clearAllImages(), clearAllAudio()]);
  const fresh = cloneConfig(DEFAULT_CONFIG);
  return saveConfig(fresh);
}
