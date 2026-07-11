import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Link2, AlertCircle, Search, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Threat } from '../lib/scanner';
import { TextLoader } from './TextLoader';

interface Log {
  id: number;
  invite_by: string;
  file_name: string;
  threats_found: Threat[];
  stats: { threats: number; proxies: number };
  created_at: string;
}

export function LogsView({ currentUser }: { currentUser?: any }) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [hideAdmin, setHideAdmin] = useState(false);
  const [askFfId, setAskFfId] = useState(false);
  
  const generateLink = () => {
    let url = `${window.location.origin}/?invite=${currentUser?.username}`;
    if (hideAdmin) url += '&hide_admin=1';
    if (askFfId) url += '&ask_ffid=1';
    navigator.clipboard.writeText(url);
    alert('Link gerado e copiado!');
    setShowInviteModal(false);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/logs');
      let data = await res.json();
      if (currentUser?.role !== 'admin') {
        data = data.filter((l: Log) => l.invite_by === currentUser?.username);
      }
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (selectedLog) {
    return (
      <div className="space-y-6 animate-in fade-in">
        <button onClick={() => setSelectedLog(null)} className="text-white/60 hover:text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
          ← Voltar
        </button>
        <div className="bg-black/50 backdrop-blur-sm border border-white/10 p-6 rounded-3xl shadow-lg">
          <div className="mb-6 flex justify-between items-start">
             <div>
               <h3 className="text-lg font-bold text-white uppercase tracking-wider">{selectedLog.file_name}</h3>
               <div className="text-xs text-white/50 uppercase tracking-widest mt-1">Convite de: {selectedLog.invite_by} • {format(new Date(selectedLog.created_at), 'dd/MM/yyyy HH:mm')}</div>
             </div>
             <div className="text-right">
               <div className="text-2xl font-mono font-bold text-white">{selectedLog.stats.threats}</div>
               <div className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Ameaças</div>
             </div>
          </div>
          <div className="space-y-3">
            {selectedLog.threats_found.map((det, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex justify-between items-start mb-3">
                   <div className="font-bold tracking-wide text-sm text-white">{det.name}</div>
                   <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border bg-transparent text-white border-white/50">
                     {det.severity}
                   </span>
                </div>
                <div className="font-mono text-[10px] text-white/60 space-y-2">
                  <div><span className="text-white/40">pkg:</span> {`{`}{det.pkg}{`}`}</div>
                  {det.match && (
                    <div className="bg-transparent text-white px-2 py-1.5 rounded border border-white/10 break-all font-medium">
                      <span className="text-white/60 font-bold mr-1">match:</span> {det.match}
                    </div>
                  )}
                  <div className="mt-2 flex gap-4 text-white/50">
                    <span><span className="text-white/30 uppercase">tipo:</span> {det.type}</span>
                    {det.line && <span><span className="text-white/30 uppercase">linha:</span> {det.line}</span>}
                  </div>
                </div>
              </div>
            ))}
            {selectedLog.threats_found.length === 0 && (
              <div className="text-center p-8 text-white/40 text-xs uppercase font-bold tracking-widest">Nenhuma ameaça encontrada.</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in flex flex-col h-full relative">
      {showInviteModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative">
            <button onClick={() => setShowInviteModal(false)} className="absolute top-4 right-4 text-white/40 hover:text-white">✕</button>
            <h3 className="text-white font-bold mb-6 tracking-wide">CONFIGURAR CONVITE</h3>
            <div className="space-y-4 mb-8">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" className="hidden" checked={hideAdmin} onChange={e => setHideAdmin(e.target.checked)} />
                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${hideAdmin ? 'bg-white border-white' : 'border-white/20 group-hover:border-white/50'}`}>
                   {hideAdmin && <span className="text-black text-xs font-bold">✓</span>}
                </div>
                <span className="text-sm text-white/70 font-medium">Esconder seu nome de admin</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" className="hidden" checked={askFfId} onChange={e => setAskFfId(e.target.checked)} />
                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${askFfId ? 'bg-white border-white' : 'border-white/20 group-hover:border-white/50'}`}>
                   {askFfId && <span className="text-black text-xs font-bold">✓</span>}
                </div>
                <span className="text-sm text-white/70 font-medium">Pedir ID do Free Fire</span>
              </label>
            </div>
            <button onClick={generateLink} className="w-full bg-white text-black py-3 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-white/90 flex items-center justify-center gap-2">
              <Link2 className="w-4 h-4" /> Gerar Link
            </button>
          </div>
        </div>
      )}

      <div className="bg-black/50 backdrop-blur-sm border border-white/10 p-6 rounded-3xl shadow-lg flex justify-between items-center shrink-0">
         <div>
           <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">Seu Link de Convite</h3>
           <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Envie este link para analisar arquivos remotamente.</p>
         </div>
         <button onClick={() => setShowInviteModal(true)} className="bg-white text-black px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-white/90 flex items-center gap-2">
           <Link2 className="w-4 h-4" /> Gerar Link
         </button>
      </div>

      <div className="flex-1 bg-black/50 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-lg">
        <div className="bg-white/5 border-b border-white/10 flex text-[10px] uppercase font-bold text-white/40 tracking-widest">
          <div className="w-16 p-4 text-center">ID</div>
          <div className="w-32 p-4">Convite De</div>
          <div className="flex-1 p-4">Arquivo</div>
          <div className="w-24 p-4 text-center">Ameaças</div>
          <div className="w-40 p-4">Data</div>
          <div className="w-24 p-4 text-right">Detalhes</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <TextLoader />
          ) : (
            <>
              {logs.map(l => (
                <div key={l.id} className="flex border-b border-white/5 text-xs hover:bg-white/5 transition-colors">
                  <div className="w-16 p-3 text-white/40 flex items-center justify-center font-mono">
                    {String(l.id).padStart(3, '0')}
                  </div>
                  <div className="w-32 p-3 text-white/80 flex items-center truncate">
                    {l.invite_by}
                  </div>
                  <div className="flex-1 p-3 text-white flex items-center font-bold truncate">
                    {l.file_name}
                  </div>
                  <div className="w-24 p-3 flex items-center justify-center">
                    {l.stats.threats > 0 ? (
                      <span className="text-white font-mono font-bold flex items-center gap-1.5"><AlertCircle className="w-3 h-3" /> {l.stats.threats}</span>
                    ) : (
                      <span className="text-white/40 font-mono">0</span>
                    )}
                  </div>
                  <div className="w-40 p-3 text-white/50 flex items-center">
                    {format(new Date(l.created_at), 'dd/MM/yy HH:mm')}
                  </div>
                  <div className="w-24 p-3 flex items-center justify-end">
                    <button onClick={() => setSelectedLog(l)} className="text-white/60 hover:text-white border border-white/20 hover:border-white px-3 py-1 rounded-lg transition-all text-[10px] font-bold uppercase tracking-widest">
                      Ver
                    </button>
                  </div>
                </div>
              ))}
              {logs.length === 0 && (
                <div className="p-8 text-center text-white/30 text-xs uppercase tracking-widest font-bold">Nenhum log recebido.</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
