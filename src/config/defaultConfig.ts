import { BirthdayConfig, DesignSettings, SectionConfig } from '../types/birthday';

export const DEFAULT_DESIGN: DesignSettings = {
  bgMain: '#FFF1F5',
  pinkBaby: '#F8C8DC',
  pinkBlush: '#FCE4EC',
  pinkRose: '#EFA7C1',
  pinkDusty: '#D989A9',
  pinkDark: '#B85F83',
  textMain: '#694657',
  textSecondary: '#8A6174',
  cardBg: '#FFFFFF',
  headingFont: 'Playfair Display',
  bodyFont: 'DM Sans',
  borderRadius: 'classic',
  animationIntensity: 'gentle',
};

export const DEFAULT_SECTIONS: SectionConfig[] = [
  {
    id: 'invitation',
    enabled: true,
    navLabel: 'Invitation',
    customHeading: 'Hey, birthday girl... ♡',
  },
  {
    id: 'reveal',
    enabled: true,
    navLabel: 'Birthday',
    customHeading: 'HAPPY BIRTHDAY, {HER_NAME}!',
  },
  {
    id: 'throughMyEyes',
    enabled: true,
    navLabel: 'Through My Eyes',
    customHeading: 'If only you could see yourself through my eyes...',
  },
  {
    id: 'balloons',
    enabled: true,
    navLabel: 'Nicknames',
    customHeading: "Burst the balloons to reveal all the nicknames I've given you!",
  },
  {
    id: 'memories',
    enabled: false,
    navLabel: 'Memories',
    customHeading: 'Our Little Memories',
  },
  {
    id: 'reasons',
    enabled: true,
    navLabel: 'Reasons',
    customHeading: 'A Few Things I Absolutely Adore About You ♡',
  },
  {
    id: 'gift',
    enabled: false,
    navLabel: 'Gift',
    customHeading: 'Open When You Need a Smile',
  },
  {
    id: 'hiddenMessages',
    enabled: false,
    navLabel: 'Little Notes',
    customHeading: 'Little Messages For You',
  },
  {
    id: 'future',
    enabled: false,
    navLabel: 'Our Future',
    customHeading: 'There Are So Many More Memories Waiting for Us...',
  },
  {
    id: 'cake',
    enabled: true,
    navLabel: 'Make a Wish',
    customHeading: 'Make a wish, birthday girl.',
  },
  {
    id: 'finalLetter',
    enabled: true,
    navLabel: 'Love Letter',
    customHeading: 'One Last Thing...',
  },
];

