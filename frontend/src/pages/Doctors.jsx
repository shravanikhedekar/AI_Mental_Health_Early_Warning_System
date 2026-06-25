import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Phone, MapPin, Mail, Globe, Star, Clock, Calendar,
  DollarSign, AlertTriangle, Stethoscope, Filter, ExternalLink
} from 'lucide-react';
import api from '../services/api';
import { RiskBadge, LoadingSpinner, EmptyState } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const SPECIALTY_COLORS = {
  'Psychiatrist': { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400' },
  'Clinical Psychologist': { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400' },
  'Counselling Psychologist': { bg: 'bg-teal-500/10', border: 'border-teal-500/20', text: 'text-teal-400' },
  'Psychotherapist': { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400' },
  'Wellness & Mindfulness Coach': { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-400' },
  'Life Coach & Meditation Trainer': { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-400' },
  'Telepsychiatrist (Online Consultations)': { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-400' },
  'Senior Psychiatrist': { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400' },
  'Psychiatrist & Psychotherapist': { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400' },
  '24/7 Mental Health Crisis Support': { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400' },
};

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          className={i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'}
        />
      ))}
      <span className="text-gray-400 text-xs ml-1">{rating}</span>
    </div>
  );
}

function DoctorCard({ doctor, index }) {
  const [expanded, setExpanded] = useState(false);
  const colors = SPECIALTY_COLORS[doctor.specialty] || SPECIALTY_COLORS['Counselling Psychologist'];
  const isOnline = doctor.city === 'Online';

  const handleCall = () => { window.location.href = `tel:${doctor.phone.replace(/[^0-9+]/g, '')}`; };
  const handleEmail = () => { window.location.href = `mailto:${doctor.email}`; };
  const handleMaps = () => { window.open(doctor.maps_link || `https://maps.google.com/?q=${encodeURIComponent(doctor.address)}`, '_blank', 'noopener,noreferrer'); };
  const handleWebsite = () => { window.open(doctor.website, '_blank', 'noopener,noreferrer'); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`rounded-2xl border overflow-hidden transition-all duration-200 ${colors.border}`}
      style={{ background: 'linear-gradient(135deg,rgba(26,26,64,0.85) 0%,rgba(10,10,37,0.95) 100%)' }}
    >
      {/* Card Header */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className={`w-14 h-14 rounded-2xl ${colors.bg} border ${colors.border} flex items-center justify-center flex-shrink-0`}>
            <Stethoscope size={24} className={colors.text} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-display font-bold text-gray-100 text-base">{doctor.name}</h3>
                <p className={`text-xs font-medium mt-0.5 ${colors.text}`}>{doctor.specialty}</p>
              </div>
              {isOnline && (
                <span className="text-xs bg-green-900/50 text-green-400 px-2.5 py-1 rounded-full border border-green-800 font-semibold">
                  🟢 Online
                </span>
              )}
            </div>

            {doctor.qualification && (
              <p className="text-gray-500 text-xs mt-1.5">{doctor.qualification}</p>
            )}

            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StarRating rating={doctor.rating} />
              {doctor.consultation_fee && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <DollarSign size={10} /> {doctor.consultation_fee}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Hospital & Location */}
        <div className="mt-4 space-y-2">
          <div className="flex items-start gap-2">
            <MapPin size={13} className="text-gray-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-300 text-xs font-medium">{doctor.hospital}</p>
              <p className="text-gray-500 text-xs">{doctor.address}</p>
            </div>
          </div>

          {doctor.timing && (
            <div className="flex items-center gap-2">
              <Clock size={13} className="text-gray-500 flex-shrink-0" />
              <p className="text-gray-400 text-xs">
                <span className="text-gray-300">{doctor.available_days}</span> · {doctor.timing}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {/* Call Button - PRIMARY */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleCall}
            className="flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-gray-950 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-teal-500/20"
          >
            <Phone size={13} /> Call Now
          </motion.button>

          {/* Maps Button */}
          {doctor.maps_link && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleMaps}
              className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-600/30 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all"
            >
              <MapPin size={13} /> Directions
            </motion.button>
          )}

          {/* Email Button */}
          {doctor.email && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleEmail}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all"
            >
              <Mail size={13} /> Email
            </motion.button>
          )}

          {/* Website Button */}
          {doctor.website && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleWebsite}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all"
            >
              <Globe size={13} /> Website <ExternalLink size={10} />
            </motion.button>
          )}

          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors ml-auto"
          >
            {expanded ? 'Less info ↑' : 'More info ↓'}
          </button>
        </div>

        {/* Expanded Details */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-gray-800 space-y-2"
          >
            <div className="grid grid-cols-2 gap-3">
              {doctor.focus_area && (
                <div>
                  <p className="text-gray-600 text-xs mb-1">Specialises in</p>
                  <div className="flex flex-wrap gap-1">
                    {doctor.focus_area.split(',').map(f => (
                      <span key={f} className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border}`}>
                        {f.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="text-gray-600 text-xs mb-1">Consultation Fee</p>
                <p className="text-gray-300 text-xs font-semibold">{doctor.consultation_fee}</p>
              </div>
            </div>

            {/* Phone displayed as text link too */}
            <div>
              <p className="text-gray-600 text-xs mb-1">Phone Number</p>
              <a
                href={`tel:${doctor.phone.replace(/[^0-9+]/g, '')}`}
                className="text-teal-400 text-sm font-semibold hover:text-teal-300 transition-colors"
              >
                {doctor.phone}
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [riskLevel, setRiskLevel] = useState('low');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('recommended');

  useEffect(() => { fetchDoctors(); }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors/list');
      setDoctors(res.data.doctors);
      setRiskLevel(res.data.risk_level);
    } catch {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors/all');
      setDoctors(res.data.doctors);
      setFilter('all');
    } catch {
      toast.error('Failed to load all doctors');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const riskMessages = {
    high: { msg: 'Your assessment shows HIGH risk. Please contact a psychiatrist or helpline immediately.', color: 'border-red-500/30 from-red-500/10 to-red-600/5', icon: '🆘' },
    moderate: { msg: 'Your assessment shows MODERATE risk. Speaking to a psychologist or counsellor is recommended.', color: 'border-yellow-500/30 from-yellow-500/10 to-yellow-600/5', icon: '⚠️' },
    low: { msg: 'Your mental health looks generally stable. A wellness coach or counsellor can help you maintain it.', color: 'border-teal-500/30 from-teal-500/10 to-teal-600/5', icon: '✅' },
  };
  const rm = riskMessages[riskLevel] || riskMessages.low;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">Doctor Recommendations</h1>
          <p className="section-subtitle">Personalised based on your mental health assessment — all buttons are clickable</p>
        </div>
        <RiskBadge level={riskLevel} />
      </div>

      {/* Risk-based message */}
      <div className={`p-4 rounded-2xl border bg-gradient-to-br ${rm.color}`}>
        <p className="text-gray-200 text-sm font-medium flex items-center gap-2">
          <span>{rm.icon}</span> {rm.msg}
        </p>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={fetchDoctors}
          className={`text-sm px-4 py-2 rounded-xl border transition-all font-medium ${filter === 'recommended' ? 'bg-teal-500/20 border-teal-500/50 text-teal-400' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}`}
        >
          <Filter size={13} className="inline mr-1.5" /> Recommended for Me
        </button>
        <button
          onClick={fetchAll}
          className={`text-sm px-4 py-2 rounded-xl border transition-all font-medium ${filter === 'all' ? 'bg-teal-500/20 border-teal-500/50 text-teal-400' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}`}
        >
          All Doctors ({doctors.length})
        </button>
      </div>

      {/* Emergency Strip */}
      {riskLevel === 'high' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 rounded-2xl border border-red-500/40 bg-red-500/10 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="text-red-400" />
            <div>
              <p className="text-red-300 font-semibold text-sm">Emergency Support Available Now</p>
              <p className="text-red-400/70 text-xs">Free, confidential, trained counsellors ready to help</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href="tel:9152987821"
              className="bg-red-600 hover:bg-red-500 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-lg"
            >
              <Phone size={14} /> iCall: 9152987821
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href="tel:18602662345"
              className="bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-all flex items-center gap-2"
            >
              <Phone size={14} /> Vandrevala: 1860-2662-345
            </motion.a>
          </div>
        </motion.div>
      )}

      {/* Doctor Grid */}
      {doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors found"
          description="Complete an assessment to get personalised doctor recommendations."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {doctors.map((doc, i) => (
            <DoctorCard key={doc.id} doctor={doc} index={i} />
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <div className="p-4 bg-gray-900/50 rounded-xl border border-gray-800">
        <p className="text-gray-500 text-xs leading-relaxed">
          <strong className="text-gray-400">Disclaimer:</strong> Doctor listings are for informational purposes only. Always verify credentials independently.
          In an emergency, call iCall: <strong className="text-teal-400">9152987821</strong> or NIMHANS: <strong className="text-teal-400">080-46110007</strong>.
        </p>
      </div>
    </div>
  );
}
