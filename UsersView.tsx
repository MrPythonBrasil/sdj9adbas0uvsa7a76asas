import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { RefreshCcw, Search, Shield, Trash2, Users, Activity, FileText, Share2, Server } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TextLoader } from './TextLoader';

interface User {
  id: number;
  username: string;
  role: string;
  plan_type: string;
  expires_at: string | null;
  created_at: string;
}

export function UsersView({ currentUser }: { currentUser?: any }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', plan_type: 'permanent' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) return;
    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      setNewUser({ username: '', password: '', plan_type: 'permanent' });
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Tem certeza que deseja remover este usuário?')) return;
    try {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const renewUser = async (id: number, plan: string) => {
    try {
      await fetch(`/api/users/${id}/renew`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_type: plan })
      });
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 px-6 pb-6 overflow-hidden flex flex-col space-y-6 animate-in fade-in">
      {currentUser?.role === 'admin' && (
        <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-3xl p-6 shrink-0 shadow-lg">
          <h3 className="text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 mb-4 text-white/60">
            <Users className="w-4 h-4 text-white" />
            Adicionar Novo Acesso
          </h3>
          <form onSubmit={createUser} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[10px] uppercase tracking-widest text-white/50 font-bold mb-1.5">Usuário</label>
              <input 
                type="text" 
                value={newUser.username} 
                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:border-white focus:outline-none transition-all placeholder:text-white/20"
                placeholder="ex: user123"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] uppercase tracking-widest text-white/50 font-bold mb-1.5">Senha</label>
              <input 
                type="password" 
                value={newUser.password} 
                onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:border-white focus:outline-none transition-all placeholder:text-white/20"
                placeholder="••••••••"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] uppercase tracking-widest text-white/50 font-bold mb-1.5">Duração do Plano</label>
              <select 
                value={newUser.plan_type}
                onChange={e => setNewUser({ ...newUser, plan_type: e.target.value })}
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:border-white focus:outline-none transition-all appearance-none"
              >
                <option value="daily">Diário</option>
                <option value="weekly">Semanal</option>
                <option value="annual">Anual</option>
                <option value="permanent">Permanente</option>
              </select>
            </div>
            <button type="submit" className="bg-transparent border border-white text-white px-8 py-2 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-white hover:text-black transition-all shadow-[0_0_10px_rgba(255,255,255,0.1)]">
              Criar
            </button>
          </form>
        </div>
      )}

      <div className="flex-1 bg-black/50 backdrop-blur-sm border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-lg">
        <div className="bg-white/5 border-b border-white/10 flex text-[10px] uppercase font-bold text-white/40 tracking-widest">
          <div className="w-12 p-4 text-center">ID</div>
          <div className="flex-1 p-4">Usuário</div>
          <div className="w-32 p-4">Licença</div>
          <div className="w-40 p-4">Criado em</div>
          <div className="w-40 p-4">Expiração</div>
          <div className="w-24 p-4 text-center">Status</div>
          <div className="w-32 p-4 text-right">Ações</div>
        </div>
        
        <div className="flex-1 overflow-y-auto font-mono">
          {loading ? (
            <TextLoader />
          ) : (
            <>
              <AnimatePresence>
                {users.map(u => {
                  const isExpired = u.plan_type !== 'permanent' && u.expires_at && new Date(u.expires_at) < new Date();
                  
                  const planStyles = 'bg-white/10 text-white border-white/20';

                  return (
                    <motion.div 
                      key={u.id} 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                      className={`flex border-b border-white/5 text-xs transition-colors hover:bg-white/5`}
                    >
                      <div className="w-12 p-3 text-white/40 flex items-center justify-center">
                        {String(u.id).padStart(3, '0')}
                      </div>
                      <div className="flex-1 p-3 text-white flex items-center truncate font-bold">
                        {u.username}
                      </div>
                      <div className="w-32 p-3 flex items-center">
                        <span className={`px-2 py-1 rounded-full border text-[9px] font-bold uppercase tracking-widest ${planStyles}`}>
                          {u.plan_type === 'daily' ? 'DIÁRIO' : u.plan_type === 'weekly' ? 'SEMANAL' : u.plan_type === 'annual' ? 'ANUAL' : u.plan_type === 'permanent' ? 'PERMANENTE' : u.plan_type}
                        </span>
                      </div>
                      <div className="w-40 p-3 text-white/50 flex items-center">
                        {format(new Date(u.created_at), 'yyyy-MM-dd HH:mm')}
                      </div>
                      <div className={`w-40 p-3 flex items-center ${isExpired ? 'text-white/30 line-through' : 'text-white/80'}`}>
                        {u.expires_at ? format(new Date(u.expires_at), 'yyyy-MM-dd HH:mm') : 'NUNCA'}
                      </div>
                      <div className={`w-24 p-3 text-center flex items-center justify-center font-bold text-[10px] tracking-widest ${isExpired ? 'text-white/40' : 'text-white'}`}>
                        {isExpired ? 'EXPIRADO' : 'ATIVO'}
                      </div>
                      <div className="w-32 p-3 flex items-center justify-end gap-2">
                        {currentUser?.role === 'admin' ? (
                          <>
                            <select 
                              onChange={(e) => { if(e.target.value) renewUser(u.id, e.target.value) }}
                              className="bg-transparent border border-white/20 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-white cursor-pointer appearance-none text-center"
                            >
                              <option value="">Renovar...</option>
                              <option value="daily">Diário</option>
                              <option value="weekly">Semanal</option>
                              <option value="annual">Anual</option>
                              <option value="permanent">Permanente</option>
                            </select>
                            {u.role !== 'admin' && (
                              <button onClick={() => deleteUser(u.id)} className="text-white/40 hover:text-white transition-colors p-1" title="Excluir">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-[10px] text-white/30 uppercase font-bold tracking-widest">Restrito</span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {users.length === 0 && (
                <div className="p-8 text-center text-white/30 text-xs uppercase tracking-widest font-bold">Nenhum usuário encontrado.</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
