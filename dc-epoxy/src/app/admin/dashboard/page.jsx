'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase.js';
import { Database, Image as ImageIcon, Star, Mail } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ services: 0, projects: 0, testimonials: 0, enquiries: 0 });
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          { count: servicesCount },
          { count: projectsCount },
          { count: testimonialsCount },
          { count: enquiriesCount },
          { data: recentData, error: recentErr },
        ] = await Promise.all([
          supabase.from('services').select('*', { count: 'exact', head: true }),
          supabase.from('projects').select('*', { count: 'exact', head: true }),
          supabase.from('testimonials').select('*', { count: 'exact', head: true }),
          supabase.from('enquiries').select('*', { count: 'exact', head: true }).eq('read', false),
          supabase.from('enquiries').select('*').order('created_at', { ascending: false }).limit(5),
        ]);

        if (recentErr) throw recentErr;

        setStats({
          services: servicesCount || 0,
          projects: projectsCount || 0,
          testimonials: testimonialsCount || 0,
          enquiries: enquiriesCount || 0,
        });
        setRecentEnquiries(recentData || []);
      } catch (err) {
        setError(err?.message || 'Could not load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <div className="adm-page-loading">Loading dashboard…</div>;

  return (
    <div>
      <div className="adm-header">
        <h1>Dashboard</h1>
      </div>

      {error && <div className="adm-alert adm-alert--error" role="alert">{error}</div>}

      <div className="adm-stats-grid">
        <div className="adm-stat-card">
          <div className="adm-stat-icon"><Database size={22} color="#1d4ed8" aria-hidden="true" /></div>
          <div>
            <h2>Total Services</h2>
            <p className="adm-stat-num">{stats.services}</p>
          </div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-icon"><ImageIcon size={22} color="#0f766e" aria-hidden="true" /></div>
          <div>
            <h2>Total Projects</h2>
            <p className="adm-stat-num">{stats.projects}</p>
          </div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-icon"><Star size={22} color="#93561f" aria-hidden="true" /></div>
          <div>
            <h2>Testimonials</h2>
            <p className="adm-stat-num">{stats.testimonials}</p>
          </div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-icon"><Mail size={22} color="#b91c1c" aria-hidden="true" /></div>
          <div>
            <h2>Unread Leads</h2>
            <p className="adm-stat-num">{stats.enquiries}</p>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-header" style={{ marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Recent Enquiries</h2>
          <Link href="/admin/enquiries" className="adm-btn adm-btn--ghost">
            View All
          </Link>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Service</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentEnquiries.map((enq) => (
                <tr key={enq.id} className={!enq.read ? 'adm-row-unread' : undefined}>
                  <td>{enq.name}</td>
                  <td>{enq.email}</td>
                  <td>{enq.service_type || '—'}</td>
                  <td>{new Date(enq.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {recentEnquiries.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#5e5952' }}>
                    No recent enquiries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
