"use client";
import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { Instagram, MessageCircle } from 'lucide-react';
import { useContent } from '../hooks/useContent';
import { trackMetaEvent } from '../lib/metaTracking.js';

export default function Layout({ children, email, instagram }) {
  const { settings } = useContent();

  const customStyles = `
    :root {
      --copper: ${settings?.primary_color || '#b87333'};
      --paper: ${settings?.bg_color || '#f7f5f1'};
      --ink: ${settings?.text_color || '#171716'};
    }
  `;

  return (
    <div className="app-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <style>{customStyles}</style>
      <Header />
      
      <main style={{ flexGrow: 1 }}>
        {children}
      </main>
      
      <Footer email={email || settings?.contact_email} instagram={instagram || settings?.instagram_url} />
      
      <a 
        href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20floor." 
        target="_blank" 
        rel="noopener noreferrer" 
        onClick={() => trackMetaEvent({ eventName: 'Contact', customData: { content_name: 'WhatsApp Floating CTA', content_category: 'WhatsApp', method: 'WhatsApp' } })}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: '#25D366',
          color: 'white',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 8px 24px rgba(37, 211, 102, 0.4)',
          zIndex: 9999,
          transition: 'transform 0.3s ease',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        aria-label="Chat with us on WhatsApp"
      >
        <MessageCircle size={32} />
      </a>
    </div>
  );
}