export const DEFAULT_CONFIG: BirthdayConfig = {
  version: 1,
  lastSavedAt: null,
  personal: {
    websiteTitle: 'A Little World Just For You',
    herName: 'My Love',
    myName: 'Yours Always',
    birthdayDate: 'Your Special Day',
    openingGreeting: 'Hey, birthday girl... ♡',
    openingSubtitle: 'I made a little something just for you.',
    openingButtonText: 'Open Your Surprise',
    birthdayHeadline: 'HAPPY BIRTHDAY, {HER_NAME}!',
    birthdaySubtitle:
      'Today, the world celebrates someone who means so much to me.',
    birthdayButtonText: "There's Something I Want to Tell You ♡",
    editorPasscode: 'mylove',
  },
  throughMyEyes: {
    heading: 'If only you could see yourself through my eyes...',
    paragraphs: `Maybe then you'd understand why I find you so special.

You might see yourself as an ordinary girl, but to me, there's something extraordinary about you.

It's not just about how beautiful you are. It's the fact that you're you. Your little habits, your personality, your expressions, and all those tiny things that make you different from everyone else.

I wish you could understand how much happiness one person can bring into another person's life just by existing.

And Arshin, I hope you never feel like you have to become someone else to be loved or appreciated.

The person you are right now is already someone worth celebrating. ♡`,
    highlightQuote: 'You are someone truly unforgettable, in every gentle way.',
  },
  memories: [],
  balloonsHeading: "Burst the balloons to reveal all the nicknames I've given you!",
  nicknames: [
    { id: 'nick-1', text: 'Rasmalai' },
    { id: 'nick-2', text: 'Senorita' },
    { id: 'nick-3', text: 'Kaju Katli' },
    { id: 'nick-4', text: 'Cutie' },
    { id: 'nick-5', text: 'Panda' },
  ],
  reasons: [
    {
      id: 'reason-1',
      title: 'The way you make me smile',
      description:
        'Even on the busiest, most exhausting days, a single laugh or message from you makes everything feel lighter.',
      icon: 'heart',
    },
    {
      id: 'reason-2',
      title: 'Your beautiful personality ♡',
      description:
        'I love how you are, the way you think, the way you care, and all the little things that make you uniquely you. Your personality is one of the many reasons you’re so special to me. ♡',
      icon: 'flower',
    },
    {
      id: 'reason-3',
      title: 'The little things that make you unique',
      description:
        'Every small habit, every expression, and every little detail about how you see the world makes you wonderfully you.',
      icon: 'sparkle',
    },
    {
      id: 'reason-4',
      title: 'The little efforts you put ♡',
      description:
        'I notice every little effort you make, even the ones you think go unnoticed. The smallest things you do make me feel cared for, and they mean more to me than you know. ♡',
      icon: 'butterfly',
    },
    {
      id: 'reason-5',
      title: 'Simply being yourself',
      description:
        'You never have to try to be anything else. Just showing up as you are is more than enough to mean the world to me.',
      icon: 'star',
    },
  ],
  gift: {
    heading: 'I saved a little happiness for you.',
    subtext: 'Tap the ribbon whenever you need a gentle reminder of how cherished you are.',
    buttonText: 'Open Your Gift 🎁',
    messages: [
      {
        id: 'gift-1',
        title: 'A Pocket Full of Sunshine',
        message:
          'No matter what kind of day you are having, remember that someone out here is smiling just thinking about you and cheering for your happiness.',
        icon: 'heart',
      },
      {
        id: 'gift-2',
        title: 'One Endless Hug Voucher',
        message:
          'Redeemable anytime, anywhere — no expiration date. Whenever you feel tired, stressed, or simply want to be held close, just ask.',
        icon: 'ribbon',
      },
      {
        id: 'gift-3',
        title: 'A Little Birthday Reminder',
        message:
          'You deserve soft mornings, joyful surprises, kind people around you, and every good thing your heart has been wishing for.',
        icon: 'sparkle',
      },
    ],
  },
  hiddenMessages: [
    {
      id: 'note-1',
      category: 'When you feel sad',
      title: 'For the cloudy days',
      content:
        'Take a deep breath, {HER_NAME}. You do not have to carry everything alone. Even the heaviest days pass, and I am always right here in your corner whenever you want to talk or just sit together in quiet.',
      icon: 'heart',
    },
    {
      id: 'note-2',
      category: 'When you miss me',
      title: 'Across any distance',
      content:
        'Close your eyes for a second and imagine my hand holding yours. Even when we are not in the same room, you are always on my mind and close to my heart.',
      icon: 'butterfly',
    },
    {
      id: 'note-3',
      category: 'When you need encouragement',
      title: 'You are stronger than you know',
      content:
        'I have seen how hard you try and how much grace you show even when things feel overwhelming. I believe in you completely, {HER_NAME}, today and every day ahead.',
      icon: 'star',
    },
    {
      id: 'note-4',
      category: 'When you want to smile',
      title: 'A quick reminder',
      content:
        'Right now, in this exact moment, you are someone’s favorite person, favorite thought, and favorite reason to look forward to tomorrow. ♡',
      icon: 'flower',
    },
    {
      id: 'note-5',
      category: "Just because you're special",
      title: 'No reason needed',
      content:
        'You didn’t need to do anything extraordinary today to deserve love and appreciation. Simply being you is reason enough.',
      icon: 'sparkle',
    },
  ],
  future: {
    heading: 'There Are So Many More Memories Waiting for Us...',
    subtitle:
      'Little hopes, places, and quiet promises I cannot wait to turn into real stories with you.',
    items: [
      {
        id: 'future-1',
        title: 'Unhurried Coffee & Pastry Mornings',
        description:
          'Slow weekends with nowhere to rush, sharing our favorite treats and talking about everything and nothing.',
        date: 'Soon',
        icon: 'flower',
      },
      {
        id: 'future-2',
        title: 'Golden-Hour Walks & New Places',
        description:
          'Exploring pretty corners we have never seen before, taking silly snapshots along the way.',
        date: 'This Year',
        icon: 'compass',
      },
      {
        id: 'future-3',
        title: 'Celebrating Every Milestone Together',
        description:
          'Cheering loudly for your dreams, celebrating your wins, and making every birthday sweeter than the last.',
        date: 'Always',
        icon: 'sparkle',
      },
      {
        id: 'future-4',
        title: 'More Little Promises Kept',
        description:
          'More inside jokes, more handwritten notes, and a growing collection of moments we will smile back on.',
        date: 'Ahead of Us',
        icon: 'heart',
      },
    ],
  },
  cake: {
    heading: 'Make a wish, birthday girl.',
    buttonText: 'Blow Out the Candles',
    relightText: 'Light the Candles Again',
    wishMessage:
      'Happy Birthday, {HER_NAME}! May this new year bring you gentle mornings, bright laughter, dreams that unfold effortlessly, and endless reasons to feel loved. ♡',
  },
  finalLetter: {
    heading: 'One Last Thing...',
    body: `Out of all the beautiful things this world has to offer, I'm genuinely grateful that I get to know someone like you.

I hope life gives you every reason to smile, every opportunity to chase your dreams, and countless moments that remind you how loved and appreciated you are.

You deserve happiness, kindness, and all the beautiful little things life can bring.

And if there's one thing I want you to remember today, it's this:

You are incredibly special.

Happy Birthday, {HER_NAME}. ♡`,
    closing: 'Made with all my love, just for you. ♡',
  },
  bgm: {
    enabled: true,
    sourceType: 'youtube',
    youtubeUrl: 'https://youtu.be/4adZ7AguVcw?si=DRLj3mHpnmF-XL05',
    youtubeId: '4adZ7AguVcw',
    songTitle: 'Blue ♡',
    playOnOpen: true,
    loop: true,
    volume: 0.6,
  },
  design: { ...DEFAULT_DESIGN },
  sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
};

export function formatPersonalTokens(
  text: string,
  herName: string,
  myName?: string
): string {
  const safeHer = herName.trim() || 'My Love';
  const safeMy = myName?.trim() || 'Yours Always';
  return text
    .replace(/\{HER_NAME\}/gi, safeHer)
    .replace(/\[HER NAME\]/gi, safeHer)
    .replace(/\{MY_NAME\}/gi, safeMy)
    .replace(/\[MY NAME\]/gi, safeMy);
}

export function cloneConfig(cfg: BirthdayConfig): BirthdayConfig {
  return JSON.parse(JSON.stringify(cfg)) as BirthdayConfig;
}
