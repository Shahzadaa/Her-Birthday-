export type DecorativeIconName =
  | 'heart'
  | 'flower'
  | 'sparkle'
  | 'star'
  | 'butterfly'
  | 'ribbon'
  | 'compass';

export type SectionId =
  | 'invitation'
  | 'reveal'
  | 'throughMyEyes'
  | 'balloons'
  | 'memories'
  | 'reasons'
  | 'gift'
  | 'hiddenMessages'
  | 'future'
  | 'cake'
  | 'finalLetter';

export interface SectionConfig {
  id: SectionId;
  enabled: boolean;
  navLabel: string;
  customHeading: string;
}

export interface MemoryItem {
  id: string;
  imageType: 'idb' | 'url';
  imageId?: string;
  imageUrl?: string;
  caption: string;
  date?: string;
  sticker: DecorativeIconName | 'none';
  rotation?: number;
}

export interface ReasonItem {
  id: string;
  title: string;
  description: string;
  icon: DecorativeIconName;
}

export interface NicknameItem {
  id: string;
  text: string;
}

export interface GiftMessageItem {
  id: string;
  title: string;
  message: string;
  icon: DecorativeIconName;
}

export interface HiddenMessageItem {
  id: string;
  category: string;
  title: string;
  content: string;
  icon: DecorativeIconName;
}

export interface FutureItem {
  id: string;
  title: string;
  description: string;
  date?: string;
  icon: DecorativeIconName;
}

export interface PersonalDetails {
  websiteTitle: string;
  herName: string;
  myName: string;
  birthdayDate: string;
  openingGreeting: string;
  openingSubtitle: string;
  openingButtonText: string;
  birthdayHeadline: string;
  birthdaySubtitle: string;
  birthdayButtonText: string;
  editorPasscode: string;
}

export interface DesignSettings {
  bgMain: string;
  pinkBaby: string;
  pinkBlush: string;
  pinkRose: string;
  pinkDusty: string;
  pinkDark: string;
  textMain: string;
  textSecondary: string;
  cardBg: string;
  headingFont: 'Playfair Display' | 'Cormorant Garamond' | 'Lora';
  bodyFont: 'DM Sans' | 'Plus Jakarta Sans' | 'Lora';
  borderRadius: 'soft' | 'classic' | 'rounded';
  animationIntensity: 'gentle' | 'expressive' | 'reduced';
}

export interface BgmSettings {
  enabled: boolean;
  sourceType: 'none' | 'youtube' | 'builtin' | 'idb' | 'url';
  youtubeUrl?: string;
  youtubeId?: string;
  audioId?: string;
  audioUrl?: string;
  songTitle: string;
  playOnOpen: boolean;
  loop: boolean;
  volume: number; // 0.1 to 1.0
}

export interface BirthdayConfig {
  version: number;
  lastSavedAt: string | null;
  personal: PersonalDetails;
  throughMyEyes: {
    heading: string;
    paragraphs: string;
    highlightQuote: string;
  };
  memories: MemoryItem[];
  balloonsHeading: string;
  nicknames: NicknameItem[];
  reasons: ReasonItem[];
  gift: {
    heading: string;
    subtext: string;
    buttonText: string;
    messages: GiftMessageItem[];
  };
  hiddenMessages: HiddenMessageItem[];
  future: {
    heading: string;
    subtitle: string;
    items: FutureItem[];
  };
  cake: {
    heading: string;
    buttonText: string;
    relightText: string;
    wishMessage: string;
  };
  finalLetter: {
    heading: string;
    body: string;
    closing: string;
  };
  bgm: BgmSettings;
  design: DesignSettings;
  sections: SectionConfig[];
}

export interface StoredImageRecord {
  id: string;
  dataUrl: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
  sizeBytes: number;
}

export interface StoredAudioRecord {
  id: string;
  dataUrl: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
  sizeBytes: number;
}

export interface BackupPayload {
  type: 'romantic-birthday-backup';
  version: number;
  exportedAt: string;
  config: BirthdayConfig;
  images: StoredImageRecord[];
  audio?: StoredAudioRecord | null;
}
