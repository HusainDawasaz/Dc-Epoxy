'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import ImageUpload from '../components/ImageUpload.jsx';
import { sanitizeInt } from '../../../lib/sanitize.js';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({ title: '', description: '', image_url: '', sort_order: 0 });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('services').select('*').order('sort_order', { ascending: true });
    if (error) setMessage({ type: 'error', text: error.message });
    else setServices(data || []);
    setLoading(false);
  };

  const handleEdit = (service) => {
    setMessage({ type: '', text: '' });
    setFormData({
      title: service.title || '',
      description: service.description || '',
      image_url: service.image_url || '',
      sort_order: service.sort_order ?? 0,
    });
    setEditingId(service.id);
    setIsAdding(false);
  };

  const handleAdd = () => {
    setMessage({ type: '', text: '' });
    setFormData({ title: '', description: '', image_url: '', sort_order: services.length * 10 });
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
      title: formData.title.trim(),
      description: formData.description.trim(),
      image_url: formData.image_url.trim(),
      sort_order: sanitizeInt(formData.sort_order, 0),
    };
    const res = isAdding
      ? await supabase.from('services').insert([payload])
      : await supabase.from('services').update(payload).eq('id', editingId);

    if (res.error) {
      setMessage({ type: 'error', text: `Save failed: ${res.error.message}` });
      return;
    }
    setMessage({ type: 'success', text: isAdding ? 'Service added!' : 'Service updated!' });
    handleCancel();
    fetchServices();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) setMessage({ type: 'error', text: `Delete failed: ${error.message}` });
    else fetchServices();
  };

  if (loading) return <div className="adm-page-loading">Loading services…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Services</h1>
        {!isAdding && !editingId && (
          <button type="button" onClick={handleAdd} className="adm-btn adm-btn--copper">
            <Plus size={16} aria-hidden="true" /> Add Service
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
          <h2 className="adm-subhead">{isAdding ? 'Add New Service' : 'Edit Service'}</h2>
          <div className="adm-field">
            <label htmlFor="svc-title">Service Title *</label>
            <input id="svc-title" type="text" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div className="adm-field">
            <label htmlFor="svc-desc">Description *</label>
            <textarea id="svc-desc" name="description" value={formData.description} onChange={handleChange} rows={3} required />
          </div>
          <div className="adm-field">
            <span className="adm-label">Service Image</span>
            <ImageUpload idPrefix="svc-img-upload" url={formData.image_url} onUpload={(url) => setFormData((p) => ({ ...p, image_url: url }))} />
          </div>
          <div className="adm-field" style={{ maxWidth: '140px' }}>
            <label htmlFor="svc-order">Sort Order</label>
            <input id="svc-order" type="number" name="sort_order" value={formData.sort_order} onChange={handleChange} />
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
                <th>Image</th>
                <th>Title</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td>{service.sort_order}</td>
                  <td>
                    {service.image_url ? (
                      <img src={service.image_url} alt={service.title} style={{ width: '48px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} />
                    ) : (
                      <div style={{ width: '48px', height: '36px', backgroundColor: '#e5e7eb', borderRadius: '4px' }} />
                    )}
                  </td>
                  <td>{service.title}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleEdit(service)} className="adm-icon-btn adm-icon-btn--view" aria-label={`Edit ${service.title}`}>
                        <Edit size={18} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => handleDelete(service.id)} className="adm-icon-btn adm-icon-btn--delete" aria-label={`Delete ${service.title}`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#5e5952' }}>No services found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
