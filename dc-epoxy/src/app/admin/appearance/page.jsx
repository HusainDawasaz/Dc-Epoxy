'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Save } from 'lucide-react';
import { sanitizeHexColor } from '../../../lib/sanitize.js';

export default function AppearanceAdminPage() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    theme_mode: 'light',
    primary_color: '#93561f',
    secondary_color: '#c58361',
    bg_color: '#f7f5f1',
    text_color: '#171716',
    heading_font: 'Manrope',
    body_font: 'Manrope',
    hero_overlay_opacity: 84,
    button_style: 'sharp',
    show_before_after: true,
    show_testimonials: true,
    show_faq: true,
    show_process: true,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
      if (error && error.code !== 'PGRST116') {
        setMessage({ type: 'error', text: error.message });
        return;
      }
      if (data) {
        setFormData((prev) => ({
          ...prev,
          theme_mode: data.theme_mode ?? prev.theme_mode,
          primary_color: data.primary_color ?? prev.primary_color,
          secondary_color: data.secondary_color ?? prev.secondary_color,
          bg_color: data.bg_color ?? prev.bg_color,
          text_color: data.text_color ?? prev.text_color,
          heading_font: data.heading_font ?? prev.heading_font,
          body_font: data.body_font ?? prev.body_font,
          hero_overlay_opacity: data.hero_overlay_opacity ?? prev.hero_overlay_opacity,
          button_style: data.button_style ?? prev.button_style,
          show_before_after: data.show_before_after ?? prev.show_before_after,
          show_testimonials: data.show_testimonials ?? prev.show_testimonials,
          show_faq: data.show_faq ?? prev.show_faq,
          show_process: data.show_process ?? prev.show_process,
        }));
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : name === 'hero_overlay_opacity' ? Number(value) : value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = {
        id: 1,
        ...formData,
        primary_color: sanitizeHexColor(formData.primary_color, '#93561f'),
        secondary_color: sanitizeHexColor(formData.secondary_color, '#c58361'),
        bg_color: sanitizeHexColor(formData.bg_color, '#f7f5f1'),
        text_color: sanitizeHexColor(formData.text_color, '#171716'),
        hero_overlay_opacity: Math.max(0, Math.min(100, Number(formData.hero_overlay_opacity) || 84)),
      };
      const { error } = await supabase.from('settings').upsert(payload);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Appearance settings saved!' });
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to save: ${err?.message || 'Run the latest Supabase migration SQL.'}` });
    } finally {
      setSaving(false);
    }
  };

  const fonts = ['Manrope', 'Playfair Display', 'Inter', 'Poppins'];

  return (
    <div style={{ maxWidth: '860px' }}>
      <div className="adm-header">
        <h1>Appearance Settings</h1>
        <button type="button" onClick={handleSave} disabled={saving} className="adm-btn adm-btn--copper">
          <Save size={16} aria-hidden="true" /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      {message.text && (
        <div className={`adm-alert ${message.type === 'success' ? 'adm-alert--success' : 'adm-alert--error'}`} role="alert">
          {message.text}
        </div>
      )}

      <div className="adm-card adm-form-stack">
        <section>
          <h2 className="adm-subhead">Brand Colors</h2>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="app-primary">Primary Accent (Hex)</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="color" aria-label="Pick primary color" name="primary_color" value={sanitizeHexColor(formData.primary_color, '#93561f')} onChange={handleChange} style={{ width: '44px', height: '42px', padding: 0, border: 'none' }} />
                <input id="app-primary" type="text" name="primary_color" value={formData.primary_color} onChange={handleChange} />
              </div>
            </div>
            <div className="adm-field">
              <label htmlFor="app-secondary">Secondary Rose/Copper (Hex)</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="color" aria-label="Pick secondary color" name="secondary_color" value={sanitizeHexColor(formData.secondary_color, '#c58361')} onChange={handleChange} style={{ width: '44px', height: '42px', padding: 0, border: 'none' }} />
                <input id="app-secondary" type="text" name="secondary_color" value={formData.secondary_color} onChange={handleChange} />
              </div>
            </div>
            <div className="adm-field">
              <label htmlFor="app-bg">Paper Background (Hex)</label>
              <input id="app-bg" type="text" name="bg_color" value={formData.bg_color} onChange={handleChange} />
            </div>
            <div className="adm-field">
              <label htmlFor="app-text">Primary Ink (Hex)</label>
              <input id="app-text" type="text" name="text_color" value={formData.text_color} onChange={handleChange} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="adm-subhead">Typography &amp; Hero</h2>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label htmlFor="app-hfont">Heading Font</label>
              <select id="app-hfont" name="heading_font" value={formData.heading_font} onChange={handleChange}>
                {fonts.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="adm-field">
              <label htmlFor="app-bfont">Body Font</label>
              <select id="app-bfont" name="body_font" value={formData.body_font} onChange={handleChange}>
                {fonts.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <div className="adm-field" style={{ marginTop: '1rem' }}>
            <label htmlFor="app-overlay">Hero Overlay Opacity: {formData.hero_overlay_opacity}%</label>
            <input id="app-overlay" type="range" name="hero_overlay_opacity" min={0} max={100} value={formData.hero_overlay_opacity} onChange={handleChange} />
          </div>
        </section>

        <section>
          <h2 className="adm-subhead">Homepage Sections</h2>
          <div className="adm-grid-2">
            {[
              ['show_before_after', 'Show Before & After'],
              ['show_testimonials', 'Show Testimonials'],
              ['show_process', 'Show Process Steps'],
              ['show_faq', 'Show FAQ'],
            ].map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                <input type="checkbox" name={key} checked={Boolean(formData[key])} onChange={handleChange} />
                {label}
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
