import React, { useState } from 'react';
import { Facebook, Instagram, Mail, Twitter } from 'lucide-react';
import { api } from '../utils/api';

const socialProviders = [
  { key: 'google', label: 'Login with Google' },
  { key: 'instagram', label: 'Login with Instagram' },
  { key: 'twitter', label: 'Login with Twitter/X' },
  { key: 'facebook', label: 'Login with Facebook' }
];

export default function Login({ isOpen, onClose, onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!isOpen) return null;

  function completeAuth(data) {
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
    onAuthSuccess(data.user);
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setInfo('');
    try {
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload), attachAuth: false });
      completeAuth(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function socialLogin(provider) {
    setError('');
    setInfo('');
    try {
      const data = await api('/auth/social', { method: 'POST', body: JSON.stringify({ provider }), attachAuth: false });
      completeAuth(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel login-modal" onClick={event => event.stopPropagation()}>
        <div className="login-head">
          <h2>{isRegister ? 'Create Account' : 'Login'}</h2>
          <button onClick={onClose}>Close</button>
        </div>

        <form className="login-form" onSubmit={submit}>
          {isRegister && (
            <label>
              Full Name
              <input
                value={form.name}
                onChange={event => setForm(prev => ({ ...prev, name: event.target.value }))}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={event => setForm(prev => ({ ...prev, email: event.target.value }))}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={event => setForm(prev => ({ ...prev, password: event.target.value }))}
              required
            />
          </label>

          {error && <p className="error">{error}</p>}
          {info && <p className="info">{info}</p>}

          <button className="primary" type="submit">{isRegister ? 'Create Account' : 'Login'}</button>

          <div className="login-links">
            <button type="button" onClick={() => setInfo('Forgot Password placeholder: connect your reset-password API here.')}>
              Forgot Password?
            </button>
            <button type="button" onClick={() => setIsRegister(prev => !prev)}>
              {isRegister ? 'Already have an account?' : 'Create Account'}
            </button>
          </div>
        </form>

        <div className="social-block">
          <p>Social Login</p>
          <div className="social-grid">
            {socialProviders.map(provider => (
              <button
                key={provider.key}
                type="button"
                className={`social-btn ${provider.key}`}
                onClick={() => socialLogin(provider.key)}
              >
                {provider.key === 'google' && <Mail size={16} />}
                {provider.key === 'instagram' && <Instagram size={16} />}
                {provider.key === 'twitter' && <Twitter size={16} />}
                {provider.key === 'facebook' && <Facebook size={16} />}
                {provider.label}
              </button>
            ))}
          </div>
          <small className="oauth-note">
            OAuth integration note: these buttons currently use safe demo auth profiles. Add real OAuth keys and callbacks in backend for production.
          </small>
        </div>
      </div>
    </div>
  );
}
