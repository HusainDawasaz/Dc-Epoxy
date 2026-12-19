'use client';

import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { useContentContext } from '../components/ContentProvider.jsx';

export function useContent() {
  const ssrContent = useContentContext();
  const [content, setContent] = useState(ssrContent || null);
  const [loading, setLoading] = useState(!ssrContent);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Hydrated from Server Component — zero redundant client fetches!
    if (ssrContent) {
      setContent(ssrContent);
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;
    async function fetchContent() {
      try {
        const [settings, services, projects, testimonials, processSteps, beforeAfter] = await Promise.all([
          supabase.from('settings').select('*').limit(1).maybeSingle(),
          supabase.from('services').select('*').order('sort_order'),
          supabase.from('projects').select('*').order('sort_order'),
          supabase.from('testimonials').select('*').order('sort_order'),
          supabase.from('process_steps').select('*').order('sort_order'),
          supabase.from('before_after').select('*').order('sort_order'),
        ]);

        const firstErr =
          settings.error ||
          services.error ||
          projects.error ||
          testimonials.error ||
          processSteps.error ||
          beforeAfter.error;

        if (!active) return;
        if (firstErr) {
          setError(firstErr);
        }

        setContent({
          settings: settings.data || null,
          services: services.data || [],
          projects: projects.data || [],
          testimonials: testimonials.data || [],
          processSteps: processSteps.data || [],
          beforeAfter: beforeAfter.data || [],
        });
      } catch (err) {
        if (active) setError(err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchContent();
    return () => {
      active = false;
    };
  }, [ssrContent]);

  return {
    content,
    loading,
    error,
    settings: content?.settings || null,
    services: content?.services || [],
    projects: content?.projects || [],
    testimonials: content?.testimonials || [],
    processSteps: content?.processSteps || [],
    beforeAfter: content?.beforeAfter || [],
  };
}
