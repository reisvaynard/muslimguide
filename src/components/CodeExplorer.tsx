import React, { useState } from "react";
import { Folder, FileCode, Copy, CheckCircle, Download, Github, Terminal, Compass, Info, FileText } from "lucide-react";
import { flutterCleanArchCode } from "../data/flutterCode";
import { ArchitectCodeFile } from "../types";

export default function CodeExplorer() {
  const [selectedFile, setSelectedFile] = useState<ArchitectCodeFile>(flutterCleanArchCode[0]);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");

  const categories = [
    { label: "Semua File", id: "Semua" },
    { label: "Domain Layer", id: "domain" },
    { label: "Data Layer", id: "data" },
    { label: "Bloc & Presentation", id: "presentation" },
    { label: "Config & Rules", id: "core" }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredFiles = flutterCleanArchCode.filter(
    (file) => activeCategory === "Semua" || file.category === activeCategory
  );

  return (
    <div className="flex flex-col h-full bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden text-left" id="code-explorer">
      {/* Code Header Dashboard */}
      <div className="bg-[#020617]/80 p-5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest block">
              GitHub Ready Template
            </span>
            <span className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
              <Terminal size={11} /> Flutter 3.x • Dart v3
            </span>
          </div>
          <h2 className="text-base font-black text-slate-100 mt-1 flex items-center gap-2 font-display">
            <Folder className="text-emerald-400" size={18} />
            Folder Struktur Clean Architecture
          </h2>
          <p className="text-[11px] text-slate-450 mt-0.5">
            Gunakan kode modular berbasis <strong>Domain-Driven Design (DDD)</strong> dan <strong>flutter_bloc</strong> di bawah.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-slate-900/50 border border-slate-800 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Github size={13} className="text-emerald-400" />
            <span>Siap di Git</span>
          </a>
        </div>
      </div>

      {/* Directory Category Pills */}
      <div className="bg-[#020617]/50 px-5 py-2.5 border-b border-slate-800/60 overflow-x-auto flex gap-1.5 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-[10px] font-extrabold border shrink-0 transition-all cursor-pointer ${
              activeCategory === cat.id
                ? "bg-emerald-500 border-emerald-500 text-slate-950 shadow shadow-emerald-500/10"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row flex-1 min-h-[450px]">
        {/* Left column: File list structure */}
        <div className="w-full lg:w-64 border-r border-slate-800/80 bg-slate-950/25 p-3.5 overflow-y-auto max-h-[300px] lg:max-h-none">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">
            DAFTAR BERKAS PROYEK
          </span>

          <div className="space-y-1">
            {filteredFiles.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                   key={file.path}
                   onClick={() => setSelectedFile(file)}
                   className={`w-full text-left p-2 rounded-xl flex items-start gap-2.5 transition-all text-xs border cursor-pointer ${
                     isSelected
                       ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-350 font-semibold"
                       : "bg-transparent border-transparent text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
                   }`}
                >
                  <FileCode size={14} className={`mt-0.5 shrink-0 ${isSelected ? "text-emerald-450 text-emerald-500" : "text-slate-500"}`} />
                  <div className="overflow-hidden truncate">
                    <span className="block truncate font-mono text-[11px]">{file.path}</span>
                    <span className="text-[9px] text-slate-500 font-sans font-normal block truncate">
                      {file.category.toUpperCase()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Source code viewer with description */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-900/10">
          {/* File summary and copy toolbar */}
          <div className="p-3 bg-[#020617]/50 border-b border-slate-800/60 flex items-center justify-between gap-3 px-5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-slate-100 font-extrabold bg-slate-950 border border-slate-800 px-2 py-0.5 rounded truncate">
                {selectedFile.path.split("/").pop()}
              </span>
              <span className="text-[9px] text-emerald-400 bg-emerald-400/5 border border-emerald-400/20 px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold shrink-0">
                {selectedFile.language}
              </span>
            </div>

            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 bg-slate-900/85 hover:bg-slate-800 border border-slate-805 border-slate-800 text-slate-350 hover:text-slate-100 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle size={13} className="text-emerald-450 text-emerald-400" />
                  <span className="text-emerald-450 text-emerald-400 font-display">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Salin Kode</span>
                </>
              )}
            </button>
          </div>

          {/* Educational banner block */}
          <div className="p-4 bg-emerald-950/10 border-b border-emerald-500/10 px-5 flex items-start gap-2.5">
            <Info size={14} className="text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-snug">
              <span className="font-extrabold text-emerald-300 block font-display">DESKRIPSI FILE:</span>
              <p className="text-slate-300 mt-0.5 leading-relaxed">{selectedFile.description}</p>
            </div>
          </div>

          {/* Raw Code Editor block */}
          <div className="flex-1 p-5 font-mono text-xs overflow-auto max-h-[450px] lg:max-h-none bg-slate-950/45 select-text">
            <pre className="text-slate-300 leading-relaxed text-left whitespace-pre">{selectedFile.content}</pre>
          </div>
        </div>
      </div>

      {/* Code Summary Footer */}
      <div className="bg-[#020617]/50 p-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-slate-400 text-[10px] px-5 gap-2.5 text-center font-mono">
        <span>Arsitektur ini dapat berjalan langsung di simulator Android & iOS.</span>
        <span className="flex items-center gap-1.5 justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Cocok digabung dengan repositori Git Anda</span>
        </span>
      </div>
    </div>
  );
}
