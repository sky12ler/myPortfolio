/*
 * SKYLER — Phase 1 Visitor Journey Chooser & Hero Refinement
 * ---------------------------------------------------------------------------
 * 1. Hero Refinement (flag: heroRefinement):
 *    - Primary CTA: "View Projects"
 *    - Compact status pill: "Open to work · From Jan 2027 · Malaysia"
 *    - Verified "Currently Building" line
 *    - Subtle "Tap the Cat" hint that hides after first deliberate mascot tap
 * 2. Visitor Journey Chooser (flag: visitorJourney):
 *    - Small, dismissible first-visit invitation (Recruiter / Engineer /
 *      Collaborator / Just Exploring) — NOT Recruiter View, one single portfolio!
 *    - Voluntary guided route bar (Next Stop, Skip, End Journey)
 *    - Remembers dismissal/selection in localStorage + restart entry in More menu
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  if (document.body?.dataset?.projectSlug) return;

  /* =========================================================================
     1. HERO REFINEMENT
     ========================================================================= */
  function initHeroRefinement() {
    if (SKY.flags && !SKY.flags.isEnabled('heroRefinement')) return;
    const copy = document.querySelector('#top .hero-copy-cinema');
    if (!copy || copy.dataset.p1Hero === '1') return;
    copy.dataset.p1Hero = '1';

    // Update primary CTA text to "View Projects" (keeping secondary CTA intact)
    const primaryCta = copy.querySelector('.actions a.primary');
    if (primaryCta) primaryCta.textContent = 'View Projects';

    // Compact availability status pill
    const versionEl = copy.querySelector('.hero-version');
    if (versionEl && !copy.querySelector('.hero-status-pill')) {
      const status = document.createElement('div');
      status.className = 'hero-status-pill';
      status.innerHTML = `<i class="hero-status-dot" aria-hidden="true"></i><span>Open to work · From Jan 2027 · Singapore / Malaysia</span>`;
      versionEl.after(status);
    }

    // Verified Currently Building line
    const actionsEl = copy.querySelector('.actions');
    if (actionsEl && !copy.querySelector('.hero-building-line')) {
      const building = document.createElement('p');
      building.className = 'hero-building-line';
      building.innerHTML = `<b>Currently Building:</b> LogiWise`;
      actionsEl.after(building);
    }

    // Subtle "Tap the Cat" hint that hides after first deliberate mascot interaction
    const CAT_HINT_KEY = 'skyler-cat-tapped';
    const alreadyTapped = (() => { try { return localStorage.getItem(CAT_HINT_KEY) === '1'; } catch (e) { return false; } })();
    if (!alreadyTapped) {
      setTimeout(() => {
        const heroCat = document.querySelector('.sky-mascot-companion.is-hero');
        if (!heroCat || heroCat.querySelector('.cat-tap-hint')) return;
        const hint = document.createElement('span');
        hint.className = 'cat-tap-hint';
        hint.textContent = 'Tap the Cat 🐾';
        heroCat.appendChild(hint);

        const dismissHint = () => {
          hint.remove();
          try { localStorage.setItem(CAT_HINT_KEY, '1'); } catch (e) {}
        };
        heroCat.addEventListener('click', dismissHint, { once: true });
      }, 350);
    }
  }

  /* =========================================================================
     2. VISITOR JOURNEY CHOOSER (Single Portfolio Guided Tour — NOT Recruiter View)
     ========================================================================= */
  function initVisitorJourney() {
    if (SKY.flags && !SKY.flags.isEnabled('visitorJourney')) return;

    const STORAGE_KEY = 'skyler-visitor-journey';
    const JOURNEYS = {
      recruiter: {
        label: 'Recruiter Highlights',
        stops: [
          { title: 'Documents & Résumé', desc: 'Open Docs ▾ in the top bar for Résumé & Academic Transcript.', sel: '#about' },
          { title: 'Featured Flagship Projects', desc: 'University Workflow Intelligence (FYP) & VeriCargo.', sel: '#work' },
          { title: 'Competition Achievements & CGPA 3.96', desc: 'Verified awards, certifications & First-Class Honours.', sel: '#achievements' },
          { title: 'Availability & Direct Contact', desc: 'Open to work from Jan 2027 in Singapore / Malaysia.', sel: '#contact' }
        ]
      },
      engineer: {
        label: 'Engineer Deep Dive',
        stops: [
          { title: 'Flagship System Case Studies', desc: 'Open VeriCargo or FYP for Interactive Architecture explorers.', sel: '#work' },
          { title: 'Engineering Lab Workstation', desc: 'Jabil GBS IT Internship deliverables & LLM agent logs.', sel: '#experience' },
          { title: 'Tool Shelf & Skill Constellation', desc: 'Explore 25 technologies linked directly to verified projects.', sel: '#stack' },
          { title: 'GitHub & Open Channel', desc: 'Inspect public repositories or connect directly.', sel: '#contact' }
        ]
      },
      collaborator: {
        label: 'Collaborator Tour',
        stops: [
          { title: 'Project Universe', desc: '15 projects across AI agents, cloud, data & software.', sel: '#work' },
          { title: 'Core Technology Stack', desc: 'AI, Cloud, Data & Software capabilities.', sel: '#stack' },
          { title: 'Leadership & Community', desc: 'Hanging flip cards covering 4 leadership roles & events.', sel: '#leadership' },
          { title: 'Start a Conversation', desc: 'Reach out via Email, LinkedIn, or GitHub.', sel: '#contact' }
        ]
      },
      exploring: {
        label: 'Free Exploration',
        stops: [
          { title: 'Adventure Map', desc: 'Use the compass Map button anytime to jump across all 10 scenes.', sel: '#top', openMap: true }
        ]
      }
    };

    let inviteEl = null;
    let barEl = null;
    let activeKey = null;
    let stepIdx = 0;

    function markSeen(choice) {
      try { localStorage.setItem(STORAGE_KEY, choice); } catch (e) {}
    }

    function endJourney() {
      activeKey = null;
      if (barEl) barEl.hidden = true;
    }

    function goToStop(idx) {
      const j = JOURNEYS[activeKey];
      if (!j) return;
      if (idx >= j.stops.length) { endJourney(); return; }
      stepIdx = idx;
      const stop = j.stops[stepIdx];
      if (!barEl) {
        barEl = document.createElement('aside');
        barEl.className = 'vj-guide-bar';
        barEl.setAttribute('aria-label', 'Guided portfolio tour');
        barEl.innerHTML = `
          <div class="vj-bar-copy">
            <span class="vj-bar-step" data-vj-step></span>
            <strong data-vj-title></strong>
            <span class="vj-bar-desc" data-vj-desc></span>
          </div>
          <div class="vj-bar-actions">
            <button type="button" class="vj-btn is-primary" data-vj-next>Next Stop →</button>
            <button type="button" class="vj-btn" data-vj-skip>Skip</button>
            <button type="button" class="vj-btn" data-vj-end aria-label="End guided journey">End ×</button>
          </div>
        `;
        document.body.appendChild(barEl);
        barEl.querySelector('[data-vj-next]').addEventListener('click', () => goToStop(stepIdx + 1));
        barEl.querySelector('[data-vj-skip]').addEventListener('click', () => goToStop(stepIdx + 1));
        barEl.querySelector('[data-vj-end]').addEventListener('click', endJourney);
      }
      barEl.hidden = false;
      barEl.querySelector('[data-vj-step]').textContent = `${j.label} · Stop ${stepIdx + 1} / ${j.stops.length}`;
      barEl.querySelector('[data-vj-title]').textContent = stop.title;
      barEl.querySelector('[data-vj-desc]').textContent = stop.desc;
      barEl.querySelector('[data-vj-next]').textContent = stepIdx === j.stops.length - 1 ? 'Finish Tour ✓' : 'Next Stop →';

      if (stop.openMap) {
        document.querySelector('.map-trigger-btn')?.click();
      } else {
        document.querySelector(stop.sel)?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    }

    function showInvite() {
      if (!inviteEl) {
        inviteEl = document.createElement('aside');
        inviteEl.className = 'vj-invite';
        inviteEl.setAttribute('role', 'region');
        inviteEl.setAttribute('aria-label', 'Optional portfolio guide chooser');
        inviteEl.innerHTML = `
          <div class="vj-inv-head">
            <span>OPTIONAL 60-SEC GUIDE</span>
            <button type="button" class="vj-inv-close" aria-label="Dismiss guide invitation">×</button>
          </div>
          <p>How would you like to explore SKYLER?</p>
          <div class="vj-choices">
            <button type="button" data-vj-pick="recruiter">Recruiter</button>
            <button type="button" data-vj-pick="engineer">Engineer</button>
            <button type="button" data-vj-pick="collaborator">Collaborator</button>
            <button type="button" data-vj-pick="exploring">Just Exploring</button>
          </div>
        `;
        document.body.appendChild(inviteEl);
        inviteEl.querySelector('.vj-inv-close').addEventListener('click', () => {
          inviteEl.hidden = true;
          markSeen('dismissed');
        });
        inviteEl.querySelectorAll('[data-vj-pick]').forEach(btn => {
          btn.addEventListener('click', () => {
            const key = btn.dataset.vjPick;
            inviteEl.hidden = true;
            markSeen(key);
            activeKey = key;
            goToStop(0);
          });
        });
      }
      inviteEl.hidden = false;
    }

    // Add restart entry in Mobile More menu
    const morePanel = document.getElementById('mobile-more-panel');
    if (morePanel && !morePanel.querySelector('[data-more-tour]')) {
      const rBtn = document.createElement('button');
      rBtn.type = 'button';
      rBtn.className = 'mobile-more-tour-btn';
      rBtn.setAttribute('data-more-tour', '1');
      rBtn.innerHTML = `<span>✨ Guided Tour Chooser</span><span aria-hidden="true">↗</span>`;
      morePanel.appendChild(rBtn);
      rBtn.addEventListener('click', () => {
        document.querySelector('.mobile-more-backdrop')?.click();
        showInvite();
      });
    }

    // Show only on first visit (never immediately block Hero during intro)
    let saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (!saved) {
      setTimeout(() => {
        if (!document.documentElement.classList.contains('intro-pending')) {
          showInvite();
        }
      }, 1200);
    }

    SKY.visitorJourney = { showInvite, start: (k) => { activeKey = k; goToStop(0); }, end: endJourney };
  }

  function boot() {
    initHeroRefinement();
    initVisitorJourney();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
