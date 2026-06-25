import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Brain, SmilePlus, BookOpen, AlertTriangle,
  TrendingUp, ChevronRight, Phone, Bot,
  Calendar, Stethoscope, Heart
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCard, RiskBadge, LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [emergency, setEmergency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, emergencyRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/emergency-check'),
      ]);
      setStats(statsRes.data);
      setEmergency(emergencyRes.data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const riskDist = stats?.stats?.risk_distribution || {};
  const riskPieData = [
    { name: 'Low',      value: riskDist.low      || 0, color: '#4ade80' },
    { name: 'Moderate', value: riskDist.moderate  || 0, color: '#facc15' },
    { name: 'High',     value: riskDist.high      || 0, color: '#f87171' },
  ].filter(d => d.value > 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="space-y-6 max-w-7xl">

      {/* Welcome */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-100">
            {greeting}, <span className="text-teal-400">{user?.full_name || user?.username}</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/assessment" className="btn-primary flex items-center gap-2 text-sm">
          <Brain size={15} /> Take Assessment
        </Link>
      </div>

      {/* High Risk Alert Banner */}
      {emergency?.is_high_risk && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl border border-red-500/40 flex items-start gap-4 flex-wrap"
          style={{ background: 'linear-gradient(135deg,rgba(239,68,68,0.12) 0%,rgba(239,68,68,0.04) 100%)' }}
        >
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={18} className="text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-red-300 font-semibold text-sm">High Risk Detected</p>
            <p className="text-red-400/70 text-xs mt-0.5">
              Your last assessment indicates high mental health risk. Please seek professional support today.
            </p>
            {emergency?.emergency_contact && (
              <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1.5">
                <Phone size={11} />
                Emergency contact: <strong>{emergency.emergency_contact}</strong> — {emergency.emergency_phone}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/doctors" className="btn-danger text-xs py-2 px-3">
              Find Doctor
            </Link>
            <a href="tel:9152987821" className="btn-danger text-xs py-2 px-3">
              Call iCall
            </a>
          </div>
        </motion.div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Assessments"
          value={stats?.stats?.total_assessments || 0}
          icon={Brain} color="teal" subtitle="All time"
        />
        <StatCard
          title="Avg Mood (30d)"
          value={stats?.stats?.avg_mood ? `${stats.stats.avg_mood}/10` : '—'}
          icon={SmilePlus} color="violet"
          subtitle={`${stats?.stats?.total_moods || 0} entries`}
        />
        <StatCard
          title="Journal Entries"
          value={stats?.stats?.journal_count || 0}
          icon={BookOpen} color="blue" subtitle="Total logged"
        />
        <StatCard
          title="Current Risk"
          value={
            stats?.stats?.latest_risk && stats.stats.latest_risk !== 'none'
              ? stats.stats.latest_risk.toUpperCase()
              : '—'
          }
          icon={TrendingUp}
          color={
            stats?.stats?.latest_risk === 'high' ? 'red'
            : stats?.stats?.latest_risk === 'moderate' ? 'yellow'
            : 'green'
          }
          subtitle="Latest assessment"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Assessment Trend */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-semibold text-gray-100 text-sm">Assessment Trend</h2>
              <p className="text-gray-500 text-xs mt-0.5">Anxiety, Depression & Stress scores over time</p>
            </div>
            <Link to="/assessment" className="text-teal-400 text-xs hover:text-teal-300 flex items-center gap-1">
              New <ChevronRight size={12} />
            </Link>
          </div>
          {stats?.assessment_trend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.assessment_trend}>
                <defs>
                  <linearGradient id="gAnx" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#26c6c6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#26c6c6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gDep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="anxiety"    stroke="#26c6c6" fill="url(#gAnx)" strokeWidth={2} name="Anxiety" />
                <Area type="monotone" dataKey="depression" stroke="#a855f7" fill="url(#gDep)" strokeWidth={2} name="Depression" />
                <Area type="monotone" dataKey="stress"     stroke="#facc15" fill="none"        strokeWidth={2} name="Stress" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-3 text-gray-600">
              <Brain size={28} />
              <p className="text-sm">Complete an assessment to see trends</p>
              <Link to="/assessment" className="btn-primary text-xs py-2 px-4">Start Assessment</Link>
            </div>
          )}
        </div>

        {/* Risk Distribution */}
        <div className="card">
          <h2 className="font-display font-semibold text-gray-100 text-sm mb-1">Risk Distribution</h2>
          <p className="text-gray-500 text-xs mb-4">All assessments</p>
          {riskPieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={riskPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={4} dataKey="value">
                    {riskPieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-3">
                {riskPieData.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                      <span className="text-gray-400">{name}</span>
                    </div>
                    <span className="text-gray-300 font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-600 text-xs text-center">
              No assessments yet
            </div>
          )}
        </div>
      </div>

      {/* Mood Trend */}
      {stats?.mood_trend?.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-gray-100 text-sm">Mood Trend (14 days)</h2>
              <p className="text-gray-500 text-xs mt-0.5">Daily mood score 1–10</p>
            </div>
            <Link to="/mood" className="text-teal-400 text-xs hover:text-teal-300 flex items-center gap-1">
              Log Mood <ChevronRight size={12} />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={stats.mood_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="score" fill="#26c6c6" radius={[4, 4, 0, 0]} name="Mood Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick Actions — all 8 features */}
      <div>
        <h2 className="font-display font-semibold text-gray-300 text-sm mb-3">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { to: '/assessment',       icon: Brain,        label: 'Assessment',   color: 'teal'   },
            { to: '/mood',             icon: SmilePlus,    label: 'Mood',         color: 'violet' },
            { to: '/journal',          icon: BookOpen,     label: 'Journal',      color: 'blue'   },
            { to: '/recommendations',  icon: Heart,        label: 'Self Care',    color: 'green'  },
            { to: '/doctors',          icon: Stethoscope,  label: 'Doctors',      color: 'red'    },
            { to: '/timetable',        icon: Calendar,     label: 'Timetable',    color: 'yellow' },
            { to: '/chatbot',          icon: Bot,          label: 'MindBot',      color: 'teal'   },
            { to: '/profile',          icon: TrendingUp,   label: 'Profile',      color: 'violet' },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link key={to} to={to}>
              <motion.div
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="card text-center py-4 px-2 cursor-pointer hover:border-gray-700 transition-all"
              >
                <div className={`w-9 h-9 rounded-xl mx-auto mb-2 flex items-center justify-center bg-${color}-500/10 border border-${color}-500/20`}>
                  <Icon size={16} className={`text-${color}-400`} />
                </div>
                <p className="text-gray-400 text-xs font-medium leading-tight">{label}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
