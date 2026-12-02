'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          router.replace('/admin');
        }
      });
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setErrorMsg(
            error.message === 'Invalid login credentials'
              ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
              : error.message || 'بيانات الدخول غير صحيحة'
          );
          setIsLoading(false);
          return;
        }

        router.push('/admin');
        return;
      }

      // وضع المعاينة المحلية (عند عدم ربط Supabase بعد)
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_authenticated', 'true');
      }
      router.push('/admin');
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error?.message || 'حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = () => {
    if (isSupabaseConfigured) return;
    if (typeof window !== 'undefined') {
      localStorage.setItem('admin_authenticated', 'true');
    }
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-brand-emerald/30 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-stone-950/80 backdrop-blur-xl border border-stone-800 p-8 rounded-3xl shadow-2xl relative z-10 text-white">
        
        {/* Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="w-20 h-20 min-w-[80px] min-h-[80px] max-w-[80px] max-h-[80px] rounded-full overflow-hidden border-2 border-brand-gold/60 mx-auto shadow-lg bg-black flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.jpg"
              alt="Logo"
              width={80}
              height={80}
              className="w-full h-full object-cover rounded-full"
              style={{ width: '80px', height: '80px', objectFit: 'cover' }}
            />
          </div>
          <h1 className="text-2xl font-black text-white">تسجيل دخول المدير</h1>
          <p className="text-xs text-stone-400">
            لوحة التحكم المركزية • Éclat de Boîte
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-1.5">
              البريد الإلكتروني للإدارة
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@eclatdeboite.dz"
                className="w-full pr-10 pl-4 py-3 text-xs rounded-xl bg-stone-900/90 border border-stone-800 text-white placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
              />
              <Mail className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-300 mb-1.5">
              كلمة المرور
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pr-10 pl-4 py-3 text-xs rounded-xl bg-stone-900/90 border border-stone-800 text-white placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
              />
              <Lock className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{isLoading ? 'جاري التحقق...' : 'دخول لوحة التحكم'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Access button (Hidden automatically when Supabase is configured) */}
        <div className="mt-6 pt-6 border-t border-stone-800/80 text-center space-y-3">
          {!isSupabaseConfigured ? (
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-brand-gold border border-brand-gold/30 text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>الدخول السريع (وضع المعاينة الفورية)</span>
            </button>
          ) : (
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>محمي بمصادقة Supabase Auth</span>
            </div>
          )}
          
          <Link
            href="/"
            className="inline-block text-xs text-stone-400 hover:text-white transition-colors"
          >
            العودة لواجهة المتجر
          </Link>
        </div>

      </div>
    </div>
  );
}
