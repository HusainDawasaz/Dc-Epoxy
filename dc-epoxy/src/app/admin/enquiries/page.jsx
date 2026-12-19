'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabase.js';
import { Trash2, Eye, Check, X } from 'lucide-react';
import { sanitizeMailto } from '../../../lib/sanitize.js';
import { normalizePhoneForMeta } from '../../../lib/hashData.js';

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    let query = supabase.from('enquiries').select('*').order('created_at', { ascending: false });
    if (filter === 'unread') query = query.eq('read', false);
    const { data, error } = await query;
    if (error) {
      setErrorMsg(error.message || 'Failed to load enquiries.');
    } else {
      setEnquiries(data || []);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const markAsRead = async (id, currentStatus) => {
    if (currentStatus) return;
    const { error } = await supabase.from('enquiries').update({ read: true }).eq('id', id);
    if (error) {
      setErrorMsg(`Could not mark as read: ${error.message}`);
    } else {
      fetchEnquiries();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) return;
    const { error } = await supabase.from('enquiries').delete().eq('id', id);
    if (error) {
      setErrorMsg(`Could not delete enquiry: ${error.message}`);
      return;
    }
    if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
    fetchEnquiries();
  };

  const viewEnquiry = (enquiry) => {
    setSelectedEnquiry(enquiry);
    markAsRead(enquiry.id, enquiry.read);
  };

  if (loading && enquiries.length === 0) return <div className="adm-page-loading">Loading enquiries…</div>;

  const waDigits = selectedEnquiry?.phone ? normalizePhoneForMeta(selectedEnquiry.phone) : '';
  const safeEmailHref = selectedEnquiry ? sanitizeMailto(selectedEnquiry.email) : '';

  return (
    <div>
      <div className="adm-header">
        <h1>Enquiries</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`adm-btn ${filter === 'all' ? 'adm-btn--copper' : 'adm-btn--ghost'}`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`adm-btn ${filter === 'unread' ? 'adm-btn--copper' : 'adm-btn--ghost'}`}
          >
            Unread
          </button>
        </div>
      </div>

      {errorMsg && <div className="adm-alert adm-alert--error" role="alert">{errorMsg}</div>}

      <div className={selectedEnquiry ? 'adm-split' : undefined}>
        <div className="adm-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Name</th>
                  <th>Service</th>
                  <th>Area</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr
                    key={enquiry.id}
                    className={!enquiry.read ? 'adm-row-unread' : undefined}
                    style={selectedEnquiry?.id === enquiry.id ? { backgroundColor: '#f3f4f6' } : undefined}
                  >
                    <td>
                      {!enquiry.read ? (
                        <span className="adm-dot-new" aria-label="Unread" />
                      ) : (
                        <Check size={16} color="#5e5952" aria-label="Read" />
                      )}
                    </td>
                    <td>{enquiry.name}</td>
                    <td>{enquiry.service_type || '—'}</td>
                    <td>{enquiry.area || '—'}</td>
                    <td>{new Date(enquiry.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => viewEnquiry(enquiry)}
                          className="adm-icon-btn adm-icon-btn--view"
                          aria-label={`View enquiry from ${enquiry.name}`}
                        >
                          <Eye size={18} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(enquiry.id)}
                          className="adm-icon-btn adm-icon-btn--delete"
                          aria-label={`Delete enquiry from ${enquiry.name}`}
                        >
                          <Trash2 size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {enquiries.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#5e5952', padding: '2rem' }}>
                      No enquiries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedEnquiry && (
          <div className="adm-card">
            <div className="adm-header" style={{ marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Enquiry Details</h2>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="adm-icon-btn"
                aria-label="Close enquiry details"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="adm-detail-grid">
              <div>
                <span className="adm-detail-label">Name</span>
                <p>{selectedEnquiry.name}</p>
              </div>
              <div>
                <span className="adm-detail-label">Email</span>
                <p>
                  {safeEmailHref ? (
                    <a href={safeEmailHref} style={{ color: '#93561f', textDecoration: 'underline' }}>{selectedEnquiry.email}</a>
                  ) : (
                    selectedEnquiry.email
                  )}
                </p>
              </div>
              <div>
                <span className="adm-detail-label">Phone / WhatsApp</span>
                <p>
                  {selectedEnquiry.phone || 'N/A'}{' '}
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ marginLeft: '8px', color: '#0f766e', fontWeight: 700, textDecoration: 'underline' }}
                    >
                      Open WhatsApp
                    </a>
                  )}
                </p>
              </div>
              <div>
                <span className="adm-detail-label">Location</span>
                <p>{selectedEnquiry.location || 'N/A'}</p>
              </div>
              <div>
                <span className="adm-detail-label">Area Size</span>
                <p>{selectedEnquiry.area || 'N/A'}</p>
              </div>
              <div>
                <span className="adm-detail-label">Service Interest</span>
                <p>{selectedEnquiry.service_type || 'N/A'}</p>
              </div>
              <div>
                <span className="adm-detail-label">Submitted</span>
                <p>{new Date(selectedEnquiry.created_at).toLocaleString()}</p>
              </div>
              <div>
                <span className="adm-detail-label">Message</span>
                <div className="adm-detail-msg">{selectedEnquiry.message || 'No message provided.'}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
