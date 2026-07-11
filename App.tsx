import React, { useState, useEffect } from 'react';
import { Activity, Shield, Users, Code, Link2, LogOut, Search, FileText } from 'lucide-react';
import { ScannerView } from './components/ScannerView';
import { UsersView } from './components/UsersView';
import { LogsView } from './components/LogsView';
import { InviteView } from './components/InviteView';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('scanner');
  const [loginData, setLoginData] = useState({ username: '', password: '', passkey: '' });
  const [loginError, setLoginError] = useState('');
  const [requirePasskey, setRequirePasskey] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  if (window.location.pathname !== '/') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <div className="loader mb-12"></div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">404 Erro</h1>
        <p className="text-white/60 tracking-widest uppercase text-sm">Essa pagina não existe</p>
      </div>
    );
  }

  const searchParams = new URLSearchParams(window.location.search);
  const inviteMatch = searchParams.get('invite');
  const hideAdmin = searchParams.get('hide_admin') === '1';
  const askFfId = searchParams.get('ask_ffid') === '1';
  
  if (inviteMatch) {
    return <InviteView inviteBy={inviteMatch} hideAdmin={hideAdmin} askFfId={askFfId} />;
  }

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setRequirePasskey(false);
    setLoginData({ username: '', password: '', passkey: '' });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        setCurrentUser(data);
        setLoginError('');
      } else {
        if (data.requirePasskey) {
          setRequirePasskey(true);
        }
        setLoginError(data.error || 'Credenciais inválidas');
      }
    } catch (err) {
      setLoginError('Erro de conexão');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 font-sans bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]">
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md border border-white/20 rounded-3xl p-10 shadow-2xl relative overflow-hidden bg-black/80 backdrop-blur-md"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-white"></div>
          <div className="text-center mb-10">
            <div className="w-14 h-14 border border-white rounded-2xl flex items-center justify-center font-bold text-white mx-auto mb-5">
              <Search className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">KEN SCANNER</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            {!requirePasskey ? (
              <>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Usuário</label>
                  <input 
                    type="text" 
                    value={loginData.username}
                    onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                    className="w-full bg-transparent border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:border-white focus:outline-none transition-colors"
                    placeholder="Digite seu usuário"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Senha</label>
                  <input 
                    type="password" 
                    value={loginData.password}
                    onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full bg-transparent border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:border-white focus:outline-none transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Código de Segurança (Enviado por Email)</label>
                <input 
                  type="text" 
                  value={loginData.passkey}
                  onChange={e => setLoginData({ ...loginData, passkey: e.target.value })}
                  className="w-full bg-transparent border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:border-white focus:outline-none transition-colors font-mono tracking-widest text-center"
                  placeholder="EX: ANGELA01"
                  autoComplete="off"
                  spellCheck="false"
                />
              </motion.div>
            )}
            <button 
              type="submit"
              className="w-full bg-transparent border border-white text-white font-bold py-3.5 rounded-xl text-xs hover:bg-white hover:text-black transition-all mt-8 flex items-center justify-center gap-2 tracking-wider uppercase"
            >
              {requirePasskey ? 'Verificar Código' : 'Acessar Sistema'}
            </button>
            {loginError && (
              <motion.p 
                initial={{ opacity: 0, y: -5 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="text-red-400 text-xs text-center font-medium mt-4"
              >
                {loginError}
              </motion.p>
            )}
          </form>
        </motion.div>
      </div>
    );
  }

  const tabs = [
    { id: 'scanner', label: 'Scanner', icon: Activity },
    { id: 'logs', label: 'Logs Recebidos', icon: FileText },
    { id: 'users', label: 'Usuários', icon: Users },
  ];

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-zinc-200 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-black/80 backdrop-blur-md flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 border border-white rounded-xl flex items-center justify-center font-bold text-white">
            <Search className="w-4 h-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">KEN SCANNER</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-white/50 font-bold mb-4 ml-2">Console</div>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all border ${activeTab === t.id ? 'border-white bg-white text-black font-bold' : 'border-transparent text-white/70 hover:border-white/20 hover:text-white'}`}
            >
              <t.icon className={`w-4 h-4 ${activeTab === t.id ? '' : 'opacity-70'}`} />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 px-6 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-3 text-white/70 hover:text-white transition-colors w-full py-2">
            <LogOut className="w-4 h-4 opacity-70" />
            <span className="text-sm font-medium">Sair da Conta</span>
          </button>
        </div>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-xs font-bold uppercase text-white">
              {currentUser?.username?.substring(0, 2) || 'AD'}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-medium text-white truncate">{currentUser?.username}</div>
              <div className="text-[10px] text-white/50 uppercase flex items-center gap-1.5 mt-0.5 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                {currentUser?.plan_type === 'daily' ? 'DIÁRIO' : currentUser?.plan_type === 'weekly' ? 'SEMANAL' : currentUser?.plan_type === 'annual' ? 'ANUAL' : currentUser?.plan_type === 'permanent' ? 'PERMANENTE' : currentUser?.plan_type}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-black/80 backdrop-blur-md shrink-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-medium text-white">
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
          </div>
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 p-8"
            >
              {activeTab === 'scanner' && <ScannerView currentUser={currentUser} />}
              {activeTab === 'logs' && <LogsView currentUser={currentUser} />}
              {activeTab === 'users' && <UsersView currentUser={currentUser} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
