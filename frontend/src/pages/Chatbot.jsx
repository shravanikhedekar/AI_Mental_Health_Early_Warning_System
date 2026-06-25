import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, RefreshCw, Phone } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const WELCOME_MSG = {
  id: 'welcome',
  role: 'bot',
  text: "Hello! I'm MindBot 💙 Your mental wellness companion.\n\nI'm here to listen, motivate, and support you. You can tell me how you're feeling, ask for breathing exercises, affirmations, or just chat.\n\nHow are you feeling today?",
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

function MessageBubble({ msg }) {
  const isBot = msg.role === 'bot';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-3 ${isBot ? '' : 'flex-row-reverse'}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
        isBot ? 'bg-teal-500/20 border border-teal-500/40' : 'bg-violet-500/20 border border-violet-500/40'
      }`}>
        {isBot ? <Bot size={14} className="text-teal-400" /> : <User size={14} className="text-violet-400" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg rounded-2xl px-4 py-3 ${
        isBot
          ? 'bg-gray-800 border border-gray-700 rounded-bl-none text-gray-200'
          : 'bg-teal-500/20 border border-teal-500/30 rounded-br-none text-gray-100'
      }`}>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
        <p className={`text-xs mt-1.5 ${isBot ? 'text-gray-600' : 'text-teal-600'}`}>{msg.time}</p>
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-end gap-3"
    >
      <div className="w-8 h-8 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center flex-shrink-0">
        <Bot size={14} className="text-teal-400" />
      </div>
      <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-none px-4 py-3">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-teal-500 rounded-full"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Chatbot() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [prompts, setPrompts] = useState([]);
  const [promptsLoading, setPromptsLoading] = useState(true);
  const [riskLevel, setRiskLevel] = useState('low');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchPrompts();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const fetchPrompts = async () => {
    try {
      const res = await api.get('/chatbot/quick-prompts');
      setPrompts(res.data.prompts);
      setRiskLevel(res.data.risk_level);
    } catch {
      setPrompts([
        "I need some motivation 💪",
        "Give me a breathing exercise 🌬️",
        "Share an affirmation ✨",
        "I'm feeling a little down",
        "Sleep tips please 💤",
      ]);
    } finally {
      setPromptsLoading(false);
    }
  };

  const sendMessage = async (text) => {
    const msgText = (text || input).trim();
    if (!msgText) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: msgText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot/message', { message: msgText });
      const botMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: res.data.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      const errMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: "I'm having a little trouble responding right now 💙 But I'm here. If you need immediate support, please call iCall: 9152987821",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([WELCOME_MSG]);
    inputRef.current?.focus();
  };

  const riskColors = {
    low: 'text-green-400 bg-green-500/10 border-green-500/20',
    moderate: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    high: 'text-red-400 bg-red-500/10 border-red-500/20',
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-140px)] min-h-[600px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center">
            <Bot size={20} className="text-teal-400" />
          </div>
          <div>
            <h1 className="font-display font-bold text-gray-100 text-lg">MindBot</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-gray-400 text-xs">Online · Always here for you</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${riskColors[riskLevel]}`}>
            {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk Mode
          </span>
          <button
            onClick={clearChat}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <RefreshCw size={12} /> Clear
          </button>
        </div>
      </div>

      {/* High Risk Banner */}
      {riskLevel === 'high' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center justify-between flex-wrap gap-2"
        >
          <p className="text-red-300 text-xs font-medium">
            🆘 Your assessment shows high risk. Professional help is available right now.
          </p>
          <a
            href="tel:9152987821"
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
          >
            <Phone size={11} /> iCall: 9152987821
          </a>
        </motion.div>
      )}

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4"
        style={{
          background: 'linear-gradient(180deg, rgba(5,5,26,0.5) 0%, rgba(10,10,37,0.3) 100%)',
          borderRadius: '1rem',
          border: '1px solid rgba(55,65,81,0.4)',
          padding: '1.25rem',
        }}
      >
        {messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        <AnimatePresence>
          {loading && <TypingIndicator />}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      {!promptsLoading && prompts.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {prompts.map((prompt, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => sendMessage(prompt)}
              disabled={loading}
              className="text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-teal-500/40 text-gray-300 hover:text-teal-400 px-3 py-1.5 rounded-xl transition-all disabled:opacity-50"
            >
              {prompt}
            </motion.button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell me how you're feeling... (Enter to send)"
            rows={1}
            disabled={loading}
            className="input-field resize-none pr-4 py-3.5 min-h-[52px] max-h-32 leading-relaxed"
            style={{ scrollbarWidth: 'thin' }}
            onInput={e => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
            }}
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="btn-primary px-4 py-3.5 flex items-center gap-2 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading
            ? <div className="w-4 h-4 border-2 border-gray-950 border-t-transparent rounded-full animate-spin" />
            : <Send size={16} />
          }
        </motion.button>
      </div>

      {/* Footer note */}
      <p className="text-center text-gray-700 text-xs mt-3">
        MindBot is an AI wellness assistant, not a replacement for professional help.
        {riskLevel === 'high' && (
          <span className="text-red-500"> In crisis? Call iCall: 9152987821</span>
        )}
      </p>
    </div>
  );
}
