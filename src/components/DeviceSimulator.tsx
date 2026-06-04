import React, { useState, useEffect, useRef } from "react";
import {
  Smartphone,
  Moon,
  Sun,
  Clock,
  Compass,
  MapPin,
  Bell,
  Volume2,
  BookOpen,
  Calendar,
  Sparkles,
  Search,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  Plus,
  Play,
  Pause,
  LogOut,
  User,
  Database,
  RefreshCw,
  Activity,
  Heart,
  ChevronLeft,
  Share2,
  VolumeX,
  Lock,
  ChevronDown,
  Award,
  Wifi
} from "lucide-react";
import { quranData } from "../data/quran";
import { doaData } from "../data/doa";
import { Surah, Verse, DoaItem, PrayerTime, TadarusLog, FastingReminder, UserProgress } from "../types";

interface DeviceSimulatorProps {
  user: UserProgress;
  onUpdateUser: (updated: UserProgress) => void;
  onTriggerSync: (localData: any) => void;
  syncing: boolean;
  onAddTadarusLog: (log: TadarusLog) => void;
  tadarusLogs: TadarusLog[];
  completedPrayers: string[];
  onTogglePrayer: (prayerName: string) => void;
  fastingReminders: FastingReminder[];
  onToggleFasting: (id: string) => void;
}

