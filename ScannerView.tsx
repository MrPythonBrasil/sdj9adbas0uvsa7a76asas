import React, { useState, useRef } from 'react';
import { Upload, AlertCircle, FileWarning, Search, Zap, Download, Trash2 } from 'lucide-react';
import { processLogFile, Threat } from '../lib/scanner';
import JSZip from 'jszip';

const DETECT_PATHS = [
  "/data/data/com.proxy.free","/data/data/com.dripclient.proxy","/data/data/client.by",
  "/data/data/com.aincrad.proxy","/data/data/com.nu.roxinho","/data/data/com.mcdo.mcdonaldss",
  "/data/data/com.lucasqueiroz.fitcal","/data/data/com.netflix.mediaclientxx","/data/adb/modules",
  "/data/adb/magisk","/data/adb/ksu","/data/adb/apatch","/sbin/magisk","/system/bin/magisk",
  "/system/bin/su","/system/xbin/su","/data/adb/modules/vbmetafix","/data/adb/modules/tricky_store",
  "/data/adb/modules/yurikey","/data/adb/modules/TA_utl","/data/adb/modules/snapperf",
  "/data/adb/modules/mtmanager_toggle","/data/adb/modules/cleanerBugReport","/data/adb/ksu/bin",
  "/data/adb/ksu/toolkit","/proc/self/mounts","/proc/self/mountinfo","/data/local/tmp","/data/user_de/0",
  "/sdcard/Android/data/com.proxy.free","/sdcard/Android/data/com.dripclient.proxy","/sdcard/FF",
  "/sdcard/FreeFire","/sdcard/Download","/data/data/com.dts.freefireth","/data/data/com.dts.freefiremax",
  "/data/app/com.proxy.free","/data/app/com.dripclient.proxy","/data/app/client.by",
  "/data/app/com.aincrad.proxy","/data/app/com.nu.roxinho","/data/app/com.mcdo.mcdonaldss",
  "/data/app/com.lucasqueiroz.fitcal","/data/app/com.netflix.mediaclientxx","/data/data/com.termux",
  "/data/data/com.aide.ui","/data/data/bin.mt.plus","/data/data/com.draco.hdtool",
  "/data/data/com.cheat.freefire","/data/data/com.mod.freefire","/data/data/com.hack.freefire",
  "/data/data/com.ffh4x","/data/data/com.ffmod","/data/data/com.ffhack","/data/data/com.fftool",
  "/data/data/com.ffcheat","/data/data/com.ffmenu","/data/data/com.ffinject","/data/data/com.ffscript",
  "/data/data/com.fflua","/data/data/com.ffgg","/data/data/com.ffbr","/data/data/com.ffbrasil",
  "/data/data/com.ffhackbr","/data/data/com.ffmodbr","/data/data/com.ffcheatbr","/data/data/com.ffmenubr",
  "/data/data/com.ffxiter","/data/data/com.ffxite","/data/data/com.ffauto","/data/data/com.ffaim",
  "/data/data/com.ffwall","/data/data/com.ffspeed","/data/data/com.ffteleport","/data/data/com.ffantiban",
  "/data/data/com.ffbypass","/data/data/com.ffroot","/data/data/com.ffemulator","/data/data/com.ffmacro"
];

