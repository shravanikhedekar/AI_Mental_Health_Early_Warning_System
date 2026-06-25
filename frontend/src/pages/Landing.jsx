import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Shield, TrendingUp, Heart, ArrowRight, Activity, BookOpen, Bell } from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Risk Prediction', desc: 'Advanced ML model analyzes your mental health patterns and predicts risk levels in real-time.', color: 'teal' },
  { icon: Shield, title: 'Early Warning System', desc: 'Proactive alerts when risk levels are elevated, ensuring timely intervention.', color: 'violet' },
  { icon: Activity, title: 'Mood Analytics', desc: 'Track daily mood patterns with intelligent trend analysis and visual insights.', color: 'green' },
  { icon: BookOpen, title: 'Private Journal', desc: 'Secure journaling space to express thoughts and monitor emotional progress.', color: 'blue' },
  { icon: Heart, title: 'Self-Care Plans', desc: 'Personalized wellness recommendations based on your unique mental health profile.', color: 'red' },
  { icon: Bell, title: 'Crisis Support', desc: 'Emergency contacts and crisis helpline integration for high-risk situations.', color: 'yellow' },
];

const colorMap = {
  teal: 'from-teal-500/20 to-teal-600/5 border-teal-500/20 text-teal-400',
  violet: 'from-violet-500/20 to-violet-600/5 border-violet-500/20 text-violet-400',
  green: 'from-green-500/20 to-green-600/5 border-green-500/20 text-green-400',
  blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400',
  red: 'from-red-500/20 to-red-600/5 border-red-500/20 text-red-400',
  yellow: 'from-yellow-500/20 to-yellow-600/5 border-yellow-500/20 text-yellow-400',
};

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5"
        style={{ background: 'rgba(5,5,26,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(55,65,81,0.2)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/50 flex items-center justify-center">
            <Brain size={18} className="text-teal-400" />
          </div>
          <span className="font-display font-bold text-gray-100">MindGuard AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-gray-400 hover:text-gray-200 text-sm font-medium px-4 py-2 transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-5">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-8 text-center">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-1/4 w-72 h-72 bg-violet-500/5 rounded-full blur-3xl"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 rounded-full px-4 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse"></span>
            <span className="text-teal-400 text-xs font-medium">AI-Powered Mental Health Monitoring</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-gray-100">Early Warning</span>
            <br />
            <span className="bg-gradient-to-r from-teal-400 to-violet-400 bg-clip-text text-transparent">
              Mental Health AI
            </span>
          </h1>

          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Detect mental health risks early with AI. Track mood, complete assessments,
            and receive personalized care recommendations before a crisis develops.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Start Free Assessment <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-4">
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="relative max-w-3xl mx-auto mt-16 grid grid-cols-3 gap-4"
        >
          {[
            { value: '94%', label: 'AI Accuracy' },
            { value: '3 min', label: 'Assessment Time' },
            { value: '24/7', label: 'Monitoring' },
          ].map(({ value, label }) => (
            <div key={label} className="card text-center py-5">
              <p className="font-display text-3xl font-bold text-teal-400">{value}</p>
              <p className="text-gray-500 text-sm mt-1">{label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-100 mb-3">
              Comprehensive Mental Health Platform
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Everything you need to monitor, understand, and improve your mental well-being
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`card-glow bg-gradient-to-br ${colorMap[color]} border cursor-default`}
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center mb-4`}>
                  <Icon size={20} className={colorMap[color].split(' ').pop()} />
                </div>
                <h3 className="font-display font-semibold text-gray-100 mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-8">
        <div className="max-w-2xl mx-auto text-center card-glow border border-teal-500/20"
          style={{ background: 'linear-gradient(135deg, rgba(38,198,198,0.08) 0%, rgba(147,51,234,0.08) 100%)' }}>
          <h2 className="font-display text-3xl font-bold text-gray-100 mb-4">
            Your mental health matters
          </h2>
          <p className="text-gray-400 mb-8">
            Start your free assessment today. No credit card required.
          </p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            Begin Assessment <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-8 border-t border-gray-800 text-center">
        <p className="text-gray-600 text-sm">
          © 2024 MindGuard AI — MCA Major Project. For educational purposes.
          <span className="mx-2">·</span>
          Always consult a professional for medical advice.
        </p>
      </footer>
    </div>
  );
}
