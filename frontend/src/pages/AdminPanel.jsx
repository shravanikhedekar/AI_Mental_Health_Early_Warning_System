import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { ShieldCheck, Users, Brain, AlertTriangle, Activity, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../services/api';
import { StatCard, RiskBadge, LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, reportRes, assessmentsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/risk-report'),
        api.get('/admin/assessments'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setReport(reportRes.data.report);
      setAssessments(assessmentsRes.data.assessments);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const riskChartData = report ? [
    { name: 'Low Risk', count: report.low_risk, fill: '#4ade80' },
    { name: 'Moderate', count: report.moderate_risk, fill: '#facc15' },
    { name: 'High Risk', count: report.high_risk, fill: '#f87171' },
  ] : [];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'assessments', label: 'Assessments' },
    { id: 'risk', label: 'Risk Report' },
  ];

  return (
    <div className="max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center">
            <ShieldCheck size={18} className="text-violet-400" />
          </div>
          <div>
            <h1 className="section-title mb-0">Admin Panel</h1>
            <p className="text-gray-500 text-xs">System overview and management</p>
          </div>
        </div>
        <button onClick={fetchAll} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800 pb-0 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-teal-500 text-teal-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Users" value={stats.total_users} icon={Users} color="teal" subtitle={`+${stats.new_users_this_week} this week`} />
            <StatCard title="Total Assessments" value={stats.total_assessments} icon={Brain} color="violet" subtitle={`+${stats.new_assessments_this_week} this week`} />
            <StatCard title="Mood Entries" value={stats.total_moods} icon={Activity} color="green" />
            <StatCard title="Journal Entries" value={stats.total_journals} icon={Brain} color="blue" />
          </div>

          {report && (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-display font-semibold text-gray-100 mb-4">Risk Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={riskChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {riskChartData.map((entry, i) => (
                        <rect key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h3 className="font-display font-semibold text-gray-100 mb-4">Risk Summary</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Low Risk', count: report.low_risk, pct: report.total_assessments ? Math.round(report.low_risk / report.total_assessments * 100) : 0, color: 'bg-green-500' },
                    { label: 'Moderate', count: report.moderate_risk, pct: report.total_assessments ? Math.round(report.moderate_risk / report.total_assessments * 100) : 0, color: 'bg-yellow-500' },
                    { label: 'High Risk', count: report.high_risk, pct: report.total_assessments ? Math.round(report.high_risk / report.total_assessments * 100) : 0, color: 'bg-red-500' },
                  ].map(({ label, count, pct, color }) => (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-gray-400">{label}</span>
                        <span className="text-gray-300 font-medium">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  {['ID', 'Username', 'Email', 'Full Name', 'Age', 'Gender', 'Admin', 'Joined'].map(h => (
                    <th key={h} className="text-left text-gray-500 font-medium py-3 px-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-3 text-gray-500">#{u.id}</td>
                    <td className="py-3 px-3 text-gray-200 font-medium">{u.username}</td>
                    <td className="py-3 px-3 text-gray-400">{u.email}</td>
                    <td className="py-3 px-3 text-gray-400">{u.full_name || '—'}</td>
                    <td className="py-3 px-3 text-gray-400">{u.age || '—'}</td>
                    <td className="py-3 px-3 text-gray-400 capitalize">{u.gender || '—'}</td>
                    <td className="py-3 px-3">
                      {u.is_admin
                        ? <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full border border-violet-500/30">Admin</span>
                        : <span className="text-xs text-gray-600">User</span>}
                    </td>
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">
                      {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <p className="text-center text-gray-600 py-8">No users found</p>
            )}
          </div>
        </motion.div>
      )}

      {/* Assessments Tab */}
      {activeTab === 'assessments' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  {['ID', 'User', 'Anxiety', 'Depression', 'Stress', 'Total', 'Risk', 'AI Prediction', 'Date'].map(h => (
                    <th key={h} className="text-left text-gray-500 font-medium py-3 px-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assessments.map(a => (
                  <tr key={a.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-3 text-gray-500">#{a.id}</td>
                    <td className="py-3 px-3 text-gray-200 font-medium">{a.username}</td>
                    <td className="py-3 px-3 text-gray-400">{a.anxiety_score}</td>
                    <td className="py-3 px-3 text-gray-400">{a.depression_score}</td>
                    <td className="py-3 px-3 text-gray-400">{a.stress_score}</td>
                    <td className="py-3 px-3 text-gray-300 font-medium">{a.total_score}</td>
                    <td className="py-3 px-3"><RiskBadge level={a.risk_level} /></td>
                    <td className="py-3 px-3">
                      <RiskBadge level={a.ml_prediction} />
                      {a.ml_confidence && (
                        <span className="text-xs text-gray-600 ml-1">{(a.ml_confidence * 100).toFixed(0)}%</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-500 whitespace-nowrap">
                      {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {assessments.length === 0 && (
              <p className="text-center text-gray-600 py-8">No assessments found</p>
            )}
          </div>
        </motion.div>
      )}

      {/* Risk Report Tab */}
      {activeTab === 'risk' && report && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {report.high_risk_users.length > 0 ? (
            <div className="card border border-red-500/20">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={16} className="text-red-400" />
                <h3 className="font-display font-semibold text-red-300">High Risk Users</h3>
                <span className="bg-red-900/50 text-red-400 text-xs px-2 py-0.5 rounded-full border border-red-800">
                  {report.high_risk_users.length}
                </span>
              </div>
              <div className="space-y-3">
                {report.high_risk_users.map((u, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-red-900/10 rounded-xl border border-red-900/30 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-200 font-medium text-sm">{u.username}</p>
                      <p className="text-gray-500 text-xs">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-400 text-sm font-semibold">Score: {u.total_score}</p>
                      <p className="text-gray-600 text-xs">
                        {new Date(u.assessment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    {u.emergency_contact && (
                      <div className="text-right">
                        <p className="text-gray-400 text-xs">Emergency: {u.emergency_contact}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck size={24} className="text-green-400" />
              </div>
              <p className="text-gray-300 font-semibold">No High Risk Users</p>
              <p className="text-gray-500 text-sm mt-1">All recent assessments show low or moderate risk levels.</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