export function ScannerView() {
  const [stats, setStats] = useState({ scans: 0, threats: 0, proxies: 0 });
  const [detections, setDetections] = useState<Threat[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanFile, setScanFile] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setScanFile(file.name);
    setIsScanning(true);
    setProgress(0);

    const onCompleteScan = (found: Threat[]) => {
      setIsScanning(false);
      setDetections(prev => {
        const unique = new Map();
        [...prev, ...found].forEach(d => unique.set(d.name + d.match, d));
        return Array.from(unique.values());
      });
      setStats(s => ({
        scans: s.scans + 1,
        threats: s.threats + found.length,
        proxies: s.proxies + found.filter(t => ['PROXY', 'VPN', 'CERT', 'MDM'].includes(t.type)).length
      }));
    };

    if (file.name.endsWith('.zip')) {
      try {
        const zip = new JSZip();
        const loadedZip = await zip.loadAsync(file);
        const files = Object.keys(loadedZip.files);
        let allThreats: Threat[] = [];
        
        let processedFiles = 0;
        for (const filename of files) {
          const zipEntry = loadedZip.files[filename];
          if (!zipEntry.dir) {
            const content = await zipEntry.async('string');
            // Mock synchronous execution block for zip entries
            await new Promise<void>(resolve => {
               processLogFile(content, () => {}, (found) => {
                 allThreats = [...allThreats, ...found.map(f => ({ ...f, match: `[${filename}] ` + (f.match || '') }))];
                 resolve();
               });
            });
          }
          processedFiles++;
          setProgress((processedFiles / files.length) * 100);
        }
        onCompleteScan(allThreats);
      } catch (err) {
        console.error("Error reading zip file:", err);
        setIsScanning(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        processLogFile(content, setProgress, onCompleteScan);
      };
      reader.readAsText(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFile(file);
    e.target.value = ''; // Reset
  };

  const clearAll = () => {
    setDetections([]);
    setStats({ scans: 0, threats: 0, proxies: 0 });
  };

  const exportReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      stats,
      detections
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ken_scan_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in relative">
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Scans', value: stats.scans, color: 'text-white' },
          { label: 'Ameaças', value: stats.threats, color: 'text-white' },
          { label: 'Proxies', value: stats.proxies, color: 'text-white' },
          { label: 'Usuários', value: '1', color: 'text-white/60' }
        ].map(s => (
          <div key={s.label} className="bg-black/50 backdrop-blur-sm border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-center shadow-lg">
            <div className="text-[10px] uppercase tracking-widest text-white/50 mb-2 font-bold">{s.label}</div>
            <div className={`text-3xl font-mono font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Upload Box */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className="border-2 border-dashed border-white/20 hover:border-white hover:bg-white/5 transition-all rounded-3xl p-12 text-center cursor-pointer group bg-black/50 backdrop-blur-sm shadow-lg"
      >
        <Upload className="w-8 h-8 text-white/50 group-hover:text-white mx-auto mb-3 transition-colors" />
        <h3 className="text-white font-bold text-sm mb-1 uppercase tracking-wider">Arraste ou clique para enviar</h3>
        <p className="text-[10px] text-white/40 uppercase tracking-widest">Suporta .txt, .log, .zip</p>
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept=".txt,.log,.zip"
          onChange={handleFileUpload}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button onClick={exportReport} className="flex-1 bg-transparent border border-white text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-black flex items-center justify-center gap-2 transition-all shadow-[0_0_10px_rgba(255,255,255,0.1)] hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]">
          <Download className="w-4 h-4" />
          Exportar JSON
        </button>
        <button onClick={clearAll} className="flex-1 bg-transparent border border-white/50 text-white py-3 rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-black flex items-center justify-center gap-2 transition-all shadow-lg">
          <Trash2 className="w-4 h-4" />
          Limpar Sessão
        </button>
      </div>

      {/* Threat Banner */}
      {detections.length > 0 && (
        <div className="bg-white/5 border border-white/20 rounded-2xl p-5 flex items-center gap-4 shadow-lg backdrop-blur-sm">
          <div className="p-3 bg-white text-black rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-mono font-bold text-white leading-none mb-1">{detections.length}</div>
            <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider">ameaças detectadas nesta sessão</div>
          </div>
        </div>
      )}

      {/* Detections List */}
      <div className="space-y-3">
        {detections.map((det, i) => (
          <div key={i} className={`bg-black/80 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-lg`}>
            <div className="flex justify-between items-start mb-3">
               <div className="flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-white" />
                <span className="font-bold tracking-wide text-sm text-white">{det.name}</span>
              </div>
              <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border bg-transparent text-white border-white/50`}>
                {det.severity}
              </span>
            </div>
            <div className="font-mono text-[10px] text-white/60 space-y-2">
              <div><span className="text-white/40">pkg:</span> {'{'}{det.pkg}{'}'}</div>
              {det.match && (
                <div className="bg-transparent text-white px-2 py-1.5 rounded border border-white/20 break-all font-medium">
                  <span className="text-white/60 font-bold mr-1">match:</span> {det.match}
                </div>
              )}
              <div className="mt-2 flex gap-4 text-white/50">
                <span><span className="text-white/30 uppercase">tipo:</span> {det.type}</span>
                {det.keller && <span><span className="text-white/30 uppercase">keller:</span> {det.keller}</span>}
                {det.line && <span><span className="text-white/30 uppercase">linha:</span> {det.line}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Overlay */}
      {isScanning && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center">
          <div className="relative w-40 h-40">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" className="stroke-white/10 fill-none" strokeWidth="4" />
              <circle 
                cx="80" 
                cy="80" 
                r="70" 
                className="stroke-white fill-none transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.8)]" 
                strokeWidth="4"
                strokeDasharray="440"
                strokeDashoffset={440 - (440 * progress / 100)}
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.8))' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Search className="w-8 h-8 text-white animate-pulse" />
            </div>
          </div>
          <div className="mt-8 font-mono tracking-[0.3em] text-white font-bold text-sm">ANALISANDO...</div>
          <div className="mt-2 text-white/50 text-xs tracking-wider">{scanFile}</div>
          <div className="mt-4 text-5xl font-mono font-bold text-white tracking-tighter">{Math.round(progress)}%</div>
        </div>
      )}
    </div>
  );
}
