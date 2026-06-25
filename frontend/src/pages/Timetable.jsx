import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, RefreshCw, ChevronDown, ChevronUp,
  Sparkles, Moon, Dumbbell, Heart, Utensils, Users,
  Palette, Phone, CheckCircle, Clock
} from 'lucide-react';
import api from '../services/api';
import { RiskBadge, LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const CATEGORY_CONFIG = {
  mindfulness: { icon: Sparkles, color: 'teal',   label: 'Mindfulness' },
  sleep:       { icon: Moon,     color: 'blue',    label: 'Sleep' },
  exercise:    { icon: Dumbbell, color: 'green',   label: 'Exercise' },
  nutrition:   { icon: Utensils, color: 'yellow',  label: 'Nutrition' },
  social:      { icon: Users,    color: 'violet',  label: 'Social' },
  hobby:       { icon: Palette,  color: 'pink',    label: 'Hobby' },
  medical:     { icon: Phone,    color: 'red',     label: 'Medical' },
};

const DAY_COLOR_MAP = {
  teal:   { bg: 'bg-teal-500/10',   border: 'border-teal-500/20',   text: 'text-teal-400',   dot: 'bg-teal-400' },
  green:  { bg: 'bg-green-500/10',  border: 'border-green-500/20',  text: 'text-green-400',  dot: 'bg-green-400' },
  blue:   { bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   text: 'text-blue-400',   dot: 'bg-blue-400' },
  yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400', dot: 'bg-violet-400' },
  orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400', dot: 'bg-orange-400' },
  pink:   { bg: 'bg-pink-500/10',   border: 'border-pink-500/20',   text: 'text-pink-400',   dot: 'bg-pink-400' },
  red:    { bg: 'bg-red-500/10',    border: 'border-red-500/20',    text: 'text-red-400',    dot: 'bg-red-400' },
};

const TODAY = new Date().toLocaleDateString('en-US', { weekday: 'long' });

function ActivityRow({ activity }) {
  const [done, setDone] = useState(false);
  const catConf = CATEGORY_CONFIG[activity.category] || CATEGORY_CONFIG.mindfulness;
  const CatIcon = catConf.icon;

  return (
    <motion.div
      whileHover={{ x: 3 }}
      onClick={() => setDone(!done)}
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all group ${
        done ? 'bg-teal-500/10 border border-teal-500/20' : 'bg-gray-800/40 border border-gray-700/50 hover:border-gray-600'
      }`}
    >
      <div className={`flex-shrink-0 transition-all ${done ? 'text-teal-400' : 'text-gray-600'}`}>
        {done ? <CheckCircle size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-gray-700 group-hover:border-gray-500" />}
      </div>

      <span className="text-xl flex-shrink-0">{activity.icon}</span>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium transition-all ${done ? 'line-through text-gray-500' : 'text-gray-200'}`}>
          {activity.activity}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-gray-500 text-xs flex items-center gap-1">
            <Clock size={9} /> {activity.time}
          </span>
          {activity.duration && (
            <span className="text-gray-600 text-xs">· {activity.duration}</span>
          )}
        </div>
      </div>

      <div className={`flex-shrink-0 flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-${catConf.color}-500/10 text-${catConf.color}-400 border border-${catConf.color}-500/20`}>
        <CatIcon size={9} />
        <span className="hidden sm:inline">{catConf.label}</span>
      </div>
    </motion.div>
  );
}

