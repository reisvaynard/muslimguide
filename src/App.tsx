import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Smartphone, 
  Database, 
  Code, 
  Github, 
  Download, 
  Sparkles, 
  CheckCircle, 
  HelpCircle,
  FileText,
  Volume2,
  Calendar,
  Layers,
  Heart,
  TrendingUp,
  Info
} from "lucide-react";
import DeviceSimulator from "./components/DeviceSimulator";
import CodeExplorer from "./components/CodeExplorer";
import DatabaseDashboard from "./components/DatabaseDashboard";
import { UserProgress, TadarusLog, FastingReminder } from "./types";

export default function App() {
  // Primary Workspace Mode View: "simulator" (Device/Console) or "codebase" (IDE explorer)
  const [activeWorkspaceMode, setActiveWorkspaceMode] = useState<"simulator" | "codebase">("simulator");

  // Global State for Unified Simulation
  const [user, setUser] = useState<UserProgress>({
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

  const [tadarusLogs, setTadarusLogs] = useState<TadarusLog[]>([
    {
      id: "9021",
      surahNumber: 1,
      surahName: "Al-Fatihah",
      startVerse: 1,
      endVerse: 7,
      versesReadCount: 7,
      timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString() // 1.5 days ago
    },
    {
      id: "9022",
      surahNumber: 112,
      surahName: "Al-Ikhlas",
      startVerse: 1,
      endVerse: 4,
      versesReadCount: 4,
      timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString() // 12 hours ago
    }
  ]);

  const [completedPrayers, setCompletedPrayers] = useState<string[]>(["Subuh", "Dzuhur"]);

  const [fastingReminders, setFastingReminders] = useState<FastingReminder[]>([
    {
      id: "fast-1",
      title: "Puasa Senin & Kamis",
      date: "Senin besok",
      type: "Senin-Kamis",
      isEnabled: true
    },
    {
      id: "fast-2",
      title: "Ayyamul Bidh - 13 Dzulhijjah",
      date: "Dalam 5 hari lagi",
      type: "Ayyamul Bidh",
      isEnabled: false
    },
    {
      id: "fast-3",
      title: "Puasa Sunnah Arafah",
      date: "9 Dzulhijjah",
      type: "Arafah",
      isEnabled: true
    }
  ]);

  // Sync animation handler states
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncPayload, setSyncPayload] = useState<any>(null);
  const [syncHistoryNum, setSyncHistoryNum] = useState<number>(0);

  useEffect(() => {
    if (user.userId && user.userId !== "guest_user") {
      import("./lib/tadarus").then(({ getUserTadarusLogs }) => {
        getUserTadarusLogs(user.userId).then((logs) => {
          setTadarusLogs(logs);
        });
      });
    }
  }, [user.userId]);

  const handleUpdateUser = (updated: UserProgress) => {
    setUser(updated);
  };

  const handleAddTadarusLog = async (newLog: TadarusLog) => {
    if (user.userId && user.userId !== "guest_user") {
      const { addTadarusLogToFirestore } = await import("./lib/tadarus");
      const logWithUser = { ...newLog, userId: user.userId };
      const savedLog = await addTadarusLogToFirestore(logWithUser);
      if (savedLog) {
        setTadarusLogs((prev) => [savedLog, ...prev]);
      }
    } else {
      setTadarusLogs((prev) => [newLog, ...prev]);
    }
  };

  const handleTogglePrayer = (prayerName: string) => {
    setCompletedPrayers((prev) => {
      if (prev.includes(prayerName)) {
        return prev.filter((p) => p !== prayerName);
      } else {
        return [...prev, prayerName];
      }
    });
  };

  const handleToggleFasting = (id: string) => {
    setFastingReminders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isEnabled: !f.isEnabled } : f))
    );
  };

  // Sync trigger representing Firestore Cloud interaction
  const handleTriggerSync = (localData: any) => {
    setSyncing(true);
    setSyncPayload(localData);

    // Simulate an async HTTP TLS write handshake pipeline back to firestore
    setTimeout(() => {
      setSyncing(false);
      setSyncHistoryNum((prev) => prev + 1);
      setUser((prev) => ({
        ...prev,
        lastSyncTime: new Date().toISOString()
      }));
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* GLOBAL BACKGROUND ELEMENTS */}
      <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-emerald-950/15 via-transparent to-transparent pointer-events-none"></div>
      
      {/* TOP DECORATIVE HEAD LINE - Clean & Elegant Swiss Layout */}
      <header className="border-b border-slate-800 bg-[#020617]/85 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo & Brand Details */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Compass className="animate-spin-slow text-emerald-500" size={22} />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black tracking-tight text-white font-display">Muslim Guide Android & iOS</h1>
                <span className="p-0.5 px-2 bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-400 rounded-full uppercase tracking-wider">
                  FLUTTER 3
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Aplikasi panduan muslim modern kelas dunia dengan sistem visual Clean Architecture.
              </p>
            </div>
          </div>

          {/* Core Navigation Switchers for Workspace */}
          <div className="flex bg-slate-900/50 border border-slate-800 p-1 rounded-2xl text-xs sm:text-sm self-start md:self-auto shadow-inner shadow-black/45">
            <button
              onClick={() => setActiveWorkspaceMode("simulator")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                activeWorkspaceMode === "simulator"
                  ? "bg-emerald-500 text-slate-950 shadow shadow-emerald-500/15"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Smartphone size={16} />
              <span>Mobile Simulator & Firestore</span>
            </button>
            <button
              onClick={() => setActiveWorkspaceMode("codebase")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                activeWorkspaceMode === "codebase"
                  ? "bg-emerald-500 text-slate-950 shadow shadow-emerald-500/15"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Code size={16} />
              <span>Clean Architecture Codebase</span>
            </button>
          </div>

        </div>
      </header>

      {/* WORKSPACE MIDDLE EXPLANATION CARDS */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* Quick Intro Banner */}
        <div className="p-4 sm:p-6 bg-slate-900/50 border border-slate-800 rounded-3xl text-left flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-lg">
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-100 text-sm sm:text-base flex items-center gap-1.5 font-display">
              <Sparkles className="text-emerald-450" size={16} />
              Pusat Pengembangan & Desain Kelas Dunia {"(Muslim Guide)"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
              Alat ini adalah simulator interaktif dan pusat kode <strong>Flutter Clean Architecture</strong> yang terintegrasi secara penuh. Anda dapat melacak progres ibadah, menguji automatic azans, mensimulasikan login Firestore awan, serta menjelajahi struktur direktori Domain, Data, dan Presentation layer Flutter yang siap didorong ke GitHub Anda.
            </p>
          </div>
          
          <button
            onClick={() => setActiveWorkspaceMode(activeWorkspaceMode === "simulator" ? "codebase" : "simulator")}
            className="px-4 py-2 bg-slate-800/40 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 font-extrabold text-xs sm:text-sm border border-slate-705/80 rounded-2xl shrink-0 transition-all flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
          >
            {activeWorkspaceMode === "simulator" ? (
              <>
                <Code size={14} />
                <span>Lihat Folder Kode Dart</span>
              </>
            ) : (
              <>
                <Smartphone size={14} />
                <span>Kembali ke Simulator Hp</span>
              </>
            )}
          </button>
        </div>

        {/* WORKSPACE MODE CONTAINER */}
        <div className="flex-1 min-h-[550px] transition-all">
          
          {/* WORKSPACE 1: MOBILE SIMULATOR AND CLOUD FIRESTORE ROW (SPLIT LAYOUT) */}
          {activeWorkspaceMode === "simulator" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Premium Device Simulator */}
              <div className="xl:col-span-5 flex justify-center">
                <DeviceSimulator
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onTriggerSync={handleTriggerSync}
                  syncing={syncing}
                  onAddTadarusLog={handleAddTadarusLog}
                  tadarusLogs={tadarusLogs}
                  completedPrayers={completedPrayers}
                  onTogglePrayer={handleTogglePrayer}
                  fastingReminders={fastingReminders}
                  onToggleFasting={handleToggleFasting}
                />
              </div>

              {/* Right Column: Simulated Google Cloud Firestore Console */}
              <div className="xl:col-span-7 h-full">
                <DatabaseDashboard
                  user={user}
                  tadarusLogs={tadarusLogs}
                  completedPrayers={completedPrayers}
                  fastingReminders={fastingReminders}
                  syncing={syncing}
                  syncPayload={syncPayload}
                  syncHistoryNum={syncHistoryNum}
                />
              </div>

            </div>
          )}

          {/* WORKSPACE 2: CODEBASE INTERACTIVE IDE EXPLORER */}
          {activeWorkspaceMode === "codebase" && (
            <div className="w-full">
              <CodeExplorer />
            </div>
          )}

        </div>

        {/* EXPLAINER BENFIT CARDS - Swiss Grid System */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mt-4">
          
          <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-2 relative shadow overflow-hidden">
            <span className="p-1 px-2.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block uppercase tracking-widest mb-1">
              Architecture Layer
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-1">
              <Layers size={16} />
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-100 font-display">Clean Architecture Murni</h4>
            <p className="text-[11px] text-slate-450 leading-relaxed">
              Memisahkan Domain Layer (Entities, Use cases), Data Layer (Repositories, Models, Cache sources, Firestore API), dan Presentation Layer (Bloc, UI pages) agar kode modular dan mudah dites.
            </p>
          </div>

          <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-2 relative shadow overflow-hidden">
            <span className="p-1 px-2.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block uppercase tracking-widest mb-1">
              Worship Sync
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-1">
              <Database size={16} />
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-100 font-display">Cloud Firestore Offline Sync</h4>
            <p className="text-[11px] text-slate-450 leading-relaxed">
              Mendukung sinkronisasi state instan antara SQLite/SharedPreferences cache lokal dengan Google Cloud Firestore saat perangkat online, mencegah hilangnya riwayat tadarus.
            </p>
          </div>

          <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-2 relative shadow overflow-hidden">
            <span className="p-1 px-2.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block uppercase tracking-widest mb-1">
              Local Alerts
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-550 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-1">
              <Volume2 size={16} />
            </div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-100 font-display">Azan & Sunnah Push Alarm</h4>
            <p className="text-[11px] text-slate-450 leading-relaxed">
              Menggunakan <code className="text-emerald-400 font-mono text-[10px]">flutter_local_notifications</code> dikombinasikan dengan pemantauan lokasi GPS otomatis untuk pemicu notifikasi azan dan sahur.
            </p>
          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 py-6 px-6 text-center text-[11px] text-slate-500 mt-auto bg-[#020617]">
        <div className="w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Muslim Guide Clean Architecture Simulator. Diproduksi untuk kualitas visual premium ala firma top dunia.</p>
          <div className="flex items-center gap-3 font-mono">
            <span className="text-[10px] text-emerald-555 text-emerald-500">Port 3000 mapping: OK</span>
            <span className="text-[10px] text-slate-800">|</span>
            <span className="text-[10px] text-slate-500 animate-pulse">Running live</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
