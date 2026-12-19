'use client';

import React, { useState, useRef } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Upload, Loader2 } from 'lucide-react';

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export default function ImageUpload({ url, onUpload, bucket = 'images', idPrefix = 'img-upload' }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const uploadFile = async (event) => {
    try {
      setUploading(true);
      setError(null);

      const file = event.target.files?.[0];
      if (!file) return;

      const ext = ALLOWED_IMAGE_TYPES.get(file.type);
      if (!ext) {
        throw new Error('Please upload a JPG, PNG, or WebP image.');
      }
      if (file.size > MAX_IMAGE_BYTES) {
        throw new Error('Image must be 10 MB or smaller.');
      }

      // Compress JPEG/WebP; preserve PNG transparency by keeping image/png output for PNGs
      const outputMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
      const outputExt = outputMime === 'image/png' ? 'png' : 'webp';

      const objectUrl = URL.createObjectURL(file);
      let finalFile = file;
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new window.Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Could not decode image.'));
          el.src = objectUrl;
        });

        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1920;
        let { width, height } = img;
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Image compression failed.'))),
            outputMime,
            outputMime === 'image/png' ? undefined : 0.84
          );
        });
        finalFile = new File([blob], `upload.${outputExt}`, { type: outputMime });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }

      const uniqueName =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? `${crypto.randomUUID()}.${outputExt}`
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${outputExt}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(uniqueName, finalFile, { contentType: outputMime, upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(uniqueName);
      onUpload(data.publicUrl);
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {url && (
        <div style={{ position: 'relative', width: '200px', height: '120px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #d1d5db' }}>
          <img src={url} alt="Current uploaded preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <input
          ref={inputRef}
          id={idPrefix}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={uploadFile}
          disabled={uploading}
          className="sr-only"
        />
        <label htmlFor={idPrefix} className="adm-btn adm-btn--ghost" style={{ cursor: uploading ? 'not-allowed' : 'pointer' }}>
          {uploading ? <Loader2 size={16} className="adm-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
          <span>{uploading ? 'Uploading…' : url ? 'Change Image' : 'Upload Image'}</span>
        </label>

        {url && (
          <button
            type="button"
            onClick={() => onUpload('')}
            className="adm-btn adm-btn--danger-text"
          >
            Remove
          </button>
        )}
      </div>

      {error && (
        <div className="adm-alert adm-alert--error" role="alert" style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}>
          {error}
        </div>
      )}
    </div>
  );
}
