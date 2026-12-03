/*
 * SKYLER — Phase 7: Privacy-Friendly, Zero-PII Portfolio Analytics
 * -----------------------------------------------------------------
 * - Zero cookies, zero persistent visitor IDs, zero fingerprinting.
 * - Never collects raw chatbot text, typed emails, or private document contents.
 * - Respects Do Not Track (DNT), Global Privacy Control (GPC), and privacyAnalytics flag.
 * - Optional forwarding to Vercel Analytics (window.va) if enabled in production.
 * - Strictly try/catch guarded: analytics failure can never affect navigation or downloads.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const ALLOWED_PROPS = new Set(['projectId', 'techId', 'destination', 'journeyType', 'theme', 'source', 'category']);
  const STORAGE_KEY = 'skyler-analytics-session';

  function isPermitted() {
    try {
      if (typeof SKY.flags?.isEnabled === 'function' && !SKY.flags.isEnabled('privacyAnalytics')) return false;
      if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return false;
      if (navigator.globalPrivacyControl === true) return false;
      return true;
    } catch {
      return false;
    }
  }

  function sanitizeProps(raw) {
    const clean = {};
    if (!raw || typeof raw !== 'object') return clean;
    for (const key of Object.keys(raw)) {
      if (!ALLOWED_PROPS.has(key)) continue;
      const val = String(raw[key] ?? '').trim().slice(0, 64);
      // Never allow anything that looks like an email address or long free text
      if (val && !val.includes('@')) clean[key] = val;
    }
    return clean;
  }

  function recordLocalAggregate(eventName, props) {
    try {
      const store = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{"counts":{},"recent":[]}');
      store.counts[eventName] = (store.counts[eventName] || 0) + 1;
      store.recent = [{ event: eventName, props, ts: Date.now() }, ...(store.recent || [])].slice(0, 25);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  function track(eventName, rawProps) {
    try {
      if (!isPermitted()) return false;
      const name = String(eventName || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48);
      if (!name) return false;
      const props = sanitizeProps(rawProps);
      recordLocalAggregate(name, props);
      if (typeof window.va === 'function') {
        window.va('event', { name, ...props });
      }
      return true;
    } catch {
      return false;
    }
  }

  function getSessionSummary() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{"counts":{},"recent":[]}');
    } catch {
      return { counts: {}, recent: [] };
    }
  }

  SKY.analytics = { track, isPermitted, getSessionSummary };

  function bindAutoEvents() {
    document.addEventListener('click', (e) => {
      try {
        const a = e.target?.closest?.('a[href]');
        if (a) {
          const href = a.getAttribute('href') || '';
          if (/Hii Zi Wei CV\.pdf/i.test(href)) {
            track('resume_download', { destination: 'cv_pdf' });
          } else if (/transcript/i.test(href) && /\.pdf/i.test(href)) {
            track('transcript_download', { destination: 'transcript_pdf' });
          } else if (/\/work\/([a-z0-9-]+)\//i.test(href)) {
            const m = href.match(/\/work\/([a-z0-9-]+)\//i);
            track('project_open', { projectId: m ? m[1] : 'unknown' });
          } else if (a.closest('#contact')) {
            const dest = href.startsWith('mailto:') ? 'email'
              : href.includes('linkedin.com') ? 'linkedin'
              : href.includes('github.com') ? 'github' : 'other';
            track('contact_click', { destination: dest });
          }
        }

        const btn = e.target?.closest?.('button');
        if (btn) {
          if (btn.matches('.vj-btn[data-persona], [data-journey]')) {
            track('visitor_journey_selected', { journeyType: btn.dataset.persona || btn.dataset.journey || 'guided' });
          } else if (btn.matches('.map-trigger, [data-open-map]')) {
            track('adventure_map_open', { source: 'header' });
          } else if (btn.matches('.ts-chip, .sc-node, [data-tech-id]')) {
            track('skill_explored', { techId: btn.dataset.techId || btn.textContent?.trim().slice(0, 32) || 'skill' });
          } else if (btn.matches('.demo-run-btn, .arch-svg-node, [data-demo-action]')) {
            track('architecture_demo_open', { projectId: document.body?.dataset?.projectSlug || 'home' });
          }
        }
      } catch {}
    }, { passive: true });

    // Count Ask Skyler question submissions WITHOUT capturing question text
    document.addEventListener('submit', (e) => {
      try {
        if (e.target?.matches?.('.ask-form, #ask-skyler-form')) {
          track('ask_skyler_question', { source: 'assistant_drawer' });
        }
      } catch {}
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindAutoEvents);
  else bindAutoEvents();
})();
