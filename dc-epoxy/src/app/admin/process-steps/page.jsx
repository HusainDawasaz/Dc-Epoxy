'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import { sanitizeInt } from '../../../lib/sanitize.js';

export default function AdminProcessSteps() {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({ step_number: 1, title: '', description: '', sort_order: 0 });

  useEffect(() => {
    fetchSteps();
  }, []);

  const fetchSteps = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('process_steps').select('*').order('sort_order', { ascending: true });
    if (error) setMessage({ type: 'error', text: error.message });
    else setSteps(data || []);
    setLoading(false);
  };

  const handleEdit = (step) => {
    setMessage({ type: '', text: '' });
    setFormData({
      step_number: step.step_number ?? 1,
      title: step.title || '',
      description: step.description || '',
      sort_order: step.sort_order ?? 0,
    });
    setEditingId(step.id);
    setIsAdding(false);
  };

  const handleAdd = () => {
    setMessage({ type: '', text: '' });
    setFormData({ step_number: steps.length + 1, title: '', description: '', sort_order: steps.length * 10 });
    setIsAdding(true);
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    const payload = {
      step_number: sanitizeInt(formData.step_number, 1, 1, 99),
      title: formData.title.trim(),
      description: formData.description.trim(),
      sort_order: sanitizeInt(formData.sort_order, 0),
    };
    const res = isAdding
      ? await supabase.from('process_steps').insert([payload])
      : await supabase.from('process_steps').update(payload).eq('id', editingId);

    if (res.error) {
      setMessage({ type: 'error', text: `Save failed: ${res.error.message}` });
      return;
    }
    setMessage({ type: 'success', text: isAdding ? 'Step added!' : 'Step updated!' });
    handleCancel();
    fetchSteps();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this process step?')) return;
    const { error } = await supabase.from('process_steps').delete().eq('id', id);
    if (error) setMessage({ type: 'error', text: `Delete failed: ${error.message}` });
    else fetchSteps();
  };

  if (loading) return <div className="adm-page-loading">Loading process steps…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Process Steps</h1>
        {!isAdding && !editingId && (
          <button type="button" onClick={handleAdd} className="adm-btn adm-btn--copper">
            <Plus size={16} aria-hidden="true" /> Add Step
          </button>
        )}
      </div>

      {message.text && (
        <div className={`adm-alert ${message.type === 'success' ? 'adm-alert--success' : 'adm-alert--error'}`} role="alert">
          {message.text}
        </div>
      )}

      {(isAdding || editingId) && (
        <form onSubmit={handleSave} className="adm-card adm-form-stack" style={{ marginBottom: '2rem' }}>
          <h2 className="adm-subhead">{isAdding ? 'Add New Step' : 'Edit Step'}</h2>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="proc-num">Step Number *</label>
              <input id="proc-num" type="number" name="step_number" value={formData.step_number} onChange={handleChange} required />
            </div>
            <div className="adm-field">
              <label htmlFor="proc-order">Sort Order</label>
              <input id="proc-order" type="number" name="sort_order" value={formData.sort_order} onChange={handleChange} />
            </div>
          </div>
          <div className="adm-field">
            <label htmlFor="proc-title">Title *</label>
            <input id="proc-title" type="text" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div className="adm-field">
            <label htmlFor="proc-desc">Description *</label>
            <textarea id="proc-desc" name="description" value={formData.description} onChange={handleChange} rows={3} required />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="adm-btn adm-btn--teal"><Save size={16} aria-hidden="true" /> Save</button>
            <button type="button" onClick={handleCancel} className="adm-btn adm-btn--ghost"><X size={16} aria-hidden="true" /> Cancel</button>
          </div>
        </form>
      )}

      <div className="adm-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Step #</th>
                <th>Title</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((step) => (
                <tr key={step.id}>
                  <td>{step.sort_order}</td>
                  <td>{step.step_number}</td>
                  <td>{step.title}</td>
                  <td><div style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{step.description}</div></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleEdit(step)} className="adm-icon-btn adm-icon-btn--view" aria-label={`Edit ${step.title}`}>
                        <Edit size={18} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => handleDelete(step.id)} className="adm-icon-btn adm-icon-btn--delete" aria-label={`Delete ${step.title}`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {steps.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: '#5e5952' }}>No process steps found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
