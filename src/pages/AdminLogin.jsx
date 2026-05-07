import React, { useState, useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AdminAuthContext } from '../context/AdminAuthContext';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../apiConfig';
import { ShieldCheck, Mail, KeyRound, Loader2, Lock } from 'lucide-react';

const AdminLogin = () => {
  const { adminUser, loginAdmin, loading } = useContext(AdminAuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && adminUser) {
      navigate('/');
    }
  }, [adminUser, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/login/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Login failed');
      
      if (!data.user.isAdmin) {
        throw new Error('Access Denied: Administrative privileges required.');
      }

      loginAdmin(data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '420px', background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '2.5rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #6366F1, #4F46E5)', borderRadius: '18px', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 25px rgba(79, 70, 229, 0.3)' }}>
            <ShieldCheck size={32} color="white" />
          </div>
          <h1 style={{ color: 'white', fontWeight: 900, fontSize: '1.75rem', letterSpacing: '-0.02em', margin: 0 }}>BachMates</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 600 }}>Administrator Secure Console</p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', padding: '1rem', color: '#F87171', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="admin@bachmates.com"
                  style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 3rem', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', color: 'white', outline: 'none' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem', display: 'block' }}>Secure Password</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 3rem', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', color: 'white', outline: 'none' }}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{ width: '100%', padding: '1rem', background: 'linear-gradient(135deg, #6366F1, #4F46E5)', border: 'none', borderRadius: '14px', color: 'white', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)' }}
            >
              {isSubmitting ? <Loader2 size={20} className="spin" /> : <><Lock size={18} /> Authenticate</>}
            </button>
          </div>
        </form>

        <p style={{ textAlign: 'center', marginTop: '2.5rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', fontWeight: 600 }}>
          Unauthorized access is strictly prohibited and monitored.
        </p>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
