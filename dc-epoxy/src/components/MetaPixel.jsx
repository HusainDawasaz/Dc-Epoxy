'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { getMetaPixelId } from '../lib/hashData.js';
import { getCookieConsent, syncAttributionFromUrl, trackMetaEvent } from '../lib/metaTracking.js';
import { sanitizePixelId } from '../lib/sanitize.js';

const VIEW_CONTENT_PAGES = {
  '/services': { content_name: 'Epoxy Flooring Services', content_category: 'Services' },
  '/projects': { content_name: 'UAE Epoxy Projects Portfolio', content_category: 'Portfolio' },
  '/before-after': { content_name: 'Before & After Epoxy Transformations', content_category: 'Portfolio' },
  '/process': { content_name: 'Surface Prep & Epoxy Installation Process', content_category: 'Process' },
  '/contact': { content_name: 'Request Epoxy Quote', content_category: 'Contact' },
};

function MetaRouteTracker({ pixelId, consentGranted }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrlRef = useRef('');

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    syncAttributionFromUrl();
    if (!consentGranted) return;

    const query = searchParams?.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;
    if (!fullPath || lastTrackedUrlRef.current === fullPath) return;

    let cancelled = false;

    const fireEvents = async () => {
      const start = Date.now();
      while (typeof window !== 'undefined' && typeof window.fbq !== 'function' && Date.now() - start < 3000) {
        await new Promise((r) => setTimeout(r, 50));
      }
      if (cancelled || lastTrackedUrlRef.current === fullPath) return;
      lastTrackedUrlRef.current = fullPath;

      await trackMetaEvent({
        eventName: 'PageView',
        customData: { page_path: pathname || '/' },
      });

      const vcMeta = VIEW_CONTENT_PAGES[pathname];
      if (vcMeta) {
        await trackMetaEvent({
          eventName: 'ViewContent',
          customData: {
            ...vcMeta,
            content_type: 'product',
          },
        });
      }
    };

    fireEvents();
    return () => {
      cancelled = true;
    };
  }, [pathname, searchParams, pixelId, consentGranted]);

  return null;
}

export default function MetaPixel() {
  const pathname = usePathname();
  const [consentGranted, setConsentGranted] = useState(false);

  useEffect(() => {
    setConsentGranted(getCookieConsent() === 'accepted');
    const onChange = (e) => {
      setConsentGranted(e?.detail === 'accepted');
    };
    window.addEventListener('dc-consent-change', onChange);
    return () => window.removeEventListener('dc-consent-change', onChange);
  }, []);

  const pixelId = sanitizePixelId(getMetaPixelId());
  if (!pixelId || (pathname && pathname.startsWith('/admin'))) return null;

  return (
    <>
      {consentGranted && (
        <Script
          id="fb-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.com/en_US/fbevents.js');
              fbq('init', '${pixelId}');
            `,
          }}
        />
      )}
      <Suspense fallback={null}>
        <MetaRouteTracker pixelId={pixelId} consentGranted={consentGranted} />
      </Suspense>
    </>
  );
}
