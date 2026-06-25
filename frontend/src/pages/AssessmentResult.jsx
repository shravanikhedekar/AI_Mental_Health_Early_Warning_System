import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Brain, AlertTriangle, CheckCircle, AlertCircle, ArrowRight, Phone, Heart } from 'lucide-react';
import api from '../services/api';
import { RiskBadge, LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const RISK_CONFIG = {
  low: {
    icon: CheckCircle,
    color: 'green',
    bg: 'from-green-500/15 to-green-600/5',
    border: 'border-green-500/30',
    iconColor: 'text-green-400',
    message: 'Your mental health indicators are within normal range.',
    sub: 'Continue your healthy routines and check in regularly.'
  },
  moderate: {
    icon: AlertCircle,
    color: 'yellow',
    bg: 'from-yellow-500/15 to-yellow-600/5',
    border: 'border-yellow-500/30',
    iconColor: 'text-yellow-400',
    message: 'Some areas of concern detected in your assessment.',
    sub: 'Consider speaking with a counselor or implementing self-care strategies.'
  },
  high: {
    icon: AlertTriangle,
    color: 'red',
    bg: 'from-red-500/15 to-red-600/5',
    border: 'border-red-500/30',
    iconColor: 'text-red-400',
    message: 'Your assessment indicates elevated mental health risk.',
    sub: 'Please reach out to a mental health professional or crisis helpline immediately.'
  }
};

export default function AssessmentResult() {
  const { id } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/assessment/${id}`).then(res => {
      setAssessment(res.data.assessment);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load result');
      setLoading(false);
    });
  }, [id]);

  if (loading) return <LoadingSpinner size="lg" />;
  if (!assessment) return <div className="text-gray-400 text-center py-20">Assessment not found</div>;

  const risk = assessment.risk_level;
  const config = RISK_CONFIG[risk] || RISK_CONFIG.low;
  const Icon = config.icon;

  const radarData = [
    { subject: 'Anxiety', score: assessment.anxiety_score, max: 21, pct: Math.round((assessment.anxiety_score / 21) * 100) },
    { subject: 'Depression', score: assessment.depression_score, max: 27, pct: Math.round((assessment.depression_score / 27) * 100) },
    { subject: 'Stress', score: assessment.stress_score, max: 30, pct: Math.round((assessment.stress_score / 30) * 100) },
  ];

  const radarChartData = radarData.map(d => ({ subject: d.subject, value: d.pct }));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Risk Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-2xl border bg-gradient-to-br ${config.bg} ${config.border}`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-${config.color}-500/20 flex-shrink-0`}>
            <Icon size={28} className={config.iconColor} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="font-display text-xl font-bold text-gray-100">Assessment Complete</h1>
              <RiskBadge level={risk} />
            </div>
            <p className="text-gray-300 text-sm">{config.message}</p>
            <p className="text-gray-500 text-xs mt-1">{config.sub}</p>
            {assessment.ml_confidence && (
              <p className="text-gray-600 text-xs mt-2">
                AI confidence: {assessment.ml_confidence.toFixed(1)}%
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Scores */}
      <div className="grid grid-cols-3 gap-4">
        {radarData.map(({ subject, score, max, pct }) => (
          <motion.div
            key={subject}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card text-center"
          >
            <p className="text-gray-400 text-xs mb-2">{subject}</p>
            <p className="font-display text-2xl font-bold text-gray-100">{score}<span className="text-gray-600 text-sm">/{max}</span></p>
            <div className="mt-2 h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${pct < 30 ? 'bg-green-500' : pct < 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${pct}%` }}
              ></div>
            </div>
            <p className={`text-xs mt-1 ${pct < 30 ? 'text-green-400' : pct < 60 ? 'text-yellow-400' : 'text-red-400'}`}>
              {pct}%
            </p>
          </motion.div>
        ))}
      </div>

      {/* Radar Chart */}
      <div className="card">
        <h2 className="font-display font-semibold text-gray-100 mb-4 text-center">Mental Health Profile</h2>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarChartData}>
            <PolarGrid stroke="#1f2937" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
            <Radar name="Score" dataKey="value" stroke="#26c6c6" fill="#26c6c6" fillOpacity={0.2} strokeWidth={2} />
            <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
              formatter={(v) => [`${v}%`, 'Severity']} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Crisis Resources (if high risk) */}
      {risk === 'high' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-600/5"
        >
          <div className="flex items-center gap-2 mb-4">
            <Phone size={16} className="text-red-400" />
            <h2 className="font-display font-semibold text-red-300">Crisis Support Resources</h2>
          </div>
          <div className="space-y-3">
            {[
              { name: 'iCall (India)', number: '9152987821' },
              { name: 'Vandrevala Foundation', number: '1860-2662-345' },
              { name: 'NIMHANS', number: '080-46110007' },
            ].map(({ name, number }) => (
              <div key={name} className="flex items-center justify-between bg-gray-900/50 rounded-xl px-4 py-3">
                <span className="text-gray-300 text-sm">{name}</span>
                <a href={`tel:${number}`} className="text-red-400 font-semibold text-sm hover:text-red-300 transition-colors">
                  {number}
                </a>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Link to="/recommendations" className="btn-primary flex items-center gap-2 text-sm">
          <Heart size={15} /> View Recommendations
        </Link>
        <Link to="/mood" className="btn-secondary flex items-center gap-2 text-sm">
          Log Today's Mood <ArrowRight size={15} />
        </Link>
        <Link to="/assessment" className="btn-secondary flex items-center gap-2 text-sm">
          <Brain size={15} /> New Assessment
        </Link>
      </div>
    </div>
  );
}
