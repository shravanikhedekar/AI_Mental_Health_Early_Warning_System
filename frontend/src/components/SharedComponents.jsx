import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const RiskBadge = ({ level }) => {
  const configs = {
    low: { cls: 'badge-low', label: 'Low Risk', dot: 'bg-green-400' },
    moderate: { cls: 'badge-moderate', label: 'Moderate Risk', dot: 'bg-yellow-400' },
    high: { cls: 'badge-high', label: 'High Risk', dot: 'bg-red-400' },
    none: { cls: 'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-400 border border-gray-700', label: 'No Data', dot: 'bg-gray-400' },
  };
  const config = configs[level] || configs.none;
  return (
    <span className={config.cls}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${config.dot}`}></span>
      {config.label}
    </span>
  );
};

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'teal', trend }) => {
  const colors = {
    teal: { bg: 'bg-teal-500/10', border: 'border-teal-500/20', icon: 'text-teal-400' },
    violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', icon: 'text-violet-400' },
    green: { bg: 'bg-green-500/10', border: 'border-green-500/20', icon: 'text-green-400' },
    red: { bg: 'bg-red-500/10', border: 'border-red-500/20', icon: 'text-red-400' },
    yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: 'text-yellow-400' },
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: 'text-blue-400' },
  };
  const c = colors[color] || colors.teal;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-gray-500';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`card-glow border ${c.border}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-display font-bold text-gray-100">{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon size={20} className={c.icon} />
        </div>
      </div>
      {trend && (
        <div className={`flex items-center gap-1 mt-3 text-xs ${trendColor}`}>
          <TrendIcon size={13} />
          <span>{trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}</span>
        </div>
      )}
    </motion.div>
  );
};

export const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex items-center justify-center p-8">
      <div className={`${sizes[size]} border-2 border-teal-500 border-t-transparent rounded-full animate-spin`}></div>
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mb-4">
      <Icon size={28} className="text-gray-600" />
    </div>
    <h3 className="text-lg font-semibold text-gray-300 mb-2">{title}</h3>
    <p className="text-gray-500 text-sm max-w-xs mb-6">{description}</p>
    {action}
  </div>
);
