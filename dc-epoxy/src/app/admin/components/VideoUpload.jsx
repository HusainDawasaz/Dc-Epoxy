'use client';

import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Upload, X, Video, Loader2 } from 'lucide-react';

const ALLOWED_VIDEO_TYPES = new Map([
  ['video/mp4', 'mp4'],
  ['video/webm', 'webm'],
  ['video/quicktime', 'mov'],
]);
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export default function VideoUpload({ currentUrl, onUpload, label = 'Upload Hero Video', idPrefix = 'vid-upload' }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(currentUrl || null);
  const inputRef = useRef(null);

  useEffect(() => {
    setPreview(currentUrl || null);
  }, [currentUrl]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = ALLOWED_VIDEO_TYPES.get(file.type);
    if (!ext) {
      setError('Please select an MP4, WebM, or MOV video file.');
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setError(`File is ${sizeMB} MB — please upload a video under 100 MB.`);
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(25);

    try {
      const uniqueId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const filePath = `videos/hero-video-${uniqueId}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: false, contentType: file.type });

      if (uploadError) throw uploadError;

      setProgress(90);
      const { data } = supabase.storage.from('images').getPublicUrl(filePath);
      setPreview(data.publicUrl);
      onUpload(data.publicUrl);
      setProgress(100);
    } catch (err) {
      setError(err?.message || 'Upload failed. Check Supabase storage policies.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onUpload('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div style={{ width: '100%' }}>
      {preview && (
        <div style={{ position: 'relative', marginBottom: '12px', background: '#171716', borderRadius: '4px', overflow: 'hidden' }}>
          <video
            src={preview}
            controls
            muted
            preload="metadata"
            style={{ width: '100%', maxHeight: '180px', display: 'block', objectFit: 'cover' }}
          />
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove hero video"
            title="Remove video"
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              background: 'rgba(0,0,0,0.78)',
              border: 'none',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'white',
            }}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        id={idPrefix}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        onChange={handleFileChange}
        className="sr-only"
        disabled={uploading}
      />

      <button
        type="button"
        onClick={() => !uploading && inputRef.current?.click()}
        disabled={uploading}
        className="adm-dropzone"
      >
        {uploading ? (
          <div>
            <Loader2 size={26} color="#d4946f" className="adm-spin" aria-hidden="true" />
            <p style={{ color: '#e5e5e5', fontSize: '13px', margin: '8px 0 0' }}>Uploading… {progress}%</p>
            <div style={{ marginTop: '8px', background: '#333', borderRadius: '4px', height: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: '#c58361', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        ) : (
          <div>
            <Video size={26} color="#b5b0a8" aria-hidden="true" />
            <p style={{ color: '#f3f1ed', fontSize: '13px', margin: '8px 0 4px', fontWeight: 600 }}>{label}</p>
            <p style={{ color: '#b5b0a8', fontSize: '12px', margin: '0 0 12px' }}>MP4, WebM, MOV · Recommended under 20 MB</p>
            <span className="adm-btn adm-btn--copper" style={{ pointerEvents: 'none' }}>
              <Upload size={14} aria-hidden="true" /> Choose Video
            </span>
          </div>
        )}
      </button>

      {error && (
        <div className="adm-alert adm-alert--error" role="alert" style={{ marginTop: '8px', fontSize: '0.8rem' }}>
          {error}
        </div>
      )}
    </div>
  );
}
