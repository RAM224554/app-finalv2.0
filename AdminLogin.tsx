
import React, { useState } from 'react';

interface AdminLoginProps {
  onSuccess: () => void;
  onBack: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onBack }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      onSuccess();
    } else {
      setError('รหัสผ่านไม่ถูกต้อง');
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-sm shadow-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4 grayscale dark:brightness-125">🔐</div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">ระบบแอดมิน</h1>
          <p className="text-slate-500">กรุณาระบุรหัสผ่านเพื่อเข้าใช้งาน</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่าน Admin"
              className="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none text-center text-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 tracking-widest"
            />
          </div>
          {error && <p className="text-red-500 dark:text-red-400 text-center font-medium animate-pulse">{error}</p>}
          <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg border border-blue-400/30">
            เข้าสู่ระบบ
          </button>
        </form>
        <button onClick={onBack} className="w-full mt-6 text-slate-400 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-400 text-sm transition-colors">ย้อนกลับหน้าแรก</button>
      </div>
    </div>
  );
};

export default AdminLogin;
