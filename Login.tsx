
import React, { useState } from 'react';
import { User, DEPARTMENTS, VoteRecord } from './types';

interface LoginProps {
  onLogin: (user: User) => void;
  onAdminClick: () => void;
  onManualClick: () => void;
  votes: VoteRecord[];
}

const Login: React.FC<LoginProps> = ({ onLogin, onAdminClick, onManualClick, votes }) => {
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (studentId.length !== 11 || !/^\d+$/.test(studentId)) {
      setError('กรุณากรอกรหัสนักศึกษาให้ครบ 11 หลัก');
      return;
    }

    if (!department) {
      setError('กรุณาเลือกแผนกของคุณ');
      return;
    }

    const hasVoted = votes.some(v => String(v.studentId) === String(studentId));
    if (hasVoted) {
      setError('รหัสนักศึกษานี้ได้ใช้สิทธิ์ลงคะแนนไปแล้ว ไม่สามารถโหวตซ้ำได้');
      return;
    }

    onLogin({ studentId, department });
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-slate-50 dark:bg-slate-950 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-6 left-6 z-50">
        <button 
          onClick={onManualClick}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full border border-blue-100 dark:border-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all font-bold text-xs shadow-sm"
        >
          <span>📖</span>
          คู่มือการโหวต
        </button>
      </div>

      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={onAdminClick}
          className="flex items-center gap-3 p-2 pr-4 bg-white dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-800 transition-all group shadow-md"
        >
          <div className="w-10 h-10 bg-slate-800 dark:bg-slate-700 rounded-full flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
            <span className="text-sm font-bold">AD</span>
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter leading-none">Access Control</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Admin Login</p>
          </div>
        </button>
      </div>

      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-sm flex flex-col items-center space-y-8 animate-in fade-in zoom-in duration-500 relative z-10">
        <div className="w-32 h-32 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center text-6xl shadow-2xl border border-slate-100 dark:border-slate-800">
          👤
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">เข้าสู่ระบบลงคะแนน</h1>
          <p className="text-slate-500 text-sm">ตรวจสอบสิทธิ์ด้วยรหัสนักศึกษา 11 หลัก</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 text-center uppercase tracking-widest">รหัสนักศึกษา</label>
            <input
              type="text"
              maxLength={11}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value.replace(/\D/g, ''))}
              placeholder="กรอกรหัสนักศึกษา"
              className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-xl font-semibold tracking-widest text-center shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 text-center uppercase tracking-widest">แผนกวิชา</label>
            <div className="relative">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer text-center font-medium shadow-sm"
              >
                <option value="">-- เลือกแผนก --</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm text-center font-bold border border-red-500/20 animate-shake">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/10 transform active:scale-95 transition-all text-lg"
          >
            ตรวจสอบสิทธิ์และเข้าสู่ระบบ
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}} />
    </div>
  );
};

export default Login;
