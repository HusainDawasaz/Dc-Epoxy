'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Save } from 'lucide-react';
import ImageUpload from '../components/ImageUpload.jsx';
import VideoUpload from '../components/VideoUpload.jsx';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    hero_heading: '',
    hero_description: '',
    hero_image_url: '',
    hero_video_url: '',
    contact_email: '',
    instagram_url: '',
    seo_title: '',
    seo_description: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase.from('settings').select('*').limit(1).maybeSingle();
        if (error && error.code !== 'PGRST116') throw error;
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      } catch (err) {
        setMessage({ type: 'error', text: err?.message || 'Failed to load settings.' });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = {
        id: settings.id || 1,
        hero_heading: settings.hero_heading || '',
        hero_description: settings.hero_description || '',
        hero_image_url: settings.hero_image_url || '/images/dc-epoxy-hero.jpg',
        hero_video_url: settings.hero_video_url || '',
        contact_email: settings.contact_email || 'info@dc-epoxy.com',
        instagram_url: settings.instagram_url || 'https://www.instagram.com/dc_epoxy_/',
        seo_title: settings.seo_title || '',
        seo_description: settings.seo_description || '',
      };
      const { error } = await supabase.from('settings').upsert(payload).select();
      if (error) throw error;
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to save settings: ${err?.message || 'Unknown error'}` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="adm-page-loading">Loading settings…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Global Settings</h1>
        <button type="button" onClick={handleSubmit} disabled={saving} className="adm-btn adm-btn--copper">
          <Save size={16} aria-hidden="true" /> {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>

      {message.text && (
        <div className={`adm-alert ${message.type === 'success' ? 'adm-alert--success' : 'adm-alert--error'}`} role="alert">
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="adm-card adm-form-stack">
        <div className="adm-field">
          <label htmlFor="set-hero-heading">Hero Heading</label>
          <input id="set-hero-heading" type="text" name="hero_heading" value={settings.hero_heading || ''} onChange={handleChange} />
        </div>

        <div className="adm-field">
          <label htmlFor="set-hero-desc">Hero Description</label>
          <textarea id="set-hero-desc" name="hero_description" value={settings.hero_description || ''} onChange={handleChange} rows={3} />
        </div>

        <div className="adm-field">
          <label htmlFor="set-hero-img">Hero Background Image</label>
          <ImageUpload
            idPrefix="hero-image-file"
            url={settings.hero_image_url}
            onUpload={(url) => setSettings((s) => ({ ...s, hero_image_url: url }))}
          />
          <input
            id="set-hero-img"
            type="text"
            name="hero_image_url"
            placeholder="/images/dc-epoxy-hero.jpg or https://..."
            value={settings.hero_image_url || ''}
            onChange={handleChange}
          />
        </div>

        <div className="adm-field">
          <span className="adm-label">Hero Background Video (Optional)</span>
          <p className="adm-help">Upload an MP4/WebM loop for your hero. Leave empty to display the crisp hero photograph.</p>
          <VideoUpload
            idPrefix="hero-video-file"
            currentUrl={settings.hero_video_url}
            onUpload={(url) => setSettings((s) => ({ ...s, hero_video_url: url }))}
            label="Upload Hero Video"
          />
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label htmlFor="set-email">Contact Email</label>
            <input id="set-email" type="email" name="contact_email" value={settings.contact_email || ''} onChange={handleChange} />
          </div>
          <div className="adm-field">
            <label htmlFor="set-insta">Instagram URL</label>
            <input id="set-insta" type="url" name="instagram_url" value={settings.instagram_url || ''} onChange={handleChange} />
          </div>
        </div>

        <h2 style={{ fontSize: '1.1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem', margin: '0.75rem 0 0' }}>
          SEO Metadata
        </h2>

        <div className="adm-field">
          <label htmlFor="set-seo-title">SEO Title</label>
          <input id="set-seo-title" type="text" name="seo_title" value={settings.seo_title || ''} onChange={handleChange} />
        </div>

        <div className="adm-field">
          <label htmlFor="set-seo-desc">SEO Description</label>
          <textarea id="set-seo-desc" name="seo_description" value={settings.seo_description || ''} onChange={handleChange} rows={2} />
        </div>
      </form>
    </div>
  );
}
