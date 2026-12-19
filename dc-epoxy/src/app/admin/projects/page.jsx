'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import ImageUpload from '../components/ImageUpload.jsx';
import { sanitizeInt } from '../../../lib/sanitize.js';

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    service_type: '',
    description: '',
    image_url: '',
    featured: false,
    sort_order: 0,
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('projects').select('*').order('sort_order', { ascending: true });
    if (error) setMessage({ type: 'error', text: error.message });
    else setProjects(data || []);
    setLoading(false);
  };

  const handleEdit = (project) => {
    setMessage({ type: '', text: '' });
    setFormData({
      title: project.title || '',
      location: project.location || '',
      service_type: project.service_type || '',
      description: project.description || '',
      image_url: project.image_url || '',
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? 0,
    });
    setEditingId(project.id);
    setIsAdding(false);
  };

  const handleAdd = () => {
    setMessage({ type: '', text: '' });
    setFormData({
      title: '',
      location: '',
      service_type: '',
      description: '',
      image_url: '',
      featured: false,
      sort_order: projects.length * 10,
    });
    setIsAdding(true);
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    const payload = {
      title: formData.title.trim(),
      location: formData.location.trim(),
      service_type: formData.service_type.trim(),
      description: formData.description.trim(),
      image_url: formData.image_url.trim(),
      featured: Boolean(formData.featured),
      sort_order: sanitizeInt(formData.sort_order, 0),
    };
    const res = isAdding
      ? await supabase.from('projects').insert([payload])
      : await supabase.from('projects').update(payload).eq('id', editingId);

    if (res.error) {
      setMessage({ type: 'error', text: `Save failed: ${res.error.message}` });
      return;
    }
    setMessage({ type: 'success', text: isAdding ? 'Project added!' : 'Project updated!' });
    handleCancel();
    fetchProjects();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) setMessage({ type: 'error', text: `Delete failed: ${error.message}` });
    else fetchProjects();
  };

  if (loading) return <div className="adm-page-loading">Loading projects…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Projects</h1>
        {!isAdding && !editingId && (
          <button type="button" onClick={handleAdd} className="adm-btn adm-btn--copper">
            <Plus size={16} aria-hidden="true" /> Add Project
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
          <h2 className="adm-subhead">{isAdding ? 'Add New Project' : 'Edit Project'}</h2>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="proj-title">Project Title *</label>
              <input id="proj-title" type="text" name="title" value={formData.title} onChange={handleChange} required />
            </div>
            <div className="adm-field">
              <label htmlFor="proj-loc">Location</label>
              <input id="proj-loc" type="text" name="location" value={formData.location} onChange={handleChange} />
            </div>
          </div>
          <div className="adm-field">
            <label htmlFor="proj-svc">Service Type</label>
            <input id="proj-svc" type="text" name="service_type" placeholder="e.g. Metallic Epoxy" value={formData.service_type} onChange={handleChange} />
          </div>
          <div className="adm-field">
            <label htmlFor="proj-desc">Description</label>
            <textarea id="proj-desc" name="description" value={formData.description} onChange={handleChange} rows={3} />
          </div>
          <div className="adm-field">
            <span className="adm-label">Project Image</span>
            <ImageUpload idPrefix="proj-img-upload" url={formData.image_url} onUpload={(url) => setFormData((p) => ({ ...p, image_url: url }))} />
          </div>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <label htmlFor="proj-featured" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input id="proj-featured" type="checkbox" name="featured" checked={formData.featured} onChange={handleChange} />
              Featured Project
            </label>
            <div className="adm-field" style={{ maxWidth: '140px', marginBottom: 0 }}>
              <label htmlFor="proj-order">Sort Order</label>
              <input id="proj-order" type="number" name="sort_order" value={formData.sort_order} onChange={handleChange} />
            </div>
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
                <th>Location</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>{project.sort_order}</td>
                  <td>
                    {project.image_url ? (
                      <img src={project.image_url} alt={project.title} style={{ width: '48px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} />
                    ) : (
                      <div style={{ width: '48px', height: '36px', backgroundColor: '#e5e7eb', borderRadius: '4px' }} />
                    )}
                  </td>
                  <td>{project.title}</td>
                  <td>{project.location}</td>
                  <td>{project.featured ? 'Yes' : 'No'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleEdit(project)} className="adm-icon-btn adm-icon-btn--view" aria-label={`Edit ${project.title}`}>
                        <Edit size={18} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => handleDelete(project.id)} className="adm-icon-btn adm-icon-btn--delete" aria-label={`Delete ${project.title}`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#5e5952' }}>No projects found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
