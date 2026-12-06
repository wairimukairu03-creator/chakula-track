import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Users, QrCode, Lock, Mail, ArrowRight } from 'lucide-react';
import api from '../api/axios';

export default function Login() {
  const [email, setEmail] = useState('official@turkana.go.ke');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch {
      setError('Invalid credentials. Click one of the demo role cards below to auto-fill.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { label: 'County Official', desc: 'Budgets & Theft Alerts', email: 'official@turkana.go.ke', icon: ShieldCheck },
    { label: 'Warehouse Mgr', desc: 'Stock & Ward Dispatches', email: 'warehouse@turkana.go.ke', icon: Truck },
    { label: 'Field Enumerator', desc: 'Offline Census & QR', email: 'enumerator@turkana.go.ke', icon: Users },
    { label: 'Distribution Clerk', desc: 'QR Scan & Ration Lock', email: 'clerk@turkana.go.ke', icon: QrCode },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* Left Branding & Impact Hero Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 text-white p-8 flex flex-col justify-between">
          <div>
            <span className="inline-block bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold px-3 py-1 rounded-full tracking-wide uppercase">
              UN SDG 2 • Zero Hunger
            </span>
            <h1 className="text-3xl font-extrabold mt-4 tracking-tight">ChakulaTrack</h1>
            <p className="text-emerald-100/90 text-sm mt-2 leading-relaxed">
              End-to-end humanitarian relief tracking, offline household census, and anti-diversion platform for Turkana County.
            </p>
          </div>

          <div className="space-y-4 my-8 border-y border-emerald-600/40 py-6 text-sm">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-600/40 rounded-lg"><QrCode className="w-4 h-4 text-emerald-200" /></div>
              <div>
                <p className="font-semibold">Zero Duplicate Claims</p>
                <p className="text-xs text-emerald-200/80">Cycle-locked QR tokens prevent individuals from collecting rations multiple times.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-600/40 rounded-lg"><Truck className="w-4 h-4 text-emerald-200" /></div>
              <div>
                <p className="font-semibold">Transit Theft Detection</p>
                <p className="text-xs text-emerald-200/80">Two-step warehouse-to-ward verification flags missing bags automatically.</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-emerald-200/70">Republic of Kenya • ASAL Relief Operations Portal</p>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-800">Sign in to Operations Portal</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Enter your authorized credentials or select a demo role below.</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Official Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Access Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Instant Demo Role Switcher (Click to Fill):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roles.map((r) => {
                const Icon = r.icon;
                const active = email === r.email;
                return (
                  <button
                    key={r.email}
                    type="button"
                    onClick={() => { setEmail(r.email); setPassword('Password123!'); }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                        : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{r.label}</p>
                      <p className="text-[11px] text-slate-500">{r.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
