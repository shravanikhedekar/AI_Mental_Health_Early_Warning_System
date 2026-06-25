import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronRight, ChevronLeft, Check, Moon, Zap } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const SCALE_LABELS = ['Not at all', 'Several days', 'More than half', 'Nearly every day'];
const CATEGORY_COLORS = {
  anxiety: { bg: 'bg-teal-500/10', border: 'border-teal-500/20', text: 'text-teal-400', label: 'Anxiety' },
  depression: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400', label: 'Depression' },
  stress: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400', label: 'Stress' },
};

export default function Assessment() {
  const [questions, setQuestions] = useState(null);
  const [responses, setResponses] = useState({});
  const [step, setStep] = useState('intro');  // intro | anxiety | depression | stress | lifestyle | submitting
  const [sleepHours, setSleepHours] = useState(7);
  const [energyLevel, setEnergyLevel] = useState(5);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/assessment/questions').then(res => {
      setQuestions(res.data.questions);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load questions');
      setLoading(false);
    });
  }, []);

  const steps = ['intro', 'anxiety', 'depression', 'stress', 'lifestyle'];
  const stepIndex = steps.indexOf(step);
  const progress = step === 'intro' ? 0 : (stepIndex / (steps.length - 1)) * 100;

  const handleResponse = (qId, value) => {
    setResponses(prev => ({ ...prev, [qId]: value }));
  };

  const currentQuestions = questions?.[step] || [];

  const canProceed = () => {
    if (step === 'intro' || step === 'lifestyle') return true;
    return currentQuestions.every(q => responses[q.id] !== undefined);
  };

  const handleNext = () => {
    if (step === 'intro') setStep('anxiety');
    else if (step === 'anxiety') setStep('depression');
    else if (step === 'depression') setStep('stress');
    else if (step === 'stress') setStep('lifestyle');
    else if (step === 'lifestyle') handleSubmit();
  };

  const handleBack = () => {
    if (step === 'anxiety') setStep('intro');
    else if (step === 'depression') setStep('anxiety');
    else if (step === 'stress') setStep('depression');
    else if (step === 'lifestyle') setStep('stress');
  };

  const handleSubmit = async () => {
    setStep('submitting');
    try {
      const res = await api.post('/assessment/submit', { responses, sleep_hours: sleepHours, energy_level: energyLevel });
      toast.success('Assessment submitted!');
      navigate(`/assessment/result/${res.data.assessment.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
      setStep('lifestyle');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      {step !== 'intro' && step !== 'submitting' && (
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span className="capitalize">{step} Questions</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-teal-500 to-violet-500 rounded-full"
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Intro */}
        {step === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="card-glow text-center py-10">
              <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-500/50 flex items-center justify-center mx-auto mb-6">
                <Brain size={28} className="text-teal-400" />
              </div>
              <h1 className="font-display text-3xl font-bold text-gray-100 mb-3">Mental Health Assessment</h1>
              <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                This assessment evaluates anxiety, depression, and stress levels using validated questionnaires.
                It takes approximately 5 minutes.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: '7 Questions', sub: 'Anxiety (GAD-7)' },
                  { label: '9 Questions', sub: 'Depression (PHQ-9)' },
                  { label: '10 Questions', sub: 'Stress (PSS-10)' },
                ].map(({ label, sub }) => (
                  <div key={label} className="bg-gray-800/50 rounded-xl p-4 text-center">
                    <p className="text-teal-400 font-semibold text-sm">{label}</p>
                    <p className="text-gray-500 text-xs mt-1">{sub}</p>
                  </div>
                ))}
              </div>
              <div className="bg-yellow-900/20 border border-yellow-800/30 rounded-xl p-4 mb-8 text-left">
                <p className="text-yellow-400 text-xs font-medium mb-1">⚠️ Disclaimer</p>
                <p className="text-gray-400 text-xs leading-relaxed">
                  This tool is for educational purposes only. It does NOT replace professional medical advice.
                  If you're in crisis, please call iCall: 9152987821 or NIMHANS: 080-46110007.
                </p>
              </div>
              <button onClick={handleNext} className="btn-primary flex items-center gap-2 mx-auto">
                Start Assessment <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Question Steps */}
        {['anxiety', 'depression', 'stress'].includes(step) && (
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className={`card-glow border ${CATEGORY_COLORS[step].border} mb-4`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-10 h-10 rounded-xl ${CATEGORY_COLORS[step].bg} flex items-center justify-center`}>
                  <Brain size={18} className={CATEGORY_COLORS[step].text} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-gray-100">{CATEGORY_COLORS[step].label} Assessment</h2>
                  <p className="text-gray-500 text-xs">Rate each over the past 2 weeks</p>
                </div>
              </div>
              <div className="space-y-6">
                {currentQuestions.map((q, i) => (
                  <div key={q.id} className="border-b border-gray-800 pb-6 last:border-0 last:pb-0">
                    <p className="text-gray-200 text-sm font-medium mb-3">
                      <span className="text-gray-500 mr-2">{i + 1}.</span>{q.text}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SCALE_LABELS.map((label, val) => (
                        <button
                          key={val}
                          onClick={() => handleResponse(q.id, val)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 border ${
                            responses[q.id] === val
                              ? `${CATEGORY_COLORS[step].bg} ${CATEGORY_COLORS[step].border} ${CATEGORY_COLORS[step].text}`
                              : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Lifestyle */}
        {step === 'lifestyle' && (
          <motion.div key="lifestyle" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="card-glow border border-blue-500/20 mb-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Moon size={18} className="text-blue-400" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-gray-100">Lifestyle Factors</h2>
                  <p className="text-gray-500 text-xs">Helps improve AI prediction accuracy</p>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-gray-200 text-sm font-medium flex items-center gap-2">
                      <Moon size={14} className="text-blue-400" /> Sleep Last Night
                    </label>
                    <span className="text-teal-400 font-bold">{sleepHours}h</span>
                  </div>
                  <input type="range" min="3" max="12" step="0.5" value={sleepHours}
                    onChange={e => setSleepHours(parseFloat(e.target.value))}
                    className="w-full accent-teal-500 cursor-pointer" />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>3h</span><span>12h</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-gray-200 text-sm font-medium flex items-center gap-2">
                      <Zap size={14} className="text-yellow-400" /> Energy Level Today
                    </label>
                    <span className="text-teal-400 font-bold">{energyLevel}/10</span>
                  </div>
                  <input type="range" min="1" max="10" step="1" value={energyLevel}
                    onChange={e => setEnergyLevel(parseInt(e.target.value))}
                    className="w-full accent-teal-500 cursor-pointer" />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>Low</span><span>High</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Submitting */}
        {step === 'submitting' && (
          <motion.div key="submitting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="w-16 h-16 rounded-full border-2 border-teal-500 border-t-transparent animate-spin mx-auto mb-6"></div>
            <h2 className="font-display text-xl font-bold text-gray-100 mb-2">Analyzing Your Responses</h2>
            <p className="text-gray-400 text-sm">Our AI is processing your assessment...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      {step !== 'intro' && step !== 'submitting' && (
        <div className="flex items-center justify-between mt-4">
          <button onClick={handleBack} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <ChevronLeft size={16} /> Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className={`flex items-center gap-2 text-sm py-2.5 px-6 rounded-xl font-semibold transition-all ${
              canProceed() ? 'btn-primary' : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
          >
            {step === 'lifestyle' ? <><Check size={16} /> Submit</> : <>Next <ChevronRight size={16} /></>}
          </button>
        </div>
      )}
    </div>
  );
}
