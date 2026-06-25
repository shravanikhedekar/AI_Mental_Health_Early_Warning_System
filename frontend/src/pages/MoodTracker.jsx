import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { SmilePlus, Smile, Frown, Zap, Moon, Trash2 } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, EmptyState } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const MOOD_EMOJIS = ['😢', '😞', '😟', '😕', '😐', '🙂', '😊', '😄', '😁', '🤩'];
const MOOD_LABELS_MAP = {
  1: 'Terrible', 2: 'Very Bad', 3: 'Bad', 4: 'Below Average',
  5: 'Average', 6: 'Okay', 7: 'Good', 8: 'Very Good', 9: 'Excellent', 10: 'Amazing'
};

export default function MoodTracker() {
  const [moods, setMoods] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    mood_score: 5, energy_level: 5, sleep_hours: 7, notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [historyRes, statsRes] = await Promise.all([
        api.get('/mood/history?days=14'),
        api.get('/mood/stats')
      ]);
      setMoods(historyRes.data.moods);
      setStats(statsRes.data.stats);
    } catch {
      toast.error('Failed to load mood data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/mood/add', {
        ...form,
        mood_label: MOOD_LABELS_MAP[form.mood_score]
      });
      toast.success('Mood logged!');
      setForm({ mood_score: 5, energy_level: 5, sleep_hours: 7, notes: '' });
      fetchData();
    } catch {
      toast.error('Failed to log mood');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/mood/${id}`);
      setMoods(moods.filter(m => m.id !== id));
      toast.success('Entry deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const chartData = moods.map(m => ({
    date: new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: m.mood_score
  }));

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="section-title">Mood Tracker</h1>
        <p className="section-subtitle">Track your daily emotional well-being</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Log Mood Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="card-glow border border-teal-500/20 space-y-5">
            <h2 className="font-display font-semibold text-gray-100">How are you feeling?</h2>

            {/* Mood Score */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-300 text-sm font-medium">Mood</label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{MOOD_EMOJIS[form.mood_score - 1]}</span>
                  <span className="text-teal-400 font-bold text-sm">{MOOD_LABELS_MAP[form.mood_score]}</span>
                </div>
              </div>
              <input
                type="range" min="1" max="10" value={form.mood_score}
                onChange={e => setForm({ ...form, mood_score: parseInt(e.target.value) })}
                className="w-full accent-teal-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span><Frown size={10} className="inline" /> Terrible</span>
                <span>Amazing <Smile size={10} className="inline" /></span>
              </div>
            </div>

            {/* Energy */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-300 text-sm font-medium flex items-center gap-1.5">
                  <Zap size={13} className="text-yellow-400" /> Energy
                </label>
                <span className="text-teal-400 font-bold text-sm">{form.energy_level}/10</span>
              </div>
              <input
                type="range" min="1" max="10" value={form.energy_level}
                onChange={e => setForm({ ...form, energy_level: parseInt(e.target.value) })}
                className="w-full accent-yellow-500 cursor-pointer"
              />
            </div>

            {/* Sleep */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-300 text-sm font-medium flex items-center gap-1.5">
                  <Moon size={13} className="text-blue-400" /> Sleep
                </label>
                <span className="text-teal-400 font-bold text-sm">{form.sleep_hours}h</span>
              </div>
              <input
                type="range" min="3" max="12" step="0.5" value={form.sleep_hours}
                onChange={e => setForm({ ...form, sleep_hours: parseFloat(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="text-gray-300 text-sm font-medium mb-2 block">Notes (optional)</label>
              <textarea
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="How was your day?"
                rows={3}
                className="input-field resize-none"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2">
              {submitting
                ? <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                : <><SmilePlus size={16} /> Log Mood</>
              }
            </button>
          </form>

          {/* Stats */}
          {stats && stats.total > 0 && (
            <div className="card mt-4 space-y-3">
              <h3 className="font-display font-semibold text-gray-100 text-sm">Your Stats</h3>
              {[
                { label: 'Average Mood', value: `${stats.average}/10` },
                { label: 'Highest', value: `${stats.highest}/10` },
                { label: 'Lowest', value: `${stats.lowest}/10` },
                { label: 'Trend', value: stats.trend, capitalize: true },
              ].map(({ label, value, capitalize }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-400">{label}</span>
                  <span className={`font-medium ${capitalize && stats.trend === 'improving' ? 'text-green-400' : capitalize && stats.trend === 'declining' ? 'text-red-400' : 'text-gray-200'}`}>{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart + History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          <div className="card">
            <h2 className="font-display font-semibold text-gray-100 mb-4">Mood Trend (14 days)</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis domain={[1, 10]} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                    formatter={(v) => [v, 'Mood Score']} />
                  <Line type="monotone" dataKey="score" stroke="#26c6c6" strokeWidth={2.5}
                    dot={{ fill: '#26c6c6', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-600 text-sm">
                Log your first mood to see the trend
              </div>
            )}
          </div>

          {/* History */}
          <div className="card">
            <h2 className="font-display font-semibold text-gray-100 mb-4">Recent Entries</h2>
            {moods.length === 0 ? (
              <EmptyState icon={SmilePlus} title="No mood entries" description="Start logging your daily mood to track patterns." />
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {[...moods].reverse().map(mood => (
                  <motion.div
                    key={mood.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl"
                  >
                    <span className="text-2xl">{MOOD_EMOJIS[mood.mood_score - 1]}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-200 text-sm font-medium">{mood.mood_label}</span>
                        <span className="text-gray-500 text-xs">
                          {new Date(mood.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      {mood.notes && <p className="text-gray-500 text-xs mt-0.5 truncate">{mood.notes}</p>}
                    </div>
                    <span className="text-teal-400 font-bold text-sm w-8 text-right">{mood.mood_score}</span>
                    <button onClick={() => handleDelete(mood.id)} className="text-gray-700 hover:text-red-400 transition-colors ml-1">
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
