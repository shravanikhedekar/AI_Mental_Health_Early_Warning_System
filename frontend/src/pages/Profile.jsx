import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Calendar, Edit3, Save, X, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    emergency_contact: user?.emergency_contact || '',
    emergency_phone: user?.emergency_phone || '',
  });
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [showPwForm, setShowPwForm] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', { ...form, age: form.age ? parseInt(form.age) : null });
      updateUser(res.data.user);
      setEditMode(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    if (pwForm.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setChangingPw(true);
    try {
      await api.put('/auth/change-password', {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      toast.success('Password changed successfully!');
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setShowPwForm(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Password change failed');
    } finally {
      setChangingPw(false);
    }
  };

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-center gap-3 p-4 bg-gray-800/50 rounded-xl">
      <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-teal-400" />
      </div>
      <div>
        <p className="text-gray-500 text-xs">{label}</p>
        <p className="text-gray-200 text-sm font-medium mt-0.5">{value || '—'}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="section-title">My Profile</h1>
        <p className="section-subtitle">Manage your account and emergency settings</p>
      </div>

      {/* Profile Card */}
      <div className="card-glow border border-gray-700">
        {/* Header */}
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-800">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border-2 border-teal-500/40 flex items-center justify-center text-teal-400 font-display font-bold text-2xl">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-gray-100">
              {user?.full_name || user?.username}
            </h2>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              {user?.is_admin && (
                <span className="inline-flex items-center gap-1 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs px-2 py-0.5 rounded-full">
                  <ShieldCheck size={10} /> Admin
                </span>
              )}
              <span className="text-gray-600 text-xs">
                Member since {new Date(user?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
          {!editMode ? (
            <button onClick={() => setEditMode(true)} className="btn-secondary flex items-center gap-2 text-sm py-2">
              <Edit3 size={14} /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditMode(false)} className="btn-secondary text-sm py-2 px-3">
                <X size={15} />
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 text-sm py-2">
                {saving ? <div className="w-4 h-4 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                  : <><Save size={14} /> Save</>}
              </button>
            </div>
          )}
        </div>

        {/* Edit Form */}
        {editMode ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
              { key: 'age', label: 'Age', type: 'number', placeholder: '25' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="text-gray-400 text-xs mb-1.5 block">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="input-field"
                />
              </div>
            ))}
            <div>
              <label className="text-gray-400 text-xs mb-1.5 block">Gender</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="input-field">
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1.5 block">Emergency Contact Name</label>
              <input type="text" value={form.emergency_contact} onChange={e => setForm({ ...form, emergency_contact: e.target.value })}
                placeholder="Parent / Friend" className="input-field" />
            </div>
            <div className="md:col-span-2">
              <label className="text-gray-400 text-xs mb-1.5 block">Emergency Phone</label>
              <input type="tel" value={form.emergency_phone} onChange={e => setForm({ ...form, emergency_phone: e.target.value })}
                placeholder="+91 98765 43210" className="input-field" />
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            <InfoRow icon={User} label="Full Name" value={user?.full_name} />
            <InfoRow icon={Mail} label="Email" value={user?.email} />
            <InfoRow icon={Calendar} label="Age" value={user?.age ? `${user.age} years` : null} />
            <InfoRow icon={User} label="Gender" value={user?.gender} />
            <InfoRow icon={Phone} label="Emergency Contact" value={user?.emergency_contact} />
            <InfoRow icon={Phone} label="Emergency Phone" value={user?.emergency_phone} />
          </div>
        )}
      </div>

      {/* Security Card */}
      <div className="card-glow border border-gray-700">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <Lock size={15} className="text-violet-400" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-gray-100 text-sm">Security</h3>
              <p className="text-gray-500 text-xs">Manage your password</p>
            </div>
          </div>
          <button
            onClick={() => setShowPwForm(!showPwForm)}
            className="btn-secondary text-sm py-2 px-4"
          >
            {showPwForm ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {showPwForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleChangePassword}
            className="space-y-4 border-t border-gray-800 pt-5"
          >
            {[
              { key: 'current_password', label: 'Current Password' },
              { key: 'new_password', label: 'New Password' },
              { key: 'confirm_password', label: 'Confirm New Password' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="text-gray-400 text-xs mb-1.5 block">{label}</label>
                <input
                  type="password"
                  value={pwForm[key]}
                  onChange={e => setPwForm({ ...pwForm, [key]: e.target.value })}
                  placeholder="••••••••"
                  className="input-field"
                  required
                />
              </div>
            ))}
            <button type="submit" disabled={changingPw} className="btn-primary flex items-center justify-center gap-2 w-full text-sm">
              {changingPw
                ? <div className="w-4 h-4 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                : <><Lock size={14} /> Update Password</>
              }
            </button>
          </motion.form>
        )}
      </div>

      {/* Emergency Info */}
      <div className="p-4 rounded-2xl border border-yellow-800/30 bg-yellow-900/10">
        <p className="text-yellow-400 text-xs font-semibold mb-1">⚠️ Emergency Information</p>
        <p className="text-gray-400 text-xs leading-relaxed">
          Your emergency contact will be displayed if your mental health assessment reaches a high-risk level.
          Please ensure this information is accurate and up-to-date.
          For immediate crisis support, call iCall: <strong className="text-teal-400">9152987821</strong>.
        </p>
      </div>
    </div>
  );
}