function DayCard({ dayPlan, index, isToday }) {
  const [open, setOpen] = useState(isToday);
  const colors = DAY_COLOR_MAP[dayPlan.color] || DAY_COLOR_MAP.teal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={`rounded-2xl border overflow-hidden ${isToday ? `border-teal-500/50 ring-1 ring-teal-500/20` : 'border-gray-800'}`}
      style={{ background: 'linear-gradient(135deg,rgba(26,26,64,0.85) 0%,rgba(10,10,37,0.95) 100%)' }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center`}>
            <span className="font-display font-bold text-sm ${colors.text}">{dayPlan.day.slice(0, 3)}</span>
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <p className="font-display font-semibold text-gray-100 text-sm">{dayPlan.day}</p>
              {isToday && (
                <span className="text-xs bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/30 font-semibold">
                  Today
                </span>
              )}
            </div>
            <p className={`text-xs ${colors.text}`}>{dayPlan.theme} · {dayPlan.activities.length} activities</p>
          </div>
        </div>
        {open ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-4 space-y-2"
          >
            <p className="text-gray-500 text-xs mb-3">Click an activity to mark it done ✓</p>
            {dayPlan.activities.map((act, i) => (
              <ActivityRow key={i} activity={act} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Timetable() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { fetchTimetable(); }, []);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await api.get('/timetable/current');
      setTimetable(res.data.timetable);
    } catch {
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const regenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/timetable/generate');
      setTimetable(res.data.timetable);
      toast.success('Timetable generated!');
    } catch {
      toast.error('Failed to generate timetable');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const plan = timetable?.plan || [];
  const risk = timetable?.risk_level || 'low';
  const weekStart = timetable?.week_start
    ? new Date(timetable.week_start).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : '';

  const riskDesc = {
    low:      { msg: 'Your wellness plan is designed for maintenance and growth.', color: 'border-teal-500/20 from-teal-500/8 to-transparent' },
    moderate: { msg: 'Your plan focuses on recovery, balance, and building resilience.', color: 'border-yellow-500/20 from-yellow-500/8 to-transparent' },
    high:     { msg: 'Your plan prioritises stabilisation, professional support, and gentle care.', color: 'border-red-500/20 from-red-500/8 to-transparent' },
  }[risk] || {};

  // Category summary
  const categoryCount = {};
  plan.forEach(day => {
    day.activities.forEach(act => {
      categoryCount[act.category] = (categoryCount[act.category] || 0) + 1;
    });
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">Weekly Wellness Timetable</h1>
          <p className="section-subtitle">
            Week of {weekStart} · Auto-generated based on your risk level
          </p>
        </div>
        <div className="flex items-center gap-3">
          <RiskBadge level={risk} />
          <button
            onClick={regenerate}
            disabled={generating}
            className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"
          >
            {generating
              ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              : <RefreshCw size={13} />
            }
            Regenerate
          </button>
        </div>
      </div>

      {/* Risk Message */}
      <div className={`p-4 rounded-2xl border bg-gradient-to-br ${riskDesc.color}`}>
        <div className="flex items-center gap-3">
          <Calendar size={18} className="text-gray-400 flex-shrink-0" />
          <p className="text-gray-300 text-sm">{riskDesc.msg}</p>
        </div>
      </div>

      {/* Category Summary */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {Object.entries(categoryCount).map(([cat, count]) => {
          const conf = CATEGORY_CONFIG[cat];
          if (!conf) return null;
          const CatIcon = conf.icon;
          return (
            <div key={cat} className={`flex flex-col items-center gap-1 p-2.5 rounded-xl bg-${conf.color}-500/10 border border-${conf.color}-500/20`}>
              <CatIcon size={16} className={`text-${conf.color}-400`} />
              <span className={`text-xs font-bold text-${conf.color}-400`}>{count}</span>
              <span className="text-gray-600 text-xs leading-tight text-center">{conf.label}</span>
            </div>
          );
        })}
      </div>

      {/* Day Plans */}
      <div className="space-y-3">
        {plan.map((dayPlan, i) => (
          <DayCard
            key={dayPlan.day}
            dayPlan={dayPlan}
            index={i}
            isToday={dayPlan.day === TODAY}
          />
        ))}
      </div>

      {plan.length === 0 && (
        <div className="text-center py-16">
          <Calendar size={40} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-semibold">No timetable yet</p>
          <p className="text-gray-600 text-sm mb-6">Complete an assessment first, then generate your plan.</p>
          <button onClick={regenerate} className="btn-primary">
            Generate My Plan
          </button>
        </div>
      )}

      {/* Note */}
      <div className="p-4 bg-gray-900/50 rounded-xl border border-gray-800">
        <p className="text-gray-500 text-xs leading-relaxed">
          <strong className="text-gray-400">How it works:</strong> Your timetable is automatically generated every week based on your latest mental health assessment.
          Click any activity to mark it complete. Timetable updates when you take a new assessment.
        </p>
      </div>
    </div>
  );
}
