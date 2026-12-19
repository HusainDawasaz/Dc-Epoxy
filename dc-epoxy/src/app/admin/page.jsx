'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase.js';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError('Invalid email or password. Please try again.');
      setLoading(false);
    } else {
      router.push('/admin/dashboard');
    }
  };

  return (
    <div className="adm-login">
      <div className="adm-login__card">
        <div className="adm-login__head">
          <h1>DC<span>-</span>EPOXY</h1>
          <p>Admin Login</p>
        </div>

        {error && (
          <div className="adm-alert adm-alert--error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="adm-form-stack">
          <div className="adm-field">
            <label htmlFor="admin-email" style={{ color: '#e5e5e5' }}>Email Address</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="adm-login__input"
            />
          </div>
          <div className="adm-field">
            <label htmlFor="admin-password" style={{ color: '#e5e5e5' }}>Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="adm-login__input"
            />
          </div>
          <button type="submit" disabled={loading} className="adm-btn adm-btn--copper" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
            {loading ? 'Signing in…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
