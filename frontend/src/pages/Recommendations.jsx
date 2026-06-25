import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Moon, Dumbbell, Sparkles, Phone, RefreshCw,
  ChevronDown, ChevronUp, ExternalLink, Clock, AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import { RiskBadge, LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const SECTION_CONFIG = [
  { key: 'crisis',     icon: AlertTriangle, title: 'Crisis Support',           color: 'red',    border: 'border-red-500/30',    bg: 'bg-red-500/10',    text: 'text-red-400',    desc: 'Immediate help when you need it most' },
  { key: 'meditation', icon: Sparkles,      title: 'Meditation & Mindfulness', color: 'teal',   border: 'border-teal-500/20',   bg: 'bg-teal-500/10',   text: 'text-teal-400',   desc: 'Calm your mind and reduce mental chatter' },
  { key: 'sleep',      icon: Moon,          title: 'Sleep Hygiene',            color: 'blue',   border: 'border-blue-500/20',   bg: 'bg-blue-500/10',   text: 'text-blue-400',   desc: 'Better rest for better mental health' },
  { key: 'exercise',   icon: Dumbbell,      title: 'Physical Activity',        color: 'green',  border: 'border-green-500/20',  bg: 'bg-green-500/10',  text: 'text-green-400',  desc: 'Movement as medicine for mood and anxiety' },
  { key: 'wellness',   icon: Heart,         title: 'Mental Wellness',          color: 'violet', border: 'border-violet-500/20', bg: 'bg-violet-500/10', text: 'text-violet-400', desc: 'Holistic practices for emotional well-being' },
];

const TIPS_BY_RISK = {
  low:      ['You are doing well! Keep up your current healthy habits.', 'Practice gratitude daily — write 3 things you are grateful for.', 'Regular check-ins prevent issues from escalating.', 'Invest in your social connections — they are deeply protective.'],
  moderate: ['Consistency matters — small daily habits add up significantly.', 'Do not hesitate to talk to someone you trust about how you feel.', 'Reduce screen time before bed for better sleep quality.', 'Limit alcohol — it worsens both anxiety and depression.'],
  high:     ['Please reach out for professional support today — do not delay.', 'You are not alone. Help is available and people care about you.', 'This crisis is temporary. With the right support, things improve.', 'Contacting a helpline is an act of incredible strength, not weakness.'],
};

function RecommendationCard({ item, sectionColor, sectionBg, sectionText }) {
  const handleClick = () => {
    if (!item.link) return;
    if (item.link.startsWith('tel:')) {
      window.location.href = item.link;
    } else {
      window.open(item.link, '_blank', 'noopener,noreferrer');
    }
  };

  const isClickable = !!item.link;
  const isCall = item.link && item.link.startsWith('tel:');

  return (
    <motion.div
      whileHover={isClickable ? { scale: 1.02, y: -2 } : {}}
      whileTap={isClickable ? { scale: 0.98 } : {}}
      onClick={isClickable ? handleClick : undefined}
      className={`flex items-start gap-4 p-4 rounded-xl border transition-all duration-200 ${
        isClickable
          ? `cursor-pointer hover:border-${sectionColor}-400/50 hover:shadow-lg hover:shadow-${sectionColor}-500/10 ${sectionBg} border-${sectionColor}-500/20`
          : 'bg-gray-800/30 border-gray-700/50 cursor-default'
      }`}
    >
      <div className="text-2xl flex-shrink-0 mt-0.5">{item.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`font-semibold text-sm ${isClickable ? sectionText : 'text-gray-200'}`}>{item.title}</p>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {item.duration && (
              <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">
                <Clock size={9} /> {item.duration}
              </span>
            )}
            {isCall && (
              <span className="text-xs bg-green-900/50 text-green-400 px-2 py-0.5 rounded-full border border-green-800 font-semibold">
                📞 Call
              </span>
            )}
            {isClickable && !isCall && (
              <ExternalLink size={12} className="text-gray-500 flex-shrink-0" />
            )}
          </div>
        </div>
        <p className="text-gray-400 text-xs mt-1 leading-relaxed">{item.desc}</p>
      </div>
    </motion.div>
  );
}

function RecommendationSection({ section, items }) {
  const [open, setOpen] = useState(true);
  const { icon: Icon, title, desc, bg, border, text, key } = section;

  if (!items || items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border ${border} overflow-hidden`}
      style={{ background: 'linear-gradient(135deg,rgba(26,26,64,0.8) 0%,rgba(10,10,37,0.9) 100%)' }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
            <Icon size={18} className={text} />
          </div>
          <div className="text-left">
            <p className={`font-display font-semibold text-sm ${text}`}>{title}</p>
            <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
          </div>
          <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${bg} ${text} border ${border}`}>
            {items.length} items
          </span>
        </div>
        {open ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 pb-5 space-y-3"
          >
            {items.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <RecommendationCard
                  item={item}
                  sectionColor={section.color}
                  sectionBg={bg}
                  sectionText={text}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchRecs(); }, []);

  const fetchRecs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/recommendations/get');
      setData(res.data);
    } catch {
      toast.error('Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const risk = data?.risk_level || 'low';
  const recs = data?.recommendations || {};
  const tips = TIPS_BY_RISK[risk] || TIPS_BY_RISK.low;

  const riskBannerStyle = {
    high:     'border-red-500/30 from-red-500/10 to-red-600/5',
    moderate: 'border-yellow-500/30 from-yellow-500/10 to-yellow-600/5',
    low:      'border-teal-500/30 from-teal-500/10 to-teal-600/5',
  }[risk];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">Self-Care Recommendations</h1>
          <p className="section-subtitle">Personalised guidance — click any card to open the resource</p>
        </div>
        <div className="flex items-center gap-3">
          <RiskBadge level={risk} />
          <button onClick={fetchRecs} className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      {/* Quick Tips Banner */}
      <div className={`p-5 rounded-2xl border bg-gradient-to-br ${riskBannerStyle}`}>
        <p className="font-display font-semibold text-gray-100 mb-3 text-sm">
          {risk === 'high' ? '🆘' : risk === 'moderate' ? '⚠️' : '💡'} Key Guidance for Your Risk Level
        </p>
        <ul className="space-y-1.5">
          {tips.map((tip, i) => (
            <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
              <span className={risk === 'high' ? 'text-red-400 mt-0.5' : risk === 'moderate' ? 'text-yellow-400 mt-0.5' : 'text-teal-400 mt-0.5'}>•</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {SECTION_CONFIG.map(section => (
          <RecommendationSection
            key={section.key}
            section={section}
            items={recs[section.key] || []}
          />
        ))}
      </div>

      {/* Disclaimer */}
      <div className="p-4 bg-gray-900/50 rounded-xl border border-gray-800">
        <p className="text-gray-500 text-xs leading-relaxed">
          <strong className="text-gray-400">Disclaimer:</strong> These recommendations are for educational purposes only and do not constitute medical advice.
          Always consult a qualified mental health professional for diagnosis and treatment.
          If you are in crisis, call iCall: <strong className="text-teal-400">9152987821</strong> or NIMHANS: <strong className="text-teal-400">080-46110007</strong>.
        </p>
      </div>
    </div>
  );
}
