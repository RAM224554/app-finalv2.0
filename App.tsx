
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, User, Candidate, VoteRecord } from './types';
import Login from './components/Login';
import VotingBoard from './components/VotingBoard';
import VoterSelection from './components/VoterSelection';
import Results from './components/Results';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import Manual from './components/Manual';

const CLOUD_URL = "https://script.google.com/macros/s/AKfycbxM9fwN1fRmMPve962L8rG9fhd3B23T8tGo8uTw2pSI7Zc8qkluqONjDI6qf_gMwrni/exec";

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.LOGIN);
  const [user, setUser] = useState<User | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [connError, setConnError] = useState<string | null>(null);
  
  const isProcessingVote = useRef(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('votecenter_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('votecenter_theme', theme);
  }, [theme]);

  const fetchAllData = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setConnError(null);
    }
    try {
      const response = await fetch(`${CLOUD_URL}?action=getData&_t=${Date.now()}`, {
        method: 'GET',
        mode: 'cors',
        redirect: 'follow',
        headers: { 'Accept': 'application/json' }
      });
      
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      
      const data = await response.json();
      if (data) {
        if (data.status === 'error') throw new Error(data.message || 'Server error');
        
        if (data.candidates && Array.isArray(data.candidates)) {
          const mappedCands = data.candidates.map((c: any) => ({
            ...c,
            id: Number(c.id) || Date.now() + Math.random(),
            name: String(c.name || ''),
            number: Number(c.number || 0),
            votes: Number(c.votes || 0),
            description: String(c.description || ''),
            candidateDept: String(c.candidateDept || '')
          }));
          setCandidates(mappedCands);
        }
        if (data.votes && Array.isArray(data.votes)) {
          setVotes(data.votes);
        }
        setConnError(null);
      }
    } catch (error) {
      console.error("Database Connection Error:", error);
      if (!silent) {
        setConnError("Failed to fetch: ระบบไม่สามารถเข้าถึงฐานข้อมูลได้");
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setCurrentView(View.VOTING);
  };

  const handleConfirmVote = useCallback(async (candidateNumber: number | 'none') => {
    if (!user || isProcessingVote.current) return;
    
    isProcessingVote.current = true;
    setIsLoading(true);
    
    const newVote = {
      studentId: user.studentId,
      department: user.department,
      votedFor: candidateNumber,
      timestamp: new Date().toISOString()
    };

    try {
      await fetch(CLOUD_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ action: "submitVote", vote: newVote })
      });

      setCandidates(prev => prev.map(c => 
        c.number === candidateNumber ? { ...c, votes: (c.votes || 0) + 1 } : c
      ));
      setVotes(prev => [...prev, newVote as VoteRecord]);
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setUser(null);
        setCurrentView(View.LOGIN);
        isProcessingVote.current = false;
        fetchAllData(true);
      }, 2500);
    } catch (error) {
      console.error("Submission error:", error);
      alert("ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบอินเทอร์เน็ต");
      isProcessingVote.current = false;
      setIsLoading(false);
    }
  }, [user, fetchAllData]);

  const onUpdateCandidates = async (newCandidates: Candidate[]) => {
    setCandidates(newCandidates);
    try {
      await fetch(CLOUD_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ action: "syncCandidates", candidates: newCandidates })
      });
    } catch (e) {
      console.error("Sync error:", e);
    }
  };

  const handleLogout = () => { setUser(null); setCurrentView(View.LOGIN); };
  const onAdminLoginSuccess = () => { setCurrentView(View.ADMIN_DASHBOARD); fetchAllData(); };

  if (connError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050a1a] p-6 text-slate-100">
        <div className="bg-[#0c142b] p-8 rounded-[3rem] border border-red-500/30 text-center max-w-lg w-full shadow-2xl">
          <div className="text-4xl mb-6">📡</div>
          <h2 className="text-xl font-black mb-4 uppercase tracking-tight">การเชื่อมต่อล้มเหลว</h2>
          <p className="text-sm text-slate-400 mb-8">{connError}</p>
          <button onClick={() => fetchAllData()} className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl">ลองใหม่อีกครั้ง</button>
        </div>
      </div>
    );
  }

  if (isLoading && candidates.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#050a1a]">
        <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#050a1a] transition-colors duration-300">
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="bg-white dark:bg-[#0c142b] p-12 rounded-[3rem] text-center border dark:border-slate-800">
            <div className="text-5xl mb-6">✓</div>
            <h2 className="text-3xl font-black mb-2">โหวตสำเร็จ!</h2>
          </div>
        </div>
      )}

      <div className="view-transition">
        {currentView === View.LOGIN && (
          <Login 
            onLogin={handleLogin} 
            onAdminClick={() => setCurrentView(View.ADMIN_LOGIN)} 
            onManualClick={() => setCurrentView(View.MANUAL)} 
            votes={votes}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
        {currentView === View.MANUAL && <Manual onBack={() => setCurrentView(View.LOGIN)} mode='voter' />}
        {currentView === View.ADMIN_LOGIN && <AdminLogin onSuccess={onAdminLoginSuccess} onBack={() => setCurrentView(View.LOGIN)} />}
        {currentView === View.ADMIN_DASHBOARD && (
          <AdminDashboard 
            candidates={candidates} 
            votes={votes} 
            onUpdateCandidates={onUpdateCandidates} 
            onLogout={handleLogout}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
        {currentView === View.VOTING && user && (
          <VotingBoard 
            user={user} 
            candidates={candidates} 
            onNext={() => setCurrentView(View.SELECTION)} 
            onLogout={handleLogout} 
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
        {currentView === View.SELECTION && user && <VoterSelection candidates={candidates} onConfirm={handleConfirmVote} onBack={() => setCurrentView(View.VOTING)} />}
        {currentView === View.RESULTS && <Results candidates={candidates} votes={votes} onBack={handleLogout} />}
      </div>
    </div>
  );
};

export default App;
