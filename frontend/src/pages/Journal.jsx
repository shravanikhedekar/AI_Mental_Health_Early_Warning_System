import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Trash2, Edit3, X, Save, Tag, Lock } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, EmptyState } from '../components/SharedComponents';
import toast from 'react-hot-toast';

const MOOD_TAGS = ['Happy', 'Sad', 'Anxious', 'Grateful', 'Angry', 'Hopeful', 'Tired', 'Calm', 'Stressed', 'Excited'];

export default function Journal() {
  const [entries, setEntries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', mood_tag: '', is_private: true });
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchEntries(); }, [page]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/journal/list?page=${page}&per_page=8`);
      setEntries(res.data.entries);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to load journals');
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditEntry(null);
    setForm({ title: '', content: '', mood_tag: '', is_private: true });
    setShowForm(true);
  };

  const openEdit = (entry) => {
    setEditEntry(entry);
    setForm({ title: entry.title, content: entry.content, mood_tag: entry.mood_tag || '', is_private: entry.is_private });
    setShowForm(true);
    setSelected(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setSubmitting(true);
    try {
      if (editEntry) {
        await api.put(`/journal/${editEntry.id}`, form);
        toast.success('Journal updated!');
      } else {
        await api.post('/journal/add', form);
        toast.success('Journal entry saved!');
      }
      setShowForm(false);
      setPage(1);
      fetchEntries();
    } catch {
      toast.error('Failed to save entry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this journal entry?')) return;
    try {
      await api.delete(`/journal/${id}`);
      toast.success('Entry deleted');
      setSelected(null);
      fetchEntries();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">My Journal</h1>
          <p className="section-subtitle">{total} entries — your private space to reflect</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Entry
        </button>
      </div>

      {/* Write Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl card border border-gray-700 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-gray-100">
                  {editEntry ? 'Edit Entry' : 'New Journal Entry'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Title..."
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="input-field font-display font-semibold text-lg"
                    required
                  />
                </div>
                <div>
                  <textarea
                    placeholder="Write freely... this is your safe space."
                    value={form.content}
                    onChange={e => setForm({ ...form, content: e.target.value })}
                    rows={8}
                    className="input-field resize-none leading-relaxed"
                    required
                  />
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-48">
                    <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                      <Tag size={11} /> Mood Tag
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {MOOD_TAGS.map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setForm({ ...form, mood_tag: form.mood_tag === tag ? '' : tag })}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                            form.mood_tag === tag
                              ? 'bg-teal-500/20 border-teal-500/50 text-teal-400'
                              : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_private}
                      onChange={e => setForm({ ...form, is_private: e.target.checked })}
                      className="accent-teal-500"
                    />
                    <Lock size={13} /> Private
                  </label>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 text-sm py-2.5">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="btn-primary flex-1 text-sm py-2.5 flex items-center justify-center gap-2">
                    {submitting
                      ? <div className="w-4 h-4 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                      : <><Save size={14} /> {editEntry ? 'Update' : 'Save Entry'}</>
                    }
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entry Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl card border border-gray-700 shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-gray-100">{selected.title}</h2>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(selected.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    {selected.mood_tag && <span className="ml-2 text-teal-400">#{selected.mood_tag}</span>}
                  </p>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-300">
                  <X size={20} />
                </button>
              </div>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">{selected.content}</p>
              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-800">
                <button onClick={() => openEdit(selected)} className="btn-secondary flex items-center gap-2 text-sm py-2">
                  <Edit3 size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(selected.id)} className="btn-danger flex items-center gap-2 text-sm py-2">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No journal entries yet"
          description="Start writing to track your thoughts and emotional patterns."
          action={
            <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Write First Entry
            </button>
          }
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {entries.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelected(entry)}
                className="card-glow border border-gray-800 cursor-pointer hover:border-teal-500/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center">
                    <BookOpen size={14} className="text-teal-400" />
                  </div>
                  {entry.mood_tag && (
                    <span className="text-xs bg-gray-800 text-teal-400 px-2 py-0.5 rounded-full border border-gray-700">
                      {entry.mood_tag}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-semibold text-gray-200 text-sm mb-2 line-clamp-2 group-hover:text-teal-400 transition-colors">
                  {entry.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed line-clamp-3 mb-3">{entry.content}</p>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 text-xs">
                    {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); openEdit(entry); }}
                      className="text-gray-500 hover:text-teal-400 transition-colors"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-gray-400 text-sm">{page} / {pages}</span>
              <button
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
