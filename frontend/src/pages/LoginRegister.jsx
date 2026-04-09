import { useState } from 'react';
import axios from 'axios';
import { Zap, ArrowRight, Sparkles, BarChart2, Brain, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

const features = [
  { icon: <Brain size={16} />, label: 'RAG-Powered Content'},
  { icon: <Zap size={16} />, label: 'Quantum Optimizer'},
  { icon: <BarChart2 size={16} />, label: 'Live Engagement Scores' },
  { icon: <Sparkles size={16} />, label: 'Multi-Platform Publish'},
];

const stats = [
  { value: '98%', label: 'Accuracy' },
  { value: '5x', label: 'Faster' },
  { value: '10K+', label: 'Campaigns' },
];

export default function LoginRegister({ setAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const res = await api.post(endpoint, formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setAuth(true);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(v => !v);
    setError('');
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
  };

  return (
    <div className="min-h-screen flex font-sans" style={{ background: '#0A0A0E' }}>

      {/* ─── LEFT PANEL — Dark Luxe Branding ─── */}
      <div className="hidden lg:flex flex-col w-[52%] relative overflow-hidden p-12 text-white" style={{ background: 'linear-gradient(135deg, #0D0D18 0%, #111827 100%)' }}>

        {/* Animated orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-600/20 blur-[120px] orb-animate" />
          <div className="absolute -bottom-40 right-0 w-[420px] h-[420px] rounded-full bg-violet-600/15 blur-[100px] orb-animate-slow" />
          <div className="absolute top-[45%] left-[35%] w-[280px] h-[280px] rounded-full bg-emerald-500/10 blur-[80px] orb-animate" style={{ animationDelay: '3s' }} />
        </div>

        {/* Dot grid overlay */}
        <div className="absolute inset-0 dot-grid opacity-[0.35]" />

        {/* Thin top gradient line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />

        <div className="relative z-10 flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-14">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/40">
              <Zap size={20} className="text-white" fill="white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">AdGenius</span>
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-indigo-400 leading-none mt-0.5">AI Marketing Suite</p>
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center">
            

            <h1 className="text-[3.2rem] font-extrabold leading-[1.08] tracking-tight mb-5">
              Marketing that
              <span className="block gradient-brand-text">thinks for itself.</span>
            </h1>
            <p className="text-gray-400 text-[1.05rem] leading-relaxed max-w-[360px] mb-12">
              Generate AI-powered campaigns, optimize with quantum algorithms, and publish across platforms — all from one intelligent workspace.
            </p>

            {/* Feature list */}
            <div className="space-y-3.5">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                    {f.icon}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white">{f.label}</span>
                    <span className="text-xs text-gray-500 ml-2">{f.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom stats bar */}
          <div className="mt-10 pt-8 border-t border-white/5 flex items-center gap-8">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-extrabold gradient-brand-text">{s.value}</p>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              </div>
            ))}
            <span className="ml-auto text-xs text-gray-700">© 2025 AdGenius</span>
          </div>
        </div>
      </div>

      {/* ─── RIGHT PANEL — Form ─── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10" style={{ background: '#FFFFFF' }}>
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-md">
              <Zap size={18} className="text-white" fill="white" />
            </div>
            <span className="text-lg font-bold text-gray-900">AdGenius</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {isLogin ? 'Welcome back 👋' : 'Create your account'}
            </h2>
            <p className="text-sm text-gray-500 mt-1.5">
              {isLogin
                ? 'Sign in to access your AI marketing dashboard'
                : 'Start building AI-powered campaigns today — free'}
            </p>
          </div>

          {/* Google SSO Button */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold text-sm hover:bg-gray-50 hover:border-gray-300 transition shadow-sm mb-5"
          >
            {/* Google SVG logo */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400 font-medium">or with email</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Name — signup only */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="Alex Johnson"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white transition"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@company.com"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white transition"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="Min. 8 characters"
                  className="w-full px-4 py-2.5 pr-10 border border-gray-200 rounded-xl text-sm text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white transition"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password — signup only */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    placeholder="Repeat your password"
                    className={`w-full px-4 py-2.5 pr-10 border rounded-xl text-sm text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:border-transparent focus:bg-white transition ${
                      formData.confirmPassword && formData.password !== formData.confirmPassword
                        ? 'border-red-300 focus:ring-red-400'
                        : formData.confirmPassword && formData.password === formData.confirmPassword
                        ? 'border-emerald-300 focus:ring-emerald-400'
                        : 'border-gray-200 focus:ring-indigo-500'
                    }`}
                    value={formData.confirmPassword}
                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                  <button type="button" onClick={() => setShowConfirmPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                    {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  {formData.confirmPassword && formData.password === formData.confirmPassword && (
                    <CheckCircle2 size={15} className="absolute right-8 top-1/2 -translate-y-1/2 text-emerald-500" />
                  )}
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              id="submit-auth"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 mt-2 rounded-xl text-sm font-bold text-white gradient-brand hover:opacity-90 transition shadow-lg shadow-indigo-500/30 disabled:opacity-60"
            >
              {loading ? (
                <span className="animate-spin w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
              ) : (
                <>
                  {isLogin ? 'Sign In to Dashboard' : 'Create My Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Switch mode */}
          <p className="text-center mt-6 text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button onClick={switchMode} className="font-bold text-indigo-600 hover:text-indigo-700 transition">
              {isLogin ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          {/* Terms (signup only) */}
          {!isLogin && (
            <p className="text-center text-[11px] text-gray-400 mt-4 leading-relaxed">
              By creating an account you agree to our{' '}
              <span className="text-indigo-500 cursor-pointer hover:underline">Terms of Service</span>
              {' '}and{' '}
              <span className="text-indigo-500 cursor-pointer hover:underline">Privacy Policy</span>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