export default function DeviceSimulator({
  user,
  onUpdateUser,
  onTriggerSync,
  syncing,
  onAddTadarusLog,
  tadarusLogs,
  completedPrayers,
  onTogglePrayer,
  fastingReminders,
  onToggleFasting
}: DeviceSimulatorProps) {
  // Simulator frame settings
  const [isIos, setIsIos] = useState<boolean>(true);
  const [deviceDark, setDeviceDark] = useState<boolean>(true);
  
  // App navigation state: 'splash' | 'auth' | 'home' | 'quran' | 'surah-detail' | 'doa' | 'stats' | 'profile'
  const [activeTab, setActiveTab] = useState<string>("home");
  const [lastScreen, setLastScreen] = useState<string>("home");
  const [currentSurah, setCurrentSurah] = useState<Surah | null>(null);

  // App functionalities state
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ title: string; body: string } | null>(null);
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [autoPlayAzan, setAutoPlayAzan] = useState<boolean>(true);
  
  // Audio state
  const [audioPlaying, setAudioPlaying] = useState<{ surahNum: number; verseNum: number } | null>(null);
  const [azanPlaying, setAzanPlaying] = useState<boolean>(false);
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const azanTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Daily Verse state
  const [dailyVerse, setDailyVerse] = useState<{surahName: string, surahNo: number, verseNo: number, arab: string, translation: string} | null>(null);

  useEffect(() => {
    const fetchDailyVerse = async () => {
      try {
        const randomSurahNumber = Math.floor(Math.random() * 114) + 1;
        const res = await fetch(`https://equran.id/api/v2/surat/${randomSurahNumber}`);
        const json = await res.json();
        if (json && json.code === 200 && json.data) {
          const verses = json.data.ayat;
          const randomVerseIndex = Math.floor(Math.random() * verses.length);
          const rv = verses[randomVerseIndex];
          setDailyVerse({
            surahName: json.data.namaLatin,
            surahNo: json.data.nomor,
            verseNo: rv.nomorAyat,
            arab: rv.teksArab,
            translation: rv.teksIndonesia,
          });
        }
      } catch (err) {
        console.error("Failed to fetch daily verse:", err);
      }
    };
    fetchDailyVerse();
  }, []);

  // Quran search
  const [quranSearch, setQuranSearch] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [doaSearch, setDoaSearch] = useState<string>("");

  // Live Equran API v2 States
  const [surahList, setSurahList] = useState<Surah[]>(quranData);
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [selectedQari, setSelectedQari] = useState<string>("05"); // Default: Misyari Rasyid Al-Afasy
  const audioInstanceRef = useRef<HTMLAudioElement | null>(null);
  
  // Doa API States
  const [doaList, setDoaList] = useState<any[]>(doaData);
  const [loadingDoa, setLoadingDoa] = useState<boolean>(true);

  // Input states for Tadarus update progress
  const [showAddLogModal, setShowAddLogModal] = useState<boolean>(false);
  const [logSurah, setLogSurah] = useState<number>(0);
  const [logStartVerse, setLogStartVerse] = useState<number>(1);
  const [logEndVerse, setLogEndVerse] = useState<number>(5);

  // Sign-in states
  const [loginEmail, setLoginEmail] = useState<string>("senoaji.ibrahim@gmail.com");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [loginName, setLoginName] = useState<string>("Ahmad Senoaji");
  const [isRegistered, setIsRegistered] = useState<boolean>(true);

  // Clock state inside the device simulator
  const [timeStr, setTimeStr] = useState<string>("12:00");
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, "0");
      const mins = String(now.getMinutes()).padStart(2, "0");
      setTimeStr(`${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Mapper to transform the equran.id API v2 response to local Surah and Verse models
  const mapApiSurahToLocalSurah = (apiSurah: any): Surah => {
    const verses = (apiSurah.ayat || []).map((v: any) => ({
      number: v.nomorAyat || v.number,
      text: v.teksArab || v.text,
      transliteration: v.teksLatin || v.transliteration,
      translation: v.teksIndonesia || v.translation,
      audio: v.audio // store the audio URLs per-ayat for high-fidelity audio streams
    }));

    return {
      number: apiSurah.nomor || apiSurah.number,
      name: apiSurah.nama || apiSurah.name,
      englishName: apiSurah.namaLatin || apiSurah.englishName,
      englishNameTranslation: apiSurah.arti || apiSurah.englishNameTranslation,
      numberOfVerses: apiSurah.jumlahAyat || apiSurah.numberOfVerses,
      revelationType: (apiSurah.tempatTurun === "Mekah" || apiSurah.revelationType === "Meccan") ? "Meccan" : "Medinan",
      verses: verses
    };
  };

  // Fetch all 114 surahs from Quran API on mount
  useEffect(() => {
    const fetchSurahList = async () => {
      try {
        setLoadingList(true);
        const res = await fetch("https://equran.id/api/v2/surat");
        const json = await res.json();
        if (json && json.code === 200 && Array.isArray(json.data)) {
          // Convert each API surah structure into internal structure
          const convertedList = json.data.map((apiS: any) => mapApiSurahToLocalSurah(apiS));
          setSurahList(convertedList);
          
          // Also dynamically initialize the default custom log select values
          if (convertedList.length > 0) {
            setLogSurah(convertedList[0].number);
          }
        }
      } catch (err) {
        console.error("Gagal memuat daftar surah online:", err);
        // Fallback to static data is already populated in useState state initializer
      } finally {
        setLoadingList(false);
      }
    };
    fetchSurahList();
  }, []);

  // Fetch all Doa from API on mount
  useEffect(() => {
    const fetchDoaList = async () => {
      try {
        setLoadingDoa(true);
        const res = await fetch("https://equran.id/api/doa");
        const json = await res.json();
        if (json && json.status === "success" && Array.isArray(json.data)) {
          const convertedList = json.data.map((apiD: any) => ({
            id: apiD.id.toString(),
            title: apiD.nama,
            arabic: apiD.ar,
            latin: apiD.tr,
            translation: apiD.idn,
            source: apiD.tentang,
            category: apiD.grup,
          }));
          setDoaList(convertedList);
        }
      } catch (err) {
        console.error("Gagal memuat daftar doa online:", err);
      } finally {
        setLoadingDoa(false);
      }
    };
    fetchDoaList();
  }, []);

  const [provinsiList, setProvinsiList] = useState<string[]>([]);
  const [kabkotaList, setKabkotaList] = useState<string[]>([]);
  const [dynamicPrayers, setDynamicPrayers] = useState<PrayerTime[]>([
          { name: "Imsak", time: "04:21", icon: "🌙" },
          { name: "Subuh", time: "04:31", icon: "🌅" },
          { name: "Dzuhur", time: "11:47", icon: "☀️" },
          { name: "Ashar", time: "15:08", icon: "🌤️" },
          { name: "Maghrib", time: "17:41", icon: "🌇" },
          { name: "Isya", time: "18:55", icon: "🌃" }
  ]);
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);

  // Fetch Provinces
  useEffect(() => {
    const fetchProv = async () => {
      try {
        const res = await fetch("https://equran.id/api/v2/shalat/provinsi");
        const json = await res.json();
        if (json && json.data) {
          setProvinsiList(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch provinces", err);
      }
    };
    fetchProv();
  }, []);

  // Fetch KabKota when user.provinsi changes
  useEffect(() => {
    if (!user.provinsi) return;
    const fetchKab = async () => {
      try {
        const res = await fetch("https://equran.id/api/v2/shalat/kabkota", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provinsi: user.provinsi })
        });
        const json = await res.json();
        if (json && json.data) {
          setKabkotaList(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch kabkota", err);
      }
    };
    fetchKab();
  }, [user.provinsi]);

  // Fetch Schedule when user.provinsi and user.kabkota changes
  useEffect(() => {
    if (!user.provinsi || !user.kabkota) return;
    const fetchSchedule = async () => {
      try {
        setLoadingSchedule(true);
        const res = await fetch("https://equran.id/api/v2/shalat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provinsi: user.provinsi, kabkota: user.kabkota })
        });
        const json = await res.json();
        if (json && json.data && json.data.jadwal) {
          const today = new Date().getDate();
          const jadwalToday = json.data.jadwal.find((j: any) => j.tanggal === today);
          if (jadwalToday) {
            setDynamicPrayers([
              { name: "Imsak", time: jadwalToday.imsak, icon: "🌙" },
              { name: "Subuh", time: jadwalToday.subuh, icon: "🌅" },
              { name: "Dzuhur", time: jadwalToday.dzuhur, icon: "☀️" },
              { name: "Ashar", time: jadwalToday.ashar, icon: "🌤️" },
              { name: "Maghrib", time: jadwalToday.maghrib, icon: "🌇" },
              { name: "Isya", time: jadwalToday.isya, icon: "🌃" }
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch shalat schedule", err);
      } finally {
        setLoadingSchedule(false);
      }
    };
    fetchSchedule();
  }, [user.provinsi, user.kabkota]);

  const prayers = dynamicPrayers;

  // Find next prayer and calculate live countdown
  const [countdownStr, setCountdownStr] = useState<string>("");
  const [nextPrayerName, setNextPrayerName] = useState<string>("Maghrib");

  useEffect(() => {
    const calcCountdown = () => {
      const now = new Date();
      const currentMin = now.getHours() * 60 + now.getMinutes();
      
      let nextP = prayers[0];
      let minDiff = 99999;
      
      // Filter out syuruq from actual obligatory countdowns if needed
      const obligatoryPrayers = prayers.filter(p => p.name !== "Imsak");
      
      for (const p of obligatoryPrayers) {
        const [h, m] = p.time.split(":").map(Number);
        const pMin = h * 60 + m;
        let diff = pMin - currentMin;
        if (diff <= 0) diff += 24 * 60; // loops tomorrow
        
        if (diff < minDiff) {
          minDiff = diff;
          nextP = p;
        }
      }
      
      setNextPrayerName(nextP.name);
      
      const hrs = Math.floor(minDiff / 60);
      const mins = minDiff % 60;
      setCountdownStr(`-${hrs}j ${mins}m`);
    };

    calcCountdown();
    const interval = setInterval(calcCountdown, 30000);
    return () => clearInterval(interval);
  }, [prayers]);

  // Audio synthesis and real MP3 streaming audio player for Quran recitation
  const playVerseAudio = (surahNum: number, verseNum: number, audioUrls?: Record<string, string>) => {
    // Stop any currently running audio instances
    if (audioInstanceRef.current) {
      audioInstanceRef.current.pause();
      audioInstanceRef.current = null;
    }
    if (audioIntervalRef.current) {
      clearTimeout(audioIntervalRef.current);
      audioIntervalRef.current = null;
    }
    
    // Toggle play off if clicked again
    if (audioPlaying?.surahNum === surahNum && audioPlaying?.verseNum === verseNum) {
      setAudioPlaying(null);
      return;
    }

    setAudioPlaying({ surahNum, verseNum });

    // Try playing real streaming MP3 audio from the API if provided
    const mp3Url = audioUrls ? audioUrls[selectedQari] : undefined;
    if (mp3Url) {
      try {
        const audio = new Audio(mp3Url);
        audioInstanceRef.current = audio;
        audio.play().catch(e => {
          console.warn("Real audio autoplay was blocked or failed, falling back to synthesizer", e);
          playSyntheticBeep();
        });
        audio.onended = () => {
          setAudioPlaying(null);
        };
        return;
      } catch (err) {
        console.error("Audio player error:", err);
      }
    }

    // Backup synthetic beep player:
    playSyntheticBeep();

    // Auto-stop simulation after 4 seconds for synthetic beeps
    audioIntervalRef.current = setTimeout(() => {
      setAudioPlaying(null);
    }, 4000);
  };

  const playSyntheticBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.start(start);
        osc.stop(start + duration);
      };
      
      // Beautiful oriental major scale cascade (E1, G#1, B1, E2) representing the cantillation flow
      playTone(261.63, 0, 0.4); // C4
      playTone(329.63, 0.3, 0.4); // E4
      playTone(392.00, 0.6, 0.4); // G4
      playTone(523.25, 0.9, 0.8); // C5
    } catch (e) {
      console.warn("Audio Context backup blocked or unavailable", e);
    }
  };

  useEffect(() => {
    return () => {
      if (audioInstanceRef.current) {
        audioInstanceRef.current.pause();
      }
    };
  }, []);

  // Azan Play handler
  const triggerLiveAzan = (prayer: string) => {
    if (azanPlaying) {
      setAzanPlaying(false);
      if (azanTimerRef.current) clearTimeout(azanTimerRef.current);
      return;
    }

    setAzanPlaying(true);
    setNotification({
      title: `Adzan ${prayer} Berkumandang!`,
      body: `Panggilan sholat ${prayer} untuk kota ${user.kabkota} dan sekitarnya.`
    });
    setShowNotification(true);

    // Audio Azan Synthesizer: Play gorgeous high-fidelity meditative acoustic layers
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.frequency.value = 196.00; // G3
      osc2.frequency.value = 246.94; // B3
      osc1.type = "sine";
      osc2.type = "sine";
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.5);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 3.5);
      osc2.stop(ctx.currentTime + 3.5);
    } catch(e) {}

    azanTimerRef.current = setTimeout(() => {
      setAzanPlaying(false);
    }, 5000);
  };

  // Auto trigger Azan when current time matches schedule
  const lastTriggeredTimeRef = useRef<string>("");
  useEffect(() => {
    if (!autoPlayAzan) return;
    if (timeStr === lastTriggeredTimeRef.current) return;
    
    const prayerNow = dynamicPrayers.find(p => p.time === timeStr && p.name !== "Imsak");
    if (prayerNow) {
      lastTriggeredTimeRef.current = timeStr;
      if (!azanPlaying) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        triggerLiveAzan(prayerNow.name);
      }
    }
  }, [timeStr, autoPlayAzan, dynamicPrayers, azanPlaying]);

  // Automated Azan Notification Generator
  const simulateIncomingAzanAlert = () => {
    const randomPrayer = ["Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"][Math.floor(Math.random() * 5)];
    setNotification({
      title: `Kumandang Adzan: ${randomPrayer}`,
      body: `Hayati panggilan Allah. Waktunya mendirikan Sholat ${randomPrayer} untuk area ${user.kabkota}.`
    });
    setShowNotification(true);
    
    // Play sound simulation
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(440, ctx.currentTime); // Standard high-quality bell chime
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);
      osc.start();
      osc.stop(ctx.currentTime + 2);
    } catch(_) {}

    // Auto dismiss notification after 5 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 6000);
  };

  // Mark verse reading progress & push to sync queue
  const handleMarkAsRead = (surah: Surah, verse: Verse) => {
    const updated = {
      ...user,
      lastReadSurah: surah.number,
      lastReadSurahName: surah.englishName,
      lastReadVerse: verse.number,
      streakCount: user.streakCount < 7 ? user.streakCount + 1 : 7
    };
    onUpdateUser(updated);

    // Create a new Tadarus reading log
    const index = Math.floor(Math.random() * 100000).toString();
    const newLog: TadarusLog = {
      id: index,
      surahNumber: surah.number,
      surahName: surah.englishName,
      startVerse: verse.number,
      endVerse: verse.number,
      versesReadCount: 1,
      timestamp: new Date().toISOString()
    };
    onAddTadarusLog(newLog);

    // Create custom success notification
    setNotification({
      title: "Progres Tadarus Tersimpan",
      body: `Berhasil mencatat Surah ${surah.englishName} Ayat ${verse.number}.`
    });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  // Custom add tadarus entry modal action
  const handleAddCustomTadarusLog = (e: React.FormEvent) => {
    e.preventDefault();
    const selSurahObj = surahList.find(s => s.number === logSurah) || surahList[0];
    const versesCount = Math.max(1, logEndVerse - logStartVerse + 1);

    const newLog: TadarusLog = {
      id: Math.floor(Math.random() * 100000).toString(),
      surahNumber: selSurahObj.number,
      surahName: selSurahObj.englishName,
      startVerse: logStartVerse,
      endVerse: logEndVerse,
      versesReadCount: versesCount,
      timestamp: new Date().toISOString()
    };
    onAddTadarusLog(newLog);

    // Update last read model
    onUpdateUser({
      ...user,
      lastReadSurah: selSurahObj.number,
      lastReadSurahName: selSurahObj.englishName,
      lastReadVerse: logEndVerse
    });

    setShowAddLogModal(false);

    setNotification({
      title: "Logs Ditambahkan",
      body: `Membaca ${versesCount} ayat dari Surah ${selSurahObj.englishName}.`
    });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2500);
  };

  const handleManualSync = () => {
    // Generate simulated Flutter state payload to synchronize
    const localPayload = {
      localDevice: isIos ? "Apple iPhone 15 Pro (Simulated iOS)" : "Google Pixel 8 (Simulated Android)",
      deviceSettings: {
        themeMode: deviceDark ? "dark" : "light",
        notificationsEnabled: autoPlayAzan,
        timezone: "Asia/Jakarta"
      },
      userState: user,
      unsyncedTadarusLogs: tadarusLogs,
      completedPrayersToday: completedPrayers,
      activeFastingReminders: fastingReminders.filter(r => r.isEnabled).map(r => r.id)
    };
    onTriggerSync(localPayload);
  };

  // Location selector change helper
  // removed legacy location switch

  // Splash screen timeout simulation
  const [showSplash, setShowSplash] = useState<boolean>(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setShowSplash(false);
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  const totalVersesReadThisWeek = tadarusLogs.reduce((sum, log) => sum + log.versesReadCount, 0);
  const readingProgressPct = Math.min(100, Math.round((totalVersesReadThisWeek / user.weeklyGoalVerses) * 100));

  return (
    <div className="flex flex-col items-center">
      {/* Simulation Frame Selector Console */}
      <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 p-2.5 rounded-2xl w-full max-w-sm mb-5 shadow-lg shadow-black/20">
        <span className="text-xs text-emerald-400 font-mono tracking-wider font-semibold uppercase">Hardware Simulator:</span>
        <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700/40 ml-auto font-mono">
          <button
            onClick={() => setIsIos(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold tracking-tight transition-all duration-300 cursor-pointer ${
              isIos ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            iOS
          </button>
          <button
            onClick={() => setIsIos(false)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold tracking-tight transition-all duration-300 cursor-pointer ${
              !isIos ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Android
          </button>
        </div>
        <button
          onClick={() => setDeviceDark(!deviceDark)}
          className="p-1.5 bg-slate-800 rounded-lg text-slate-400 hover:text-white border border-slate-700/40 transition-all cursor-pointer"
          title="Toggle Light/Dark di Handphone"
        >
          {deviceDark ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} />}
        </button>
      </div>

      {/* Main Beautiful Mobile Frame */}
      <div
        id="device-frame"
        className={`relative transition-all duration-500 ${
          isIos 
            ? "w-[390px] h-[812px] rounded-[52px] border-[12px] border-slate-800 shadow-[0_0_40px_rgba(0,0,0,0.5)] outline outline-2 outline-slate-700/40"
            : "w-[400px] h-[812px] rounded-[42px] border-[10px] border-slate-900 shadow-[0_0_40px_rgba(0,0,0,0.5)] outline outline-2 outline-slate-800"
        } bg-slate-950 overflow-hidden select-none`}
      >
        {/* Dynamic Island for iOS */}
        {isIos && (
          <div className="absolute top-2 w-[110px] h-[28px] left-1/2 -translate-x-1/2 bg-black rounded-3xl z-40 flex items-center justify-center p-1 transition-all duration-300">
            {audioPlaying ? (
              <div className="flex items-center gap-1.5 px-1.5 w-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[9px] text-emerald-455 font-mono tracking-tight overflow-hidden truncate">Quran Playback</span>
              </div>
            ) : (
              <div className="w-3.5 h-3.5 rounded-full bg-slate-900 self-end mr-6 mb-1"></div>
            )}
          </div>
        )}

        {/* Camera Punch Hole for Android */}
        {!isIos && (
          <div className="absolute top-3 w-4 h-4 left-1/2 -translate-x-1/2 bg-black rounded-full z-40 border border-slate-800/80"></div>
        )}

        {/* Simulated Mobile Status Bar */}
        <div className={`absolute top-0 left-0 right-0 h-11 flex items-center justify-between px-7 z-30 font-semibold text-xs ${
          deviceDark ? "text-slate-100" : "text-slate-900"
        } select-none transition-colors duration-300`}>
          <span>{timeStr}</span>
          <div className="flex items-center gap-1.5 text-[10px]">
            <Compass size={11} className="animate-spin-slow text-emerald-500" />
            <span className="font-mono tracking-tight uppercase text-[9px]">{user.kabkota}</span>
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
              <Wifi size={11} className="text-emerald-400" />
            </div>
            {/* Battery standard */}
            <div className="w-5 h-2.5 rounded border border-current p-0.5 flex items-center">
              <div className="h-full w-[85%] bg-emerald-500 rounded-sm"></div>
            </div>
          </div>
        </div>

        {/* Native Notification Push Banner Drawer */}
        <div className={`absolute top-12 left-3 right-3 p-3 bg-slate-900/95 backdrop-blur border border-emerald-500/30 rounded-2xl shadow-xl z-50 transform transition-all duration-500 ${
          showNotification ? "translate-y-0 opacity-100" : "-translate-y-40 opacity-0 pointer-events-none"
        }`}>
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-emerald-500/20 rounded-lg border border-emerald-500/20 text-emerald-400">
              <Award size={16} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-400 tracking-wide uppercase">Muslim Guide</span>
                <span className="text-[9px] text-slate-400 font-mono">Sekarang</span>
              </div>
              <h4 className="text-xs font-bold text-slate-100 mt-0.5">{notification?.title}</h4>
              <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">{notification?.body}</p>
            </div>
          </div>
        </div>

        {/* BOTTOM NAVIGATION TABLE - Floating Flutter Bar */}
        {activeTab !== "splash" && activeTab !== "auth" && (
          <div className={`absolute bottom-0 left-0 right-0 h-20 border-t ${
            deviceDark ? "bg-slate-900/90 border-slate-800" : "bg-white/90 border-slate-100"
          } backdrop-blur-md px-4 flex items-center justify-around z-30 pb-4 transition-colors duration-300`}>
            <button
              onClick={() => { setLastScreen("home"); setActiveTab("home"); }}
              className={`flex flex-col items-center gap-1 flex-1 transition-all cursor-pointer ${
                activeTab === "home" ? "text-emerald-400 scale-105" : "text-slate-400 hover:text-emerald-500/80"
              }`}
            >
              <Activity size={18} />
              <span className="text-[9px] font-medium tracking-tight font-display">Utama</span>
            </button>
            <button
              onClick={() => { setLastScreen("quran"); setActiveTab("quran"); }}
              className={`flex flex-col items-center gap-1 flex-1 transition-all cursor-pointer ${
                activeTab === "quran" || activeTab === "surah-detail" ? "text-emerald-400 scale-105" : "text-slate-400 hover:text-emerald-500/80"
              }`}
            >
              <BookOpen size={18} />
              <span className="text-[9px] font-medium tracking-tight font-display">Quran</span>
            </button>
            <button
              onClick={() => { setLastScreen("doa"); setActiveTab("doa"); }}
              className={`flex flex-col items-center gap-1 flex-1 transition-all cursor-pointer ${
                activeTab === "doa" ? "text-emerald-400 scale-105" : "text-slate-400 hover:text-emerald-500/80"
              }`}
            >
              <Heart size={18} />
              <span className="text-[9px] font-medium tracking-tight font-display">Doa</span>
            </button>
            <button
              onClick={() => { setLastScreen("stats"); setActiveTab("stats"); }}
              className={`flex flex-col items-center gap-1 flex-1 transition-all cursor-pointer ${
                activeTab === "stats" ? "text-emerald-400 scale-105" : "text-slate-400 hover:text-emerald-500/80"
              }`}
            >
              <Award size={18} />
              <span className="text-[9px] font-medium tracking-tight font-display">Statistik</span>
            </button>
            <button
              onClick={() => { setLastScreen("profile"); setActiveTab("profile"); }}
              className={`flex flex-col items-center gap-1 flex-1 transition-all animate-pulse-slow cursor-pointer ${
                activeTab === "profile" ? "text-emerald-400 scale-105" : "text-slate-400 hover:text-emerald-500/80"
              }`}
            >
              <User size={18} />
              <span className="text-[9px] font-medium tracking-tight font-display">Sync</span>
            </button>
          </div>
        )}

        {/* INNER MOBILE SCREEN VIEWPORTS */}
        <div className={`w-full h-full pt-11 pb-20 ${
          deviceDark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
        } overflow-y-auto overflow-x-hidden relative scrollbar-none transition-colors duration-300`}>
          
          {/* SCREEN 1: SPLASH SCREEN SIMULATION */}
          {showSplash && (
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 to-[#020617] flex flex-col items-center justify-center z-50 text-center px-4">
              <div className="w-16 h-16 bg-emerald-500/10 border-2 border-emerald-400/30 rounded-full flex items-center justify-center mb-4 shadow-lg animate-pulse">
                <Sparkles size={34} className="text-emerald-450 text-emerald-450 text-emerald-400" />
              </div>
              <h1 className="text-xl font-bold font-sans tracking-wide text-white">Muslim Guide Mobile</h1>
              <span className="text-[10px] text-teal-300 font-mono mt-1 tracking-wider uppercase">Flutter Clean Architecture</span>
              <div className="w-20 h-0.5 bg-slate-800 rounded-full overflow-hidden mt-8">
                <div className="h-full bg-teal-400 w-2/3 rounded-full animate-pulse"></div>
              </div>
            </div>
          )}

          {/* SCREEN 2: AUTH SCREEN */}
          {!user.userId && !showSplash && (
            <div className={`p-6 flex flex-col justify-center min-h-full ${
              deviceDark ? "bg-slate-950" : "bg-slate-50"
            }`}>
              <div className="text-center mb-8">
                <p className="text-teal-500 font-bold tracking-widest text-[9px] uppercase">TOP FIRM DESIGN</p>
                <div className="w-12 h-12 bg-teal-500/20 border border-teal-500/50 rounded-2xl flex items-center justify-center mx-auto mt-2 shadow">
                  <Lock className="text-teal-400" size={20} />
                </div>
                <h3 className="text-lg font-bold mt-3">{isRegistered ? "Silahkan Masuk" : "Daftar Akun Baru"}</h3>
                <p className="text-[11px] text-slate-400">Simpan otomatis progres tadarus dan sholat Anda aman di Cloud Firestore.</p>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                if (isRegistered) {
                  try {
                    const { loginUser } = await import("../lib/auth");
                    const userData = await loginUser(loginEmail, loginPassword);
                    onUpdateUser(userData);
                    setNotification({
                      title: "Masuk Berhasil",
                      body: "Selamat datang kembali! Data tersinkronisasi sempurna dari cloud."
                    });
                  } catch (err: any) {
                    setNotification({ title: "Gagal Masuk", body: err.message });
                  }
                  setShowNotification(true);
                  setTimeout(() => setShowNotification(false), 3000);
                } else {
                  if (!loginEmail || !loginPassword || !loginName) {
                    setNotification({ title: "Gagal Daftar", body: "Mohon isi Nama, Email, dan Password." });
                    setShowNotification(true);
                    setTimeout(() => setShowNotification(false), 3000);
                    return;
                  }
                  try {
                    const { registerUser } = await import("../lib/auth");
                    const userData = await registerUser(loginEmail, loginPassword, loginName);
                    onUpdateUser(userData);
                    setNotification({
                      title: "Daftar Berhasil",
                      body: "Akun baru Anda berhasil dibuat dan tersimpan di Firestore."
                    });
                  } catch (err: any) {
                    setNotification({ title: "Gagal Daftar", body: err.message });
                  }
                  setShowNotification(true);
                  setTimeout(() => setShowNotification(false), 3000);
                }
              }} className="space-y-4">
                {!isRegistered && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 focus:outline-none focus:border-teal-500"
                      placeholder="Contoh: Ahmad Senoaji"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Alamat Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 focus:outline-none focus:border-teal-500"
                    placeholder="nama@email.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 focus:outline-none focus:border-teal-500"
                    placeholder="Minimal 6 Karakter"
                  />
                </div>
                <div className="mt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-bold text-xs shadow-lg transition-transform hover:scale-[1.01]"
                  >
                    {isRegistered ? "Masuk" : "Daftar Sekarang"}
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-4 border-t border-slate-900 text-center space-y-4">
                <button
                  type="button"
                  onClick={() => setIsRegistered(!isRegistered)}
                  className="text-[11px] text-slate-300 hover:text-teal-400 transition-colors"
                >
                  {isRegistered ? "Belum punya akun? Daftar Baru" : "Sudah punya akun? Silahkan Masuk"}
                </button>
                <button
                  onClick={() => onUpdateUser({ ...user, userId: "guest_user", email: "guest@muslimguide.io", fullName: "Guest User" })}
                  className="block w-full text-[11px] text-teal-400 font-bold tracking-tight bg-teal-500/10 border border-teal-500/20 px-4 py-1.5 rounded-full hover:bg-teal-500/20"
                >
                  Gunakan Tanpa Login (Lokal Saja)
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 3: HOME (MAIN DASHBOARD) */}
          {user.userId && activeTab === "home" && !showSplash && (
            <div className="p-4 space-y-4">
              {/* Top Welcome Title Grid */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-teal-500 font-semibold uppercase">18 Dzulhijjah 1447 H</span>
                  <h3 className="text-base font-bold flex items-center gap-1.5 mt-0.5">
                    Assalamualaikum, <span className="text-teal-400">{user.fullName.split(" ")[0]}</span>
                    <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                  </h3>
                </div>

                {/* Location Picker */}
                <button
                  onClick={() => setShowLocationModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold border border-teal-500/20 bg-teal-500/10 text-teal-400 transition-all hover:bg-teal-500/20 max-w-[120px]"
                >
                  <MapPin size={10} className="shrink-0" />
                  <span className="truncate">{user.kabkota || "Pilih Lokasi"}</span>
                </button>
              </div>

              {/* Dynamic Location Modal Backdrop Drawer */}
              {showLocationModal && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end">
                  <div className="w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 space-y-4 animate-slide-up text-left">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                        <MapPin size={14} className="text-emerald-400" />
                        Pilih Lokasi & Jadwal Sholat
                      </h4>
                      <button
                        onClick={() => setShowLocationModal(false)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        Tutup
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">Pilih domisili untuk mengunduh database jadwal sholat bulanan via equran API.</p>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-1">Provinsi</label>
                        <select
                          value={user.provinsi || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            const updatedUser = { ...user, provinsi: val, kabkota: "" };
                            onUpdateUser(updatedUser);
                            onTriggerSync(updatedUser);
                          }}
                          className="w-full text-xs p-2.5 border border-slate-800 bg-slate-950 text-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="" disabled>Pilih Provinsi...</option>
                          {provinsiList.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-1">Kabupaten/Kota</label>
                        <select
                          value={user.kabkota || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            const updatedUser = { ...user, kabkota: val };
                            onUpdateUser(updatedUser);
                            onTriggerSync(updatedUser);
                            setShowLocationModal(false);
                          }}
                          disabled={!user.provinsi}
                          className="w-full text-xs p-2.5 border border-slate-800 bg-slate-950 text-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                        >
                          <option value="" disabled>Pilih Kab/Kota...</option>
                          {kabkotaList.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Obligatory Next Sholat Prayer Countdown Hero Card */}
              <div className="p-4 rounded-3xl bg-gradient-to-tr from-slate-900 to-teal-900 border border-teal-500/20 shadow-lg relative overflow-hidden text-left">
                {/* Background design */}
                <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-gradient-to-tr from-teal-500/10 to-emerald-500/10 rounded-full blur-xl pointer-events-none"></div>

                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-teal-400/80 tracking-wider uppercase">Waktu Sholat Berikutnya</span>
                    <h1 className="text-2xl font-black text-white leading-none mt-1">{nextPrayerName}</h1>
                    <p className="text-[11px] text-teal-300/90 font-mono mt-1">Countdown {countdownStr}</p>
                  </div>
                  
                  {/* Decorative Dial Dial */}
                  <div className="w-12 h-12 rounded-full border-2 border-teal-400/20 flex flex-col items-center justify-center relative shadow bg-black/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></div>
                    <Clock size={16} className="text-teal-400 mt-1" />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => triggerLiveAzan(nextPrayerName)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[10px] flex items-center gap-1 transition-all ${
                        azanPlaying ? "bg-red-500 text-white animate-pulse" : "bg-teal-500 text-white hover:bg-teal-400"
                      }`}
                    >
                      {azanPlaying ? <VolumeX size={10} /> : <Volume2 size={10} />}
                      <span>{azanPlaying ? "Stop Azan" : "Tes Azan"}</span>
                    </button>
                    
                    <button
                      onClick={simulateIncomingAzanAlert}
                      className="px-2.5 py-1.5 rounded-xl font-bold text-[10px] bg-slate-800 text-slate-300 border border-slate-700/60 hover:text-white"
                      title="Kirim Notifikasi Push Simulasi"
                    >
                      Notif Push
                    </button>
                  </div>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoPlayAzan}
                      onChange={(e) => setAutoPlayAzan(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-800 text-teal-500 focus:ring-teal-500 h-3 w-3"
                    />
                    <span className="text-[9px] text-slate-400 font-bold transition-colors">Azan Otomatis</span>
                  </label>
                </div>
              </div>

              {/* Sholat Schedule Grid */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-1">Jadwal Sholat Fardhu</h4>
                  <span className="text-[9px] font-mono text-slate-500">Metode KEMENAG RI</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {prayers.map((prayer) => {
                    const isUpcoming = prayer.name === nextPrayerName;
                    const isCompleted = completedPrayers.includes(prayer.name);
                    return (
                      <div
                        key={prayer.name}
                        onClick={() => onTogglePrayer(prayer.name)}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer select-none duration-300 ${
                          isUpcoming
                            ? "bg-teal-950/40 border-teal-500/50 shadow shadow-teal-500/10 text-teal-200 scale-[1.02]"
                            : isCompleted
                              ? "bg-slate-900 border-slate-800/80 line-through opacity-60 text-slate-400"
                              : "bg-slate-900/40 border-slate-800/40 text-slate-300 hover:border-slate-700/60"
                        }`}
                      >
                        <div className="text-[14px]">{prayer.icon}</div>
                        <h5 className="text-[10px] font-extrabold mt-1">{prayer.name}</h5>
                        <p className="text-[11px] font-mono font-bold mt-0.5">{prayer.time}</p>
                        
                        {/* Checkbox trigger sholat status */}
                        <div className="mt-1 flex items-center justify-center">
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                            isCompleted ? "border-teal-500 bg-teal-500" : "border-slate-800"
                          }`}>
                            {isCompleted && <span className="text-[8px] text-white">✓</span>}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ayat of the Day Widget */}
              {dailyVerse && (
                <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 relative text-left">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <BookOpen size={12} className="text-teal-400" />
                      Ayat Hari Ini
                    </h4>
                    <span className="text-[10px] text-teal-400/80 font-semibold bg-teal-500/10 px-2 py-0.5 rounded-full">
                      Surah {dailyVerse.surahName} : {dailyVerse.verseNo}
                    </span>
                  </div>
                  <div className="space-y-3">
                    <p className="text-right text-lg font-arabic text-white/90 leading-relaxed drop-shadow-sm font-semibold selection:bg-teal-500/30" dir="rtl">
                      {dailyVerse.arab}
                    </p>
                    <p className="text-[11px] text-slate-400 italic font-medium">
                      "{dailyVerse.translation}"
                    </p>
                  </div>
                </div>
              )}

              {/* Tadarus Progress tracking widget */}
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 relative text-left">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <BookOpen size={12} className="text-teal-400" />
                      Pelacakan Tadarus
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Minggu ini: <span className="text-teal-400 font-bold">{totalVersesReadThisWeek}</span> / {user.weeklyGoalVerses} ayat read</p>
                  </div>

                  <button
                    onClick={() => {
                      setLogSurah(surahList[0]?.number || 1);
                      setShowAddLogModal(true);
                    }}
                    className="p-1.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/20 transition-all"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Progress bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400">
                    <span>Progres Target</span>
                    <span>{readingProgressPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${readingProgressPct}%` }}></div>
                   </div>
                </div>

                {/* Recent Tadarus Logs directly on Home */}
                {tadarusLogs.length > 0 ? (
                  <div className="space-y-1.5 mt-2 max-h-[80px] overflow-y-auto">
                    {tadarusLogs.slice(0, 3).map((log) => (
                      <div key={log.id} className="flex justify-between text-[10px] items-center p-1.5 bg-slate-950/40 rounded-lg">
                        <div>
                          <p className="font-semibold text-slate-300">Surah {log.surahName}</p>
                          <p className="text-[8px] text-slate-500">{log.versesReadCount} Ayat • {new Date(log.timestamp).toLocaleDateString()}</p>
                        </div>
                        <span className="text-[8px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-full">Selesai</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 text-center italic py-2">Belum ada riwayat bacaan.</p>
                )}

                {/* Last Read Bookmark Quick Link */}
                {user.lastReadSurah > 0 && (
                  <div className="mt-3.5 pt-2.5 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Penunjuk Terakhir</span>
                      <p className="text-xs font-semibold text-slate-200 mt-0.5">Surah {user.lastReadSurahName} (Ayat {user.lastReadVerse})</p>
                    </div>
                    <button
                      onClick={async () => {
                        const sObj = surahList.find(s => s.number === user.lastReadSurah);
                        if (sObj) {
                          if (!sObj.verses || sObj.verses.length === 0) {
                            setLoadingDetail(true);
                            try {
                              const res = await fetch(`https://equran.id/api/v2/surat/${sObj.number}`);
                              const json = await res.json();
                              if (json && json.code === 200 && json.data) {
                                const detailSurah = mapApiSurahToLocalSurah(json.data);
                                setSurahList(prev => prev.map(s => s.number === sObj.number ? detailSurah : s));
                                setCurrentSurah(detailSurah);
                              }
                            } catch (err) {
                              console.error("Gagal memuat detail surah bookmark:", err);
                              setCurrentSurah(sObj);
                            } finally {
                              setLoadingDetail(false);
                            }
                          } else {
                            setCurrentSurah(sObj);
                          }
                          setLastScreen("home");
                          setActiveTab("surah-detail");
                        }
                      }}
                      className="text-[10px] font-bold text-teal-400 hover:text-teal-300 flex items-center gap-0.5"
                    >
                      <span>Baca</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>
                )}
              </div>

              {/* Sunnah Fasting Reminders */}
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-left">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <Calendar size={12} className="text-teal-400" />
                    Pengingat Puasa Sunnah
                  </h4>
                  <span className="text-[9px] text-teal-400 bg-teal-400/10 px-1.5 py-0.5 rounded-full font-bold">Puasa Dekat</span>
                </div>
                
                <div className="space-y-1.5">
                  {fastingReminders.map(( fasting ) => (
                    <div key={fasting.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-800 hover:border-slate-700/60 transition-all">
                      <div>
                        <h5 className="text-xs font-bold text-slate-200">{fasting.title}</h5>
                        <p className="text-[9px] font-mono text-slate-500">{fasting.date} • {fasting.type}</p>
                      </div>
                      
                      <button
                        onClick={() => {
                          onToggleFasting(fasting.id);
                          setNotification({
                            title: `Pengingat Puasa ${fasting.title}`,
                            body: fasting.isEnabled ? `Notifikasi dinonaktifkan.` : `Berhasil menyalakan Alarm sahur & buka puasa!`
                          });
                          setShowNotification(true);
                          setTimeout(() => setShowNotification(false), 2000);
                        }}
                        className={`p-1.5 rounded-lg border transition-all ${
                          fasting.isEnabled
                            ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                            : "bg-slate-800 border-slate-700/40 text-slate-400"
                        }`}
                      >
                        <Bell size={12} className={fasting.isEnabled ? "animate-bounce" : ""} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 4: AL-QURAN SCREEN */}
          {activeTab === "quran" && (
            <div className="p-4 space-y-4">
              <div className="sticky top-0 z-10 py-1 bg-slate-950/80 backdrop-blur-md">
                <h3 className="text-base font-bold text-left">Al-Qur'an Al-Karim</h3>
                <p className="text-[10px] text-slate-400 text-left">Klik surah untuk membuka isi ayat dan terjemahan lengkap.</p>
                
                {/* Search Bar */}
                <div className="relative mt-2">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={quranSearch}
                    onChange={(e) => setQuranSearch(e.target.value)}
                    className="w-full text-xs p-2.5 pl-9 rounded-2xl border border-slate-800 bg-slate-900/50 focus:outline-none focus:border-teal-500 placeholder-slate-500"
                    placeholder="Cari Surah (cth. Al-fatihah, Kahf)..."
                  />
                </div>
              </div>

              {/* Quran List */}
              <div className="space-y-1.5">
                {loadingList ? (
                  <div className="space-y-3 py-10 text-center">
                    <RefreshCw className="animate-spin text-emerald-500 mx-auto" size={20} />
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Mengunduh 114 Surah v2.0...</p>
                  </div>
                ) : (
                  surahList
                    .filter(s => s.englishName.toLowerCase().includes(quranSearch.toLowerCase()) || s.englishNameTranslation.toLowerCase().includes(quranSearch.toLowerCase()))
                    .map((surah) => (
                      <div
                        key={surah.number}
                        onClick={async () => {
                          setLastScreen(activeTab);
                          setCurrentSurah(surah);
                          setActiveTab("surah-detail");
                          if (!surah.verses || surah.verses.length === 0) {
                            setLoadingDetail(true);
                            try {
                              const res = await fetch(`https://equran.id/api/v2/surat/${surah.number}`);
                              const json = await res.json();
                              if (json && json.code === 200 && json.data) {
                                const detailSurah = mapApiSurahToLocalSurah(json.data);
                                setSurahList(prev => prev.map(s => s.number === surah.number ? detailSurah : s));
                                setCurrentSurah(detailSurah);
                              }
                            } catch (err) {
                              console.error("Gagal memuat detail surah:", err);
                            } finally {
                              setLoadingDetail(false);
                            }
                          }
                        }}
                        className="p-3 bg-slate-900/40 border border-slate-850 rounded-2xl flex items-center justify-between hover:border-emerald-500/40 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-450 text-emerald-400">
                            {surah.number}
                          </div>
                          <div className="text-left">
                            <h4 className="text-xs font-black text-slate-200">{surah.englishName}</h4>
                            <span className="text-[10px] text-slate-500">{(surah.revelationType === "Meccan" || surah.revelationType === "Meccan") ? "Makkiyyah" : "Madaniyyah"} • {surah.numberOfVerses} Ayat</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-base text-emerald-400 font-bold font-sans">{surah.name}</span>
                          <p className="text-[9px] text-slate-500">{surah.englishNameTranslation}</p>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* SCREEN 5: SURAH DETAIL PAGE */}
          {activeTab === "surah-detail" && currentSurah && (
            <div className="p-4 text-left">
              <div className="flex items-center gap-1.5 mb-3">
                <button
                  onClick={() => {
                    // Pause active audio before exiting
                    if (audioInstanceRef.current) {
                      audioInstanceRef.current.pause();
                      audioInstanceRef.current = null;
                      setAudioPlaying(null);
                    }
                    setActiveTab(lastScreen === "surah-detail" ? "quran" : lastScreen);
                  }}
                  className="p-1 px-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-1 transition-all"
                >
                  <ChevronLeft size={16} />
                  <span>Kembali</span>
                </button>
                <span className="text-[10px] text-slate-500 ml-auto font-bold uppercase">
                  {(currentSurah.revelationType === "Meccan" || currentSurah.revelationType === "Meccan") ? "Makkiyyah" : "Madaniyyah"}
                </span>
              </div>

              {/* Surah Header Card with luxury gold style */}
              <div className="p-5 rounded-3xl bg-gradient-to-tr from-slate-950 to-teal-900 border border-teal-500/20 text-center shadow-lg mb-3 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-1 font-mono text-[9px] text-teal-400/40">NO. {currentSurah.number}</div>
                <h2 className="text-lg font-black text-white">{currentSurah.englishName}</h2>
                <p className="text-xs text-teal-300 font-semibold">{currentSurah.englishNameTranslation}</p>
                <div className="w-16 h-px bg-teal-500/30 mx-auto my-3"></div>
                <p className="text-2xl text-emerald-400 font-bold">{currentSurah.name}</p>
                <p className="text-[10px] text-slate-400 mt-1">{currentSurah.numberOfVerses} Ayat</p>
              </div>

              {/* High-Fidelity Audio Qari Selection Dropdown */}
              <div className="flex items-center justify-between bg-slate-900/50 border border-slate-850/60 px-3.5 py-2.5 rounded-2xl mb-4 text-[10px] font-semibold text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Volume2 size={12} className="text-emerald-400" />
                  Qari Audio:
                </span>
                <select
                  value={selectedQari}
                  onChange={(e) => {
                    setSelectedQari(e.target.value);
                    if (audioInstanceRef.current) {
                      audioInstanceRef.current.pause();
                      audioInstanceRef.current = null;
                      setAudioPlaying(null);
                    }
                  }}
                  className="bg-slate-950 border border-slate-800 text-[10px] text-emerald-400 font-bold py-1 px-2 rounded-xl focus:outline-none focus:border-emerald-500"
                >
                  <option value="05">Misyari Rasyid Al-Afasy</option>
                  <option value="03">Abdurrahman As-Sudais</option>
                  <option value="01">Abdullah Al-Juhany</option>
                  <option value="02">Abdul Muhsin Al-Qasim</option>
                  <option value="04">Ibrahim Al-Dossari</option>
                  <option value="06">Yasser Al-Dosari</option>
                </select>
              </div>

              {loadingDetail ? (
                <div className="space-y-3 py-14 text-center">
                  <RefreshCw className="animate-spin text-emerald-500 mx-auto" size={20} />
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Mengambil teks ayat Al-Quran...</p>
                </div>
              ) : (
                <>
                  {/* Basmalah block */}
                  {currentSurah.number !== 1 && currentSurah.number !== 9 && (
                    <div className="text-center py-4 text-lg font-sans text-emerald-300 tracking-wider">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </div>
                  )}

                  {/* Verses Column */}
                  <div className="space-y-4">
                    {currentSurah.verses && currentSurah.verses.map((verse) => {
                      const isLastSavedRead = user.lastReadSurah === currentSurah.number && user.lastReadVerse === verse.number;
                      const isVersePlaying = audioPlaying?.surahNum === currentSurah.number && audioPlaying?.verseNum === verse.number;

                      return (
                        <div
                          key={verse.number}
                          className={`p-3.5 rounded-2xl border transition-all ${
                            isLastSavedRead 
                              ? "bg-teal-950/30 border-teal-500/60 shadow"
                              : "bg-slate-900/30 border-slate-850/50 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between border-b border-slate-800/40 pb-2 mb-2">
                            <span className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] font-mono text-teal-400 font-semibold">
                              {verse.number}
                            </span>

                            <div className="flex items-center gap-1.5">
                              {/* Audio trigger */}
                              <button
                                onClick={() => playVerseAudio(currentSurah.number, verse.number, (verse as any).audio)}
                                className={`p-1.5 rounded-lg border transition-all ${
                                  isVersePlaying 
                                    ? "bg-red-500/20 border-red-500/40 text-red-400 animate-pulse"
                                    : "bg-slate-900 border-slate-800 text-slate-450 hover:text-slate-100"
                                }`}
                                title="Nyalakan suara ayat"
                              >
                                {isVersePlaying ? <Pause size={11} /> : <Play size={11} />}
                              </button>

                              {/* Bookmark / Mark progress */}
                              <button
                                onClick={() => handleMarkAsRead(currentSurah, verse)}
                                className={`p-1.5 rounded-lg border transition-all ${
                                  isLastSavedRead
                                    ? "bg-teal-500/20 border-teal-500/40 text-teal-400"
                                    : "bg-slate-900 border-slate-800 text-slate-450 hover:text-slate-100"
                                }`}
                                title="Tandai Terakhir Dibaca"
                              >
                                <Bookmark size={11} className={isLastSavedRead ? "fill-current" : ""} />
                              </button>
                            </div>
                          </div>

                          {/* Arabic script with Swiss grid */}
                          <p className="text-xl text-slate-100 font-normal leading-relaxed text-right font-sans my-3 tracking-wide" dir="rtl">
                            {verse.text}
                          </p>

                          {/* Transliteration and Indonesian translation */}
                          <p className="text-[10px] text-teal-400 italic leading-snug">{verse.transliteration}</p>
                          <p className="text-[11px] text-slate-355 leading-snug mt-1.5">{verse.translation}</p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* SCREEN 6: DAILY SUPPLIANCES (DOA) */}
          {activeTab === "doa" && (
            <div className="p-4 space-y-4">
              <div className="sticky top-0 z-10 py-1 bg-slate-950/80 backdrop-blur-md">
                <h3 className="text-base font-bold text-left">Doa - Husnul Muslim</h3>
                <p className="text-[10px] text-slate-400 text-left">Panduan do’a harian otentik bersumber dari Hadis dan Quran.</p>
                
                {/* Search Bar */}
                <div className="relative mt-2">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={doaSearch}
                    onChange={(e) => setDoaSearch(e.target.value)}
                    className="w-full text-xs p-2.5 pl-9 rounded-2xl border border-slate-800 bg-slate-900/50 focus:outline-none focus:border-teal-500 placeholder-slate-500"
                    placeholder="Cari Doa (makan, tidur, orang tua)..."
                  />
                </div>

                {/* Categories */}
                <div className="flex gap-1.5 overflow-x-auto py-2 scrollbar-none sticky">
                  {["Semua", ...Array.from(new Set(doaList.map(d => d.category)))].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold border shrink-0 transition-all ${
                        selectedCategory === cat
                          ? "bg-teal-500 border-teal-500 text-white"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Doa Cards */}
              <div className="space-y-3">
                {loadingDoa ? (
                  <div className="space-y-3 py-10 text-center">
                    <RefreshCw className="animate-spin text-emerald-500 mx-auto" size={20} />
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Mengunduh Ratusan Doa...</p>
                  </div>
                ) : (
                  doaList
                    .filter(doa => selectedCategory === "Semua" || doa.category === selectedCategory)
                    .filter(doa => doa.title.toLowerCase().includes(doaSearch.toLowerCase()) || doa.translation.toLowerCase().includes(doaSearch.toLowerCase()))
                    .map((doa) => (
                    <div
                      key={doa.id}
                      className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl text-left space-y-2.5 hover:border-slate-850"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800/40 pb-1.5">
                        <h4 className="text-xs font-black text-slate-100">{doa.title}</h4>
                        <span className="text-[8px] font-mono font-bold text-teal-400 bg-teal-400/10 px-1.5 py-0.5 rounded-full uppercase">
                          {doa.category}
                        </span>
                      </div>
                      
                      <p className="text-base text-slate-100 font-sans leading-relaxed text-right my-1.5" dir="rtl">
                        {doa.arabic}
                      </p>

                      <p className="text-[10px] text-teal-400 font-mono italic leading-relaxed">{doa.latin}</p>
                      <p className="text-[11px] text-slate-350 leading-relaxed">{doa.translation}</p>
                      <div className="text-[8px] font-mono text-slate-500 text-right">Sumber: {doa.source}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* SCREEN 7: ANALYTICS & STATS (STATS) */}
          {activeTab === "stats" && (
            <div className="p-4 space-y-4">
              <h3 className="text-base font-bold text-left">Wadah Amal & Statistik</h3>
              <p className="text-[10px] text-slate-400 text-left">Pantau konsistensi ibadah harian berkat bagan interaktif di mobile.</p>

              {/* Worship Score Widget */}
              <div className="p-4 rounded-3xl bg-gradient-to-tr from-slate-900 to-emerald-950 border border-emerald-500/15 text-left text-white shadow-md">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400">Skor Konsistensi Ibadah</h4>
                    <span className="text-[10px] text-emerald-300/80">Update Terakhir: Hari ini</span>
                  </div>
                  <div className="w-10 h-10 rounded-full border border-emerald-400 flex items-center justify-center font-bold text-xs bg-black/20 text-emerald-400">
                    88%
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="p-2 bg-black/25 rounded-2xl border border-emerald-500/10">
                    <span className="text-[9px] text-emerald-400 font-mono block">Streak</span>
                    <strong className="text-base text-white">{user.streakCount} Hari</strong>
                  </div>
                  <div className="p-2 bg-black/25 rounded-2xl border border-emerald-500/10">
                    <span className="text-[9px] text-emerald-400 font-mono block">Weekly Quran</span>
                    <strong className="text-base text-white">{totalVersesReadThisWeek} Ayat</strong>
                  </div>
                  <div className="p-2 bg-black/25 rounded-2xl border border-emerald-500/10">
                    <span className="text-[9px] text-emerald-400 font-mono block">Sholat Fardhu</span>
                    <strong className="text-base text-white">{completedPrayers.length}/5</strong>
                  </div>
                </div>
              </div>

              {/* Simulated Chart representing Weekly Stats */}
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-left">
                <h4 className="text-xs font-bold text-slate-200">Statistik Tadarus Mingguan</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Jumlah ayat yang dibaca per hari dalam minggu ini.</p>
                
                {/* Micro Bar Chart */}
                <div className="flex items-end justify-between h-20 pt-4 px-2 mt-2 border-b border-slate-800">
                  {[
                    { day: "Sn", count: 8 },
                    { day: "Sl", count: 12 },
                    { day: "Rb", count: totalVersesReadThisWeek > 0 ? Math.round(totalVersesReadThisWeek / 1.5) : 10 },
                    { day: "Km", count: 18 },
                    { day: "Jm", count: 5 },
                    { day: "Sb", count: 20 },
                    { day: "Mg", count: totalVersesReadThisWeek }
                  ].map((x, idx) => {
                    const maxCount = 30;
                    const heightPct = Math.min(100, Math.round((x.count / maxCount) * 100));
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1 flex-1 group">
                        <div className="text-[9px] opacity-0 group-hover:opacity-100 text-teal-400 font-mono transition-opacity">{x.count}</div>
                        <div className="w-4 bg-slate-800 rounded-t-sm h-14 relative">
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-teal-600 to-teal-400 rounded-t-sm transition-all duration-500" style={{ height: `${heightPct}%` }}></div>
                        </div>
                        <span className="text-[9px] text-slate-500 font-bold mt-1">{x.day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Worship Consistency Calendar List */}
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-left">
                <h4 className="text-xs font-bold text-slate-200">Riwayat Beribadah Terkini</h4>
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <div>
                        <h5 className="font-extrabold text-slate-200">Sholat Dzuhur Berjamaah</h5>
                        <p className="text-[9px] text-slate-500 font-mono">Diselesaikan pada 11:51</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">+10 Pts</span>
                  </div>

                  {tadarusLogs.slice().reverse().map((log) => (
                    <div key={log.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60 transition-all">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                        <div>
                          <h5 className="font-extrabold text-slate-200">Membaca Surah {log.surahName}</h5>
                          <p className="text-[9px] text-slate-500 font-mono">Ayat {log.startVerse} s/d {log.endVerse} ({log.versesReadCount} ayat)</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded-full">+{log.versesReadCount * 5} Pts</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 8: PROFILE / CLOUD SYNC PAGE (PROFILE) */}
          {activeTab === "profile" && (
            <div className="p-4 space-y-4 text-left">
              <h3 className="text-base font-bold">Cloud Sync & Identitas</h3>
              
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 flex items-center justify-center font-bold text-white text-base">
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200 leading-snug">{user.fullName}</h4>
                  <span className="text-[10px] text-slate-500 leading-snug block">{user.email}</span>
                  <span className="text-[9px] text-teal-400 bg-teal-400/10 px-1.5 py-0.5 rounded-full font-bold inline-block mt-1">Firestore Active</span>
                </div>
              </div>

              {/* Cloud Sync Controller Widget */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl space-y-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Database size={12} className="text-teal-400" />
                      Status Database Cloud
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">Sinkronkan progres beribadah antar perangkat secara lancar.</p>
                  </div>
                  
                  {syncing ? (
                    <RefreshCw size={14} className="text-teal-400 animate-spin" />
                  ) : (
                    <span className="w-2.5 h-2.5 bg-teal-400 rounded-full border border-teal-400"></span>
                  )}
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[9px] space-y-1 text-slate-400">
                  <div className="flex justify-between">
                    <span>UserID:</span>
                    <span className="font-bold text-slate-300">{user.userId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Terakhir Sync:</span>
                    <span className="text-slate-300">{user.lastSyncTime ? new Date(user.lastSyncTime).toLocaleTimeString() : "Belum Pernah"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Transaksi:</span>
                    <span className="text-teal-400 font-semibold">{syncing ? "SINKRONISASI AKTIF" : "UP-TO-DATE SINC"}</span>
                  </div>
                </div>

                <button
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="w-full py-2 px-3 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 text-white shadow shadow-teal-500/10 cursor-pointer"
                >
                  <RefreshCw size={12} className={syncing ? "animate-spin" : ""} />
                  <span>{syncing ? "Sedang Menyinkronkan..." : "Sinkronkan Sekarang ke Cloud"}</span>
                </button>
              </div>

              {/* Log Out option */}
              <button
                onClick={async () => {
                  const { logoutUser } = await import("../lib/auth");
                  await logoutUser();
                  onUpdateUser({
                    userId: "",
                    email: "",
                    fullName: "",
                    provinsi: "",
                    kabkota: "",
                    lastReadSurah: 1,
                    lastReadSurahName: "Al-Fatihah",
                    lastReadVerse: 1,
                    weeklyGoalVerses: 50,
                    streakCount: 0,
                    lastSyncTime: ""
                  });
                  setNotification({
                    title: "Keluar Berhasil",
                    body: "Akun telah keluar dan sinkronisasi Cloud dihentikan."
                  });
                  setShowNotification(true);
                  setTimeout(() => setShowNotification(false), 2000);
                  setActiveTab("home");
                }}
                className="w-full p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold rounded-2.5 shadow rounded-xl flex items-center justify-center gap-1.5"
              >
                <LogOut size={12} />
                <span>Keluar Akun</span>
              </button>
            </div>
          )}

        </div>

        {/* Home Pointer Indicator for iOS / Navigation Bar for Android */}
        {isIos ? (
          <div className="absolute bottom-1 w-[130px] h-1.5 left-1/2 -translate-x-1/2 bg-slate-300/60 rounded-full z-40 mb-1"></div>
        ) : (
          <div className="absolute bottom-1.5 left-0 right-0 h-6 flex items-center justify-center gap-10 z-40 pb-1">
            <span className="w-2.5 h-2.5 border-2 border-slate-400 rotate-45 transform"></span>
            <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-400"></span>
            <span className="w-3 h-2 border-l-2 border-t-2 border-slate-400 -rotate-45 transform"></span>
          </div>
        )}

      </div>

      {/* CUSTOM ADD TADARUS LOG INPUT MODAL OR DIALOG */}
      {showAddLogModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl w-full max-w-sm text-left shadow-2xl relative">
            <h3 className="font-extrabold text-slate-100 text-sm flex items-center gap-1.5 mb-1.5">
              <BookOpen size={16} className="text-teal-400" />
              Mulai Sesi Baca Quran (Tadarus)
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">Catat jumlah ayat Al-Quran yang selesai Anda baca hari ini untuk diunggah ke Firestore cloud.</p>
            
            <form onSubmit={handleAddCustomTadarusLog} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1">Pilih Surah</label>
                <select
                  value={logSurah}
                  onChange={(e) => setLogSurah(Number(e.target.value))}
                  className="w-full text-xs p-2.5 border border-slate-800 bg-slate-950 rounded-xl focus:border-teal-500 focus:outline-none"
                >
                  {surahList.map(s => (
                    <option key={s.number} value={s.number}>Surah {s.number}. {s.englishName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1">Ayat Mulai</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={logStartVerse}
                    onChange={(e) => setLogStartVerse(Math.max(1, Number(e.target.value)))}
                    className="w-full text-xs p-2.5 border border-slate-800 bg-slate-950 rounded-xl focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1">Ayat Selesai</label>
                  <input
                    type="number"
                    min={logStartVerse}
                    required
                    value={logEndVerse}
                    onChange={(e) => setLogEndVerse(Math.max(logStartVerse, Number(e.target.value)))}
                    className="w-full text-xs p-2.5 border border-slate-800 bg-slate-950 rounded-xl focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddLogModal(false)}
                  className="flex-1 py-2 text-center text-xs font-bold rounded-xl border border-slate-800 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1 bg-teal-500 hover:bg-teal-400 text-white font-bold text-xs rounded-xl shadow-lg"
                >
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
