'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import ImageUpload from '../components/ImageUpload.jsx';
import { sanitizeInt } from '../../../lib/sanitize.js';

export default function BeforeAfterAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase.from('before_after').select('*').order('sort_order', { ascending: true });
    if (error) setMessage({ type: 'error', text: error.message });
    else setItems(data || []);
    setLoading(false);
  };

  const handleAddNew = () => {
    setMessage({ type: '', text: '' });
    setCurrentItem({
      title: '',
      location: '',
      service: '',
      before_image_url: '',
      after_image_url: '',
      before_label: 'Before',
      after_label: 'After',
      sort_order: items.length,
    });
    setIsEditing(true);
  };

  const handleEdit = (item) => {
    setMessage({ type: '', text: '' });
    setCurrentItem({
      id: item.id,
      title: item.title || '',
      location: item.location || '',
      service: item.service || '',
      before_image_url: item.before_image_url || '',
      after_image_url: item.after_image_url || '',
      before_label: item.before_label || 'Before',
      after_label: item.after_label || 'After',
      sort_order: item.sort_order ?? 0,
    });
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    const { error } = await supabase.from('before_after').delete().eq('id', id);
    if (error) setMessage({ type: 'error', text: `Delete failed: ${error.message}` });
    else fetchItems();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (!currentItem.before_image_url || !currentItem.after_image_url) {
      setMessage({ type: 'error', text: 'Please upload both a Before image and an After image.' });
      return;
    }

    // Explicitly omit id & created_at on update
    const payload = {
      title: currentItem.title.trim(),
      location: (currentItem.location || '').trim(),
      service: (currentItem.service || '').trim(),
      before_image_url: currentItem.before_image_url.trim(),
      after_image_url: currentItem.after_image_url.trim(),
      before_label: (currentItem.before_label || 'Before').trim(),
      after_label: (currentItem.after_label || 'After').trim(),
      sort_order: sanitizeInt(currentItem.sort_order, 0),
    };

    const res = currentItem.id
      ? await supabase.from('before_after').update(payload).eq('id', currentItem.id)
      : await supabase.from('before_after').insert([payload]);

    if (res.error) {
      setMessage({ type: 'error', text: `Save failed: ${res.error.message}` });
      return;
    }
    setMessage({ type: 'success', text: currentItem.id ? 'Item updated!' : 'Item added!' });
    setIsEditing(false);
    fetchItems();
  };

  if (loading) return <div className="adm-page-loading">Loading…</div>;

  return (
    <div style={{ maxWidth: '940px' }}>
      <div className="adm-header">
        <h1>Before / After Management</h1>
        {!isEditing && (
          <button type="button" onClick={handleAddNew} className="adm-btn adm-btn--copper">
            <Plus size={16} aria-hidden="true" /> Add New
          </button>
        )}
      </div>

      {message.text && (
        <div className={`adm-alert ${message.type === 'success' ? 'adm-alert--success' : 'adm-alert--error'}`} role="alert">
          {message.text}
        </div>
      )}

      {isEditing ? (
        <div className="adm-card">
          <div className="adm-header" style={{ marginBottom: '1.25rem' }}>
            <h2 className="adm-subhead" style={{ margin: 0, border: 'none', padding: 0 }}>
              {currentItem.id ? 'Edit Item' : 'Add New Item'}
            </h2>
            <button type="button" onClick={() => setIsEditing(false)} className="adm-icon-btn" aria-label="Close form">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="adm-form-stack">
            <div className="adm-grid-2">
              <div className="adm-field">
                <label htmlFor="ba-title">Title *</label>
                <input id="ba-title" type="text" value={currentItem.title} onChange={(e) => setCurrentItem({ ...currentItem, title: e.target.value })} placeholder="e.g. Garage Floor Transformation" required />
              </div>
              <div className="adm-field">
                <label htmlFor="ba-loc">Location</label>
                <input id="ba-loc" type="text" value={currentItem.location} onChange={(e) => setCurrentItem({ ...currentItem, location: e.target.value })} placeholder="e.g. Dubai Hills Estate" />
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <span className="adm-label">Before Image *</span>
                <ImageUpload idPrefix="ba-before-img" url={currentItem.before_image_url} onUpload={(url) => setCurrentItem({ ...currentItem, before_image_url: url })} />
              </div>
              <div className="adm-field">
                <span className="adm-label">After Image *</span>
                <ImageUpload idPrefix="ba-after-img" url={currentItem.after_image_url} onUpload={(url) => setCurrentItem({ ...currentItem, after_image_url: url })} />
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label htmlFor="ba-service">Service Label</label>
                <input id="ba-service" type="text" value={currentItem.service} onChange={(e) => setCurrentItem({ ...currentItem, service: e.target.value })} placeholder="e.g. Metallic Epoxy" />
              </div>
              <div className="adm-field">
                <label htmlFor="ba-order">Sort Order</label>
                <input id="ba-order" type="number" value={currentItem.sort_order} onChange={(e) => setCurrentItem({ ...currentItem, sort_order: e.target.value })} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" onClick={() => setIsEditing(false)} className="adm-btn adm-btn--ghost">Cancel</button>
              <button type="submit" className="adm-btn adm-btn--teal"><Save size={16} aria-hidden="true" /> Save</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="adm-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Before</th>
                  <th>After</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td><img src={item.before_image_url} alt={`${item.title} before`} style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                    <td><img src={item.after_image_url} alt={`${item.title} after`} style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                    <td>{item.sort_order}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="button" onClick={() => handleEdit(item)} className="adm-icon-btn adm-icon-btn--view" aria-label={`Edit ${item.title}`}>
                          <Pencil size={18} aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => handleDelete(item.id)} className="adm-icon-btn adm-icon-btn--delete" aria-label={`Delete ${item.title}`}>
                          <Trash2 size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: '#5e5952' }}>No before/after items yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
