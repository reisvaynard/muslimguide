export interface Verse {
  number: number;
  text: string;
  transliteration: string;
  translation: string;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfVerses: number;
  revelationType: "Meccan" | "Medinan";
  verses: Verse[];
}

export interface PrayerTime {
  name: string;
  time: string; // e.g. "04:30"
  icon: string;
}

export interface DoaItem {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  category: string;
}

export interface TadarusLog {
  id: string;
  userId?: string;
  surahNumber: number;
  surahName: string;
  startVerse: number;
  endVerse: number;
  versesReadCount: number;
  timestamp: string; // ISO String
}

export interface FastingReminder {
  id: string;
  title: string;
  date: string;
  type: "Senin-Kamis" | "Ayyamul Bidh" | "Arafah" | "Asyura" | "Ramadhan";
  isEnabled: boolean;
}

export interface UserProgress {
  userId: string;
  email: string;
  fullName: string;
  provinsi?: string;
  kabkota?: string;
  lastReadSurah: number;
  lastReadVerse: number;
  lastReadSurahName: string;
  weeklyGoalVerses: number;
  streakCount: number;
  lastSyncTime: string;
}

export interface SimulatedFirestoreDb {
  users: Record<string, any>;
  tadarus_logs: Record<string, TadarusLog[]>;
  bookmarks: Record<string, { surahNumber: number; verseNumber: number; timestamp: string }[]>;
  worship_streaks: Record<string, { date: string; tadarusCount: number; completedPrayers: string[]; sunnahFasting: boolean }>;
}

export interface ArchitectCodeFile {
  path: string;
  category: "domain" | "data" | "presentation" | "core";
  description: string;
  language: "dart" | "yaml" | "json";
  content: string;
}
