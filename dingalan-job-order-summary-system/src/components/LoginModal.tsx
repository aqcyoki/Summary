import React, { useState } from 'react';
import { Lock, User, Shield, KeyRound, AlertCircle } from 'lucide-react';
import { UserSession } from '../types';
import { setUserSession } from '../utils/storage';

interface LoginModalProps {
  onLoginSuccess: (session: UserSession) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (username.trim() && password.trim()) {
        const session: UserSession = {
          username: username.trim(),
          name: username.toLowerCase() === 'admin' ? 'Municipal Administrator' : username,
          role: 'Administrator',
          loggedInAt: new Date().toISOString()
        };
        setUserSession(session);
        setIsLoading(false);
        onLoginSuccess(session);
      } else {
        setIsLoading(false);
        setError('Please enter valid credentials');
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 text-center relative">
          <div className="w-16 h-16 rounded-full bg-blue-50 border-2 border-blue-200 mx-auto flex items-center justify-center text-blue-600 mb-3 shadow-xs">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            System Authentication
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Municipality of Dingalan, Aurora • Job Order Contract Summary System
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          {/* Quick Demo Credentials Info */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-800 font-semibold">
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>Default Credentials:</span>
            </div>
            <div className="flex justify-between text-[11px] pt-1">
              <span>Username: <code className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-mono">admin</code></span>
              <span>Password: <code className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-mono">admin123</code></span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-600/20 transition-all cursor-pointer flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>Sign In to System</span>
            )}
          </button>
        </form>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500">
          Official LGU Dingalan System • All Access Monitored
        </div>
      </div>
    </div>
  );
};
