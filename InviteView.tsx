import React, { useState, useRef } from 'react';
import { Upload, Search } from 'lucide-react';
import { processLogFile, Threat } from '../lib/scanner';
import JSZip from 'jszip';
import { motion, AnimatePresence } from 'motion/react';

export function InviteView({ inviteBy, hideAdmin, askFfId }: { inviteBy: string, hideAdmin?: boolean, askFfId?: boolean }) {
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanFile, setScanFile] = useState('');
  const [done, setDone] = useState(false);
  const [ffId, setFfId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (askFfId && !ffId.trim()) {
      alert('Por favor, informe seu ID do Free Fire primeiro.');
      return;
    }
    setScanFile(file.name);
    setIsScanning(true);
    setProgress(0);

    const onCompleteScan = async (found: Threat[]) => {
      const stats = {
        threats: found.length,
        proxies: found.filter(t => ['PROXY', 'VPN', 'CERT', 'MDM'].includes(t.type)).length
      };

      const finalFileName = ffId ? `${file.name} [ID: ${ffId}]` : file.name;

      try {
        await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invite_by: inviteBy,
            file_name: finalFileName,
            threats_found: found,
            stats
          })
        });
      } catch (err) {
        console.error(err);
      }
      setIsScanning(false);
      setDone(true);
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
    e.target.value = '';
  };

  if (done) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border border-white rounded-full flex items-center justify-center mx-auto mb-6 bg-white/10">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-2">ARQUIVO ENVIADO!</h2>
          <p className="text-xs text-white/50 tracking-widest uppercase">Você pode fechar esta página.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight mb-2 uppercase">Verificação Necessária</h1>
          {!hideAdmin && <p className="text-xs text-white/50 uppercase tracking-widest">A pedido de: {inviteBy}</p>}
        </div>

        {askFfId && (
          <div className="mb-6">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2 text-center">SEU ID DO FREE FIRE</label>
            <input 
              type="text" 
              value={ffId}
              onChange={(e) => setFfId(e.target.value)}
              placeholder="Digite seu ID"
              className="w-full max-w-xs mx-auto block bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-center text-white focus:border-white focus:outline-none transition-all placeholder:text-white/20"
            />
          </div>
        )}

        <div 
          onClick={() => {
            if (askFfId && !ffId.trim()) {
              alert('Por favor, informe seu ID do Free Fire primeiro.');
              return;
            }
            fileInputRef.current?.click();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`border-2 border-dashed transition-all rounded-3xl p-12 text-center cursor-pointer bg-black/50 backdrop-blur-sm ${(askFfId && !ffId.trim()) ? 'border-white/10 opacity-50 cursor-not-allowed' : 'border-white/20 hover:border-white hover:bg-white/5'}`}
        >
          <Upload className={`w-8 h-8 mx-auto mb-3 ${(askFfId && !ffId.trim()) ? 'text-white/20' : 'text-white/50'}`} />
          <h3 className="text-white font-bold text-sm mb-1 uppercase tracking-wider">Anexar Logs</h3>
          <p className="text-[10px] text-white/40 uppercase tracking-widest">.txt, .log, .zip</p>
          <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.log,.zip" onChange={handleFileUpload} />
        </div>
      </div>

      <AnimatePresence>
        {isScanning && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center">
             <div className="text-center font-mono tracking-[0.3em] font-bold text-white mb-4">ENVIANDO E ANALISANDO...</div>
             <div className="text-4xl font-mono font-bold text-white tracking-tighter">{Math.round(progress)}%</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
