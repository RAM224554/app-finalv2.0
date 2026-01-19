
import React, { useState, useMemo, useRef } from 'react';
import { Candidate, DEPARTMENTS, VoteRecord } from './types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface AdminDashboardProps {
  candidates: Candidate[];
  votes: VoteRecord[];
  dbUrl: string;
  onUpdateDbUrl: (url: string) => void;
  onUpdateCandidates: (list: Candidate[]) => void;
  onOpenManual: () => void;
  onLogout: () => void;
}

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316', '#84cc16', '#6366f1'];

const compressImage = (base64: string, maxWidth = 400, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve('https://picsum.photos/400/400');
  });
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  candidates, 
  votes, 
  dbUrl, 
  onUpdateDbUrl, 
  onUpdateCandidates, 
  onOpenManual,
  onLogout 
}) => {
  const [activeTab, setActiveTab] = useState<'manage' | 'stats' | 'guide'>('stats');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [inputDbUrl, setInputDbUrl] = useState(dbUrl);
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const totalVotesCount = votes.length;
  const noVotesCount = useMemo(() => votes.filter(v => v.votedFor === 'none').length, [votes]);

  const pieData = useMemo(() => {
    const data = candidates.map((c, i) => ({
      name: `เบอร์ ${c.number}: ${c.name}`,
      value: c.votes,
      color: CHART_COLORS[i % CHART_COLORS.length]
    }));
    if (noVotesCount > 0) {
      data.push({ name: 'ไม่ลงคะแนน', value: noVotesCount, color: '#94a3b8' });
    }
    return data.filter(d => d.value > 0);
  }, [candidates, noVotesCount]);

  const sortedByVotes = useMemo(() => {
    return [...candidates].sort((a, b) => b.votes - a.votes);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    return [...candidates]
      .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || String(c.number).includes(searchTerm))
      .sort((a, b) => a.number - b.number);
  }, [candidates, searchTerm]);

  const deptStats = useMemo(() => {
    return DEPARTMENTS.map(dept => {
      const count = votes.filter(v => v.department === dept).length;
      return { dept, count };
    }).filter(d => d.count > 0).sort((a,b) => b.count - a.count);
  }, [votes]);

  const handleSaveUrl = () => {
    onUpdateDbUrl(inputDbUrl);
    alert("บันทึก URL สำเร็จ");
  };

  const [formData, setFormData] = useState<Partial<Candidate>>({
    name: '', candidateDept: DEPARTMENTS[0], description: '', image: '', 
    number: candidates.length > 0 ? Math.max(...candidates.map(c => c.number)) + 1 : 1
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string);
        setFormData({ ...formData, image: compressed });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = (candidate: Candidate) => {
    setEditingId(candidate.id);
    setFormData({ ...candidate });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeCandidate = async (id: number) => {
    if (isSyncing) return;
    
    if (window.confirm('🗑 ยืนยันการลบผู้สมัครท่านนี้? คะแนนโหวตของผู้สมัครท่านนี้จะหายไปด้วย และข้อมูลบน Cloud จะถูกอัปเดตทันที')) {
      setDeletingId(id);
      setIsSyncing(true);
      
      const newList = candidates.filter(c => String(c.id) !== String(id));
      
      try {
        await onUpdateCandidates(newList);
        await new Promise(r => setTimeout(r, 800));
      } catch (err) {
        alert("เกิดข้อผิดพลาดในการลบข้อมูล กรุณาตรวจสอบการเชื่อมต่อ");
      } finally {
        setDeletingId(null);
        setIsSyncing(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSyncing) return;

    const candNum = formData.number || 0;
    const isDuplicate = candidates.some(c => c.number === candNum && String(c.id) !== String(editingId));
    if (isDuplicate) {
      alert(`หมายเลข ${candNum} มีผู้ใช้งานแล้ว กรุณาใช้หมายเลขอื่น`);
      return;
    }

    setIsSyncing(true);
    let newList;
    if (editingId !== null) {
      newList = candidates.map(c => String(c.id) === String(editingId) ? { ...c, ...formData as Candidate } : c);
      setEditingId(null);
    } else {
      const newCandidate: Candidate = {
        id: Date.now(),
        name: formData.name || '',
        candidateDept: formData.candidateDept || DEPARTMENTS[0],
        description: formData.description || '',
        image: formData.image || 'https://picsum.photos/400/400',
        number: candNum,
        votes: 0
      };
      newList = [...candidates, newCandidate];
    }
    
    try {
      await onUpdateCandidates(newList);
      setFormData({ 
        name: '', candidateDept: DEPARTMENTS[0], description: '', image: '', 
        number: newList.length > 0 ? Math.max(...newList.map(c => c.number)) + 1 : 1 
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      alert("ไม่สามารถบันทึกข้อมูลไปยัง Cloud ได้");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050a1a] flex flex-col text-slate-900 dark:text-slate-100 font-sans transition-colors duration-500">
      <header className="bg-white dark:bg-[#0c142b] border-b border-slate-200 dark:border-slate-800 px-8 py-5 flex justify-between items-center sticky top-0 z-50 shadow-sm transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-500/20">📊</div>
          <div>
            <h1 className="font-black text-lg tracking-tight">Admin Dashboard V15.0</h1>
            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest">Real-Time Cloud Management</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          {isSyncing && <div className="text-[10px] font-bold text-blue-500 animate-pulse uppercase tracking-widest">Cloud Syncing...</div>}
          <button onClick={onLogout} className="text-red-500 font-black text-xs uppercase hover:bg-red-500/10 px-4 py-2 rounded-xl transition-all">Logout</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white dark:bg-[#0c142b] border-r border-slate-200 dark:border-slate-800 p-4 space-y-2 transition-colors shrink-0 flex flex-col">
          <div className="space-y-2 flex-1">
            {[
              { id: 'manage', label: 'จัดการผู้สมัคร', icon: '👤' },
              { id: 'stats', label: 'สรุปผลคะแนน', icon: '📈' },
              { id: 'guide', label: 'ติดตั้ง Cloud', icon: '☁️' }
            ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-bold text-sm ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-2">
            <button 
              onClick={onOpenManual}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all font-black text-[10px] uppercase tracking-widest"
            >
              <span>📖</span>
              คู่มือการใช้งาน
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50 dark:bg-[#050a1a] transition-colors">
          {activeTab === 'manage' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
              <div className="bg-white dark:bg-[#0c142b] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
                <h2 className="text-lg font-black mb-4 flex items-center gap-2">🔗 Google Web App URL</h2>
                <div className="flex flex-col md:flex-row gap-4">
                  <input type="text" value={inputDbUrl} onChange={(e) => setInputDbUrl(e.target.value)} className="flex-1 px-4 py-3 bg-slate-100 dark:bg-[#151c2f] rounded-xl border border-slate-300 dark:border-slate-700 outline-none font-mono text-xs text-blue-600 dark:text-blue-300 focus:border-blue-500 transition-all" placeholder="วาง URL จาก Apps Script ที่นี่..." />
                  <button onClick={handleSaveUrl} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition-all shrink-0">บันทึก</button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className={`lg:col-span-7 bg-white dark:bg-[#0c142b] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm transition-all ${editingId ? 'ring-2 ring-orange-500' : ''}`}>
                  <h2 className="text-xl font-black mb-6">{editingId ? '✎ แก้ไขข้อมูลผู้สมัคร' : '✚ เพิ่มผู้สมัครใหม่'}</h2>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">หมายเลข</label>
                        <input type="number" required value={formData.number} onChange={e => setFormData({...formData, number: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 dark:bg-[#151c2f] rounded-xl border border-slate-200 dark:border-slate-700 outline-none font-black text-slate-900 dark:text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ชื่อ-นามสกุล</label>
                        <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-[#151c2f] rounded-xl border border-slate-200 dark:border-slate-700 outline-none font-bold text-slate-900 dark:text-white" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">แผนกวิชา</label>
                      <select value={formData.candidateDept} onChange={e => setFormData({...formData, candidateDept: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-[#151c2f] rounded-xl border border-slate-200 dark:border-slate-700 outline-none font-bold text-slate-900 dark:text-white">
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">รูปภาพ</label>
                      <div className="flex gap-4 items-center p-4 bg-slate-50 dark:bg-[#151c2f] rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                        <div className="w-20 h-20 rounded-lg bg-white dark:bg-[#0c142b] overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800 shadow-inner">
                          {formData.image ? <img src={formData.image} className="w-full h-full object-cover" alt="Preview" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 text-center px-2">ยังไม่มีรูป</div>}
                        </div>
                        <input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[10px] file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-500" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">นโยบาย</label>
                      <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-[#151c2f] rounded-xl border border-slate-200 dark:border-slate-700 h-24 outline-none resize-none font-medium text-slate-900 dark:text-white" placeholder="กรอกนโยบาย..."></textarea>
                    </div>
                    <button disabled={isSyncing} className={`w-full py-4 rounded-xl font-black text-white shadow-xl ${editingId ? 'bg-orange-600 hover:bg-orange-500' : 'bg-blue-600 hover:bg-blue-500'} transition-all active:scale-95 disabled:opacity-50 uppercase tracking-widest`}>
                      {isSyncing ? 'กำลังบันทึกไปยัง Cloud...' : editingId ? '✓ ยืนยันการแก้ไข' : '✚ บันทึกผู้สมัคร'}
                    </button>
                    {editingId && <button type="button" onClick={() => { setEditingId(null); setFormData({ name: '', candidateDept: DEPARTMENTS[0], description: '', image: '', number: candidates.length + 1 }); }} className="w-full py-2 text-xs font-bold text-slate-400">ยกเลิกการแก้ไข</button>}
                  </form>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white dark:bg-[#0c142b] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors flex flex-col min-h-[500px]">
                    <div className="mb-6 space-y-4">
                      <h2 className="text-sm font-black flex justify-between items-center">
                        รายชื่อผู้สมัคร ({candidates.length})
                      </h2>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                        <input 
                          type="text" 
                          placeholder="ค้นหาชื่อหรือเบอร์..." 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-[#151c2f] border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                      {filteredCandidates.map(c => (
                        <div key={c.id} className={`flex items-center justify-between p-4 bg-slate-50 dark:bg-[#151c2f] rounded-2xl border transition-all group ${deletingId === c.id ? 'border-red-500/50 bg-red-50 dark:bg-red-900/10 animate-pulse ring-1 ring-red-500' : 'border-slate-100 dark:border-slate-800 hover:border-blue-500/30'}`}>
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center font-black text-sm shrink-0">
                              {deletingId === c.id ? '⌛' : c.number}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs truncate">{c.name}</h4>
                              <p className="text-[9px] text-slate-400 uppercase font-black truncate">{c.candidateDept}</p>
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button disabled={isSyncing} onClick={() => handleEditClick(c)} className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-slate-400 hover:text-blue-600 border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-90">✎</button>
                            <button disabled={isSyncing} onClick={() => removeCandidate(c.id)} className={`p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-90 ${deletingId === c.id ? 'text-red-600' : 'text-slate-400 hover:text-red-500'}`}>🗑</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { label: 'ผู้มาใช้สิทธิ์', val: totalVotesCount, color: 'text-blue-600', icon: '👥' },
                  { label: 'ไม่ประสงค์ลงคะแนน', val: noVotesCount, color: 'text-slate-500', icon: '⚪' },
                  { label: 'ผู้สมัครทั้งหมด', val: candidates.length, color: 'text-green-600', icon: '👤' }
                ].map((item, i) => (
                  <div key={i} className="bg-white dark:bg-[#0c142b] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
                    <h3 className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-2">{item.label}</h3>
                    <div className={`text-5xl font-black ${item.color}`}>{item.val}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-[#0c142b] rounded-3xl p-10 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
                <h2 className="text-2xl font-black mb-10 flex items-center gap-4">🏆 สรุปคะแนนเรียลไทม์</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sortedByVotes.map((candidate, index) => (
                    <div key={candidate.id} className={`p-8 rounded-3xl border-2 transition-all ${index === 0 ? 'bg-blue-600 border-blue-400 text-white shadow-xl' : 'bg-slate-50 dark:bg-[#151c2f] border-slate-100 dark:border-slate-800'}`}>
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-4 items-center min-w-0">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl shrink-0 ${index === 0 ? 'bg-white text-blue-600' : 'bg-blue-600 text-white'}`}>{candidate.number}</div>
                          <div className="min-w-0">
                            <h4 className="text-xl font-black truncate">{candidate.name}</h4>
                            <p className="text-[10px] font-bold opacity-60 uppercase truncate">{candidate.candidateDept}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-4xl font-black">{candidate.votes}</div>
                          <div className="text-[10px] font-bold uppercase opacity-60 tracking-widest">Votes</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="max-w-4xl mx-auto bg-white dark:bg-[#0c142b] rounded-3xl p-12 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
              <h2 className="text-3xl font-black mb-8">🛠 การติดตั้ง Cloud Backend</h2>
              <div className="prose dark:prose-invert max-w-none">
                <p>กรุณาตรวจสอบให้แน่ใจว่าได้ติดตั้ง Google Apps Script ตามคู่มือการติดตั้ง (Manual) และวาง URL ที่ถูกต้องในหน้าจัดการผู้สมัคร</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
