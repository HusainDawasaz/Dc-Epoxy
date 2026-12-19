'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import { sanitizeInt } from '../../../lib/sanitize.js';

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({ quote: '', author_name: '', author_location: '', sort_order: 0 });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('testimonials').select('*').order('sort_order', { ascending: true });
    if (error) setMessage({ type: 'error', text: error.message });
    else setTestimonials(data || []);
    setLoading(false);
  };

  const handleEdit = (t) => {
    setMessage({ type: '', text: '' });
    setFormData({
      quote: t.quote || '',
      author_name: t.author_name || '',
      author_location: t.author_location || '',
      sort_order: t.sort_order ?? 0,
    });
    setEditingId(t.id);
    setIsAdding(false);
  };

  const handleAdd = () => {
    setMessage({ type: '', text: '' });
    setFormData({ quote: '', author_name: '', author_location: '', sort_order: testimonials.length * 10 });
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
      quote: formData.quote.trim(),
      author_name: formData.author_name.trim(),
      author_location: formData.author_location.trim(),
      sort_order: sanitizeInt(formData.sort_order, 0),
    };
    const res = isAdding
      ? await supabase.from('testimonials').insert([payload])
      : await supabase.from('testimonials').update(payload).eq('id', editingId);

    if (res.error) {
      setMessage({ type: 'error', text: `Save failed: ${res.error.message}` });
      return;
    }
    setMessage({ type: 'success', text: isAdding ? 'Testimonial added!' : 'Testimonial updated!' });
    handleCancel();
    fetchTestimonials();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) return;
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) setMessage({ type: 'error', text: `Delete failed: ${error.message}` });
    else fetchTestimonials();
  };

  if (loading) return <div className="adm-page-loading">Loading testimonials…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Testimonials</h1>
        {!isAdding && !editingId && (
          <button type="button" onClick={handleAdd} className="adm-btn adm-btn--copper">
            <Plus size={16} aria-hidden="true" /> Add Testimonial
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
          <h2 className="adm-subhead">{isAdding ? 'Add New Testimonial' : 'Edit Testimonial'}</h2>
          <div className="adm-field">
            <label htmlFor="test-quote">Quote *</label>
            <textarea id="test-quote" name="quote" value={formData.quote} onChange={handleChange} rows={4} required />
          </div>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="test-author">Author Name *</label>
              <input id="test-author" type="text" name="author_name" value={formData.author_name} onChange={handleChange} required />
            </div>
            <div className="adm-field">
              <label htmlFor="test-loc">Location / Role</label>
              <input id="test-loc" type="text" name="author_location" value={formData.author_location} onChange={handleChange} />
            </div>
          </div>
          <div className="adm-field" style={{ maxWidth: '140px' }}>
            <label htmlFor="test-order">Sort Order</label>
            <input id="test-order" type="number" name="sort_order" value={formData.sort_order} onChange={handleChange} />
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
                <th>Author</th>
                <th>Location</th>
                <th>Quote</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t) => (
                <tr key={t.id}>
                  <td>{t.sort_order}</td>
                  <td>{t.author_name}</td>
                  <td>{t.author_location}</td>
                  <td><div style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.quote}</div></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleEdit(t)} className="adm-icon-btn adm-icon-btn--view" aria-label={`Edit testimonial from ${t.author_name}`}>
                        <Edit size={18} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => handleDelete(t.id)} className="adm-icon-btn adm-icon-btn--delete" aria-label={`Delete testimonial from ${t.author_name}`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {testimonials.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: '#5e5952' }}>No testimonials found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
