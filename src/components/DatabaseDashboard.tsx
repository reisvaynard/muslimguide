import React, { useState } from "react";
import { Database, ShieldAlert, CheckCircle, RefreshCw, Layers, HelpCircle, FileText, Info, Code, Play } from "lucide-react";
import { TadarusLog, UserProgress, FastingReminder } from "../types";

interface DatabaseDashboardProps {
  user: UserProgress;
  tadarusLogs: TadarusLog[];
  completedPrayers: string[];
  fastingReminders: FastingReminder[];
  syncing: boolean;
  syncPayload: any;
  syncHistoryNum: number;
}

export default function DatabaseDashboard({
  user,
  tadarusLogs,
  completedPrayers,
  fastingReminders,
  syncing,
  syncPayload,
  syncHistoryNum
}: DatabaseDashboardProps) {
  const [activeConsoleTab, setActiveConsoleTab] = useState<string>("data-viewer");

  // Format date helper
  const formatDate = (isoStr: string) => {
    if (!isoStr) return "-";
    const d = new Date(isoStr);
    return d.toLocaleTimeString() + " " + d.toLocaleDateString();
  };

  // Simulated transaction logs based on user actions
  const getSimulatedLogs = () => {
    const logs = [];
    if (user.userId) {
      logs.push({
        time: user.lastSyncTime || new Date().toISOString(),
        type: "AUTH",
        msg: `FirebaseAuth: User logged in UID=${user.userId} (${user.fullName})`,
        status: "SUCCESS"
      });
    }
    
    tadarusLogs.forEach((l, idx) => {
      logs.push({
        time: l.timestamp,
        type: "WRITE",
        msg: `Firestore: Added document /users/${user.userId || "guest"}/tadarus_logs/${l.id}`,
        status: "SUCCESS"
      });
    });

    if (completedPrayers.length > 0) {
      logs.push({
        time: new Date().toISOString(),
        type: "UPDATE",
        msg: `Firestore: Set /users/${user.userId || "guest"}/worship_streaks/today with prayers=[${completedPrayers.join(", ")}]`,
        status: "SUCCESS"
      });
    }

    if (syncHistoryNum > 0) {
      logs.push({
        time: user.lastSyncTime || new Date().toISOString(),
        type: "SYNC",
        msg: `Firestore: Handshake Sync OK. Uploaded state of device with payload length: ~${JSON.stringify(syncPayload).length} bytes`,
        status: "SUCCESS"
      });
    }

    // Default startup log
    logs.unshift({
      time: new Date(Date.now() - 60000).toISOString(),
      type: "SYSTEM",
      msg: "Cloud Firestore Database Console initialized. Port 3000 mapping OK.",
      status: "SUCCESS"
    });

    return logs.reverse().slice(0, 8);
  };

  const dbLogs = getSimulatedLogs();

  return (
    <div className="flex flex-col h-full bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden text-left" id="database-dashboard">
      {/* Console Header */}
      <div className="bg-[#020617]/80 p-5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
              <Database size={12} className="animate-pulse" />
              Live Simulated Firestore
            </span>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-bold">
              <CheckCircle size={10} /> Online
            </span>
          </div>
          <h2 className="text-base font-black text-slate-100 mt-1.5 flex items-center gap-2 font-display">
            Konsol Sinkronisasi Awan & Data Terdistribusi
          </h2>
          <p className="text-[11px] text-slate-450 mt-0.5">
            Lihat bagaimanakah data tersimpan di <strong>Google Cloud Firestore</strong> dari mobile secara real-time.
          </p>
        </div>

        <div className="flex bg-slate-950 border border-slate-800 p-0.5 rounded-xl text-xs shrink-0 self-start md:self-auto">
          <button
            onClick={() => setActiveConsoleTab("data-viewer")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeConsoleTab === "data-viewer" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Data Viewer
          </button>
          <button
            onClick={() => setActiveConsoleTab("cloud-logs")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeConsoleTab === "cloud-logs" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Sync Transactions
          </button>
        </div>
      </div>

      {/* Real-time Content Display */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4">
        
        {/* VIEW 1: FIRESTORE DATA COLLECTIONS */}
        {activeConsoleTab === "data-viewer" && (
          <div className="space-y-4">
            
            {/* Sync Informative alert */}
            <div className="p-3.5 bg-emerald-500/5 border border-emerald-555 border-emerald-500/20 rounded-2xl flex items-start gap-2.5">
              <Info size={14} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-300 leading-snug">
                <strong>Cara Kerja Sinkronisasi:</strong> Ketika Anda login di handphone, database Firestore di kanan ini memuat koleksi <code className="text-emerald-400">users</code> dan sub-koleksi membaca <code className="text-emerald-400">tadarus_logs</code>. Coba baca Al-Quran atau ketuk Sholat di simulator, data Anda akan langsung terkirim ke awan.
              </p>
            </div>

            {/* Grid for users collection */}
            <div className="space-y-2">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Collection: /users/</span>
              
              {!user.userId ? (
                <div className="p-6 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                  <ShieldAlert size={20} className="text-slate-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-450 font-bold">Simulator Belum Login</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Silahkan ketuk menu 'Sync' di navigasi bawah simulator untuk melakukan login.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* User document card */}
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs relative">
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 text-[8px] font-mono font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded">
                      Document: {user.userId}
                    </div>
                    <h4 className="font-bold text-slate-200">Data Profil User</h4>
                    <div className="space-y-1 font-mono text-[10px] text-slate-450 pt-1.5">
                      <div className="flex justify-between">
                        <span>fullName:</span>
                        <span className="text-slate-200">{user.fullName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>email:</span>
                        <span className="text-slate-200">{user.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>provinsi:</span>
                        <span className="text-emerald-400">{user.provinsi || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>kabkota:</span>
                        <span className="text-emerald-400">{user.kabkota || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>lastReadSurah:</span>
                        <span className="text-emerald-400 font-bold">{user.lastReadSurah || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>lastReadVerse:</span>
                        <span className="text-emerald-400 font-bold">{user.lastReadVerse || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>streakCount:</span>
                        <span className="text-emerald-400 font-bold">{user.streakCount} Hari</span>
                      </div>
                    </div>
                  </div>

                  {/* Daily Worship Streak collection card */}
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs relative">
                    <h4 className="font-bold text-slate-200">Log Sholat Hari Ini</h4>
                    <span className="text-[9px] text-slate-500 block">Sub-collection: /users/{user.userId}/worship_streaks/</span>
                    <div className="pt-1 select-none">
                      {completedPrayers.length === 0 ? (
                        <div className="text-[10px] text-slate-500 italic py-2">Belum ada sholat yang dicentang di simulator harian.</div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {completedPrayers.map((pray) => (
                            <span key={pray} className="px-2 py-0.5 text-[9px] font-bold bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center gap-1">
                              ✓ {pray}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collection: tadarus_logs */}
            {user.userId && (
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Collection: /users/{user.userId}/tadarus_logs/</span>
                
                {tadarusLogs.length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-slate-850 bg-slate-950/10 rounded-2xl text-slate-500 text-xs py-5">
                    Belum ada log bacaan tadarus yang terunggah. Silahkan tambah progres di Al-Quran atau pelacakan dashboard.
                  </div>
                ) : (
                  <div className="border border-slate-800 bg-slate-950 rounded-2xl overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="bg-[#020617]/50 text-slate-400 border-b border-slate-800 text-[10px] uppercase font-bold">
                        <tr>
                          <th className="p-2.5 pl-4 text-left">ID Jurnal</th>
                          <th className="p-2.5 text-left">Surah</th>
                          <th className="p-2.5 text-center">Ayat</th>
                          <th className="p-2.5 text-center">Jumlah Ayat</th>
                          <th className="p-2.5 pr-4 text-right">Waktu Sinkronisasi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/50 text-slate-350">
                        {tadarusLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-900/30 transition-all font-mono text-[10px]">
                            <td className="p-2.5 pl-4 text-left font-bold text-slate-400">doc-{log.id}</td>
                            <td className="p-2.5 text-left text-slate-200 font-sans font-bold">{log.surahName}</td>
                            <td className="p-2.5 text-center text-emerald-400 font-bold">{log.startVerse} - {log.endVerse}</td>
                            <td className="p-2.5 text-center font-bold text-slate-200">{log.versesReadCount} ayat</td>
                            <td className="p-2.5 pr-4 text-right text-slate-500">{formatDate(log.timestamp)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: SYNC LOG OPERATIONS */}
        {activeConsoleTab === "cloud-logs" && (
          <div className="space-y-4">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Histori Sinkronisasi Server (Real-Time Transactions)</span>
            
            <div className="border border-slate-800 bg-slate-950 rounded-2xl font-mono text-[10px] divide-y divide-slate-900">
              {dbLogs.map((log, index) => (
                <div key={index} className="p-3 hover:bg-slate-900/30 transition-all flex items-start gap-3">
                  <span className="text-slate-500 shrink-0 font-bold text-[9px] mt-0.5">{new Date(log.time).toLocaleTimeString()}</span>
                  
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold shrink-0 border uppercase tracking-wider ${
                    log.type === "AUTH" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" :
                    log.type === "WRITE" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                    log.type === "SYNC" ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400 animate-pulse" :
                    "bg-slate-800 border-slate-700 text-slate-450"
                  }`}>
                    {log.type}
                  </span>

                  <span className="text-slate-300 leading-normal flex-1 text-left">{log.msg}</span>
                  
                  <span className="text-emerald-400 font-extrabold text-[8px] shrink-0 bg-emerald-500/10 border border-emerald-500/20 px-1 py-0.5 rounded">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Sync payload detail when sync is active */}
            {syncPayload && (
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">JSON Handshake Payload Payload (Dari Client Device)</span>
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-left font-mono text-[10px] text-emerald-400 overflow-auto max-h-[160px] select-text">
                  <pre>{JSON.stringify(syncPayload, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Database stats footer bar */}
      <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-slate-400 text-[10px] px-5 gap-2 text-center">
        <span>Transaksi disimulasikan murni menggunakan Clean Architecture.</span>
        <span className="text-slate-500">Auto Save: AKTIF</span>
      </div>
    </div>
  );
}
