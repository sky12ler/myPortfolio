/*
 * SKYLER — Authoritative Portfolio Data Loader & Adapter
 * ---------------------------------------------------------------------------
 * Loads data/portfolio.json once and caches it on window.SKY.portfolioData,
 * while providing an immediate synchronous fallback built from existing globals
 * so search, chatbot, and UI enhancements never block first paint.
 */
(() => {
  const SKY = window.SKY || (window.SKY = {});
  const isDetail = !!document.body?.dataset?.projectSlug;
  const jsonUrl = `${isDetail ? '../../' : ''}data/portfolio.json`;
  let cached = null;
  let pending = null;

  function buildSyncFallback() {
    const projects = (window.PROJECTS || []).map((p, idx) => ({
      id: p.slug,
      number: idx + 1,
      title: p.title,
      meta: p.meta,
      category: (p.category || '').split(/\s+/).filter(Boolean),
      flagship: idx < 2,
      route: `work/${p.slug}/`,
      shortDescription: p.description,
      overview: p.overview,
      tags: p.tags || [],
      role: p.role,
      outcome: p.outcome,
      repositories: p.repositories || []
    }));
    const technologies = (window.TECH_STACK || []).map(t => ({
      id: t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: t.name,
      category: t.category,
      projects: t.projects || [],
      application: t.application
    }));
    return {
      profile: {
        brand: 'SKYLER',
        fullName: 'Skyler Hii Zi Wei',
        availability: { status: 'Open to work', from: 'January 2027', label: 'Open to work · From Jan 2027 · Singapore / Malaysia' },
        currentlyBuilding: 'LogiWise'
      },
      education: {
        institution: 'Universiti Tunku Abdul Rahman (UTAR)',
        degree: 'Bachelor of Computer Science (Honours)',
        honours: 'First-Class Honours',
        cgpa: { value: 3.96, scale: 4.00 }
      },
      documents: {
        resume: { label: 'Download Résumé', path: 'assets/latest cv/Hii Zi Wei CV.pdf' },
        transcript: { label: 'Download Academic Transcript', path: 'assets/documents/academic-transcript/academicTranscript end.pdf' }
      },
      links: {
        email: 'cziwei0112@gmail.com',
        linkedin: 'https://www.linkedin.com/in/zi-wei-hii-b651532b0/',
        github: 'https://github.com/sky12ler'
      },
      projects,
      technologies,
      leadership: window.LEADERSHIP_DATA || [],
      achievements: [],
      credentials: [],
      sections: []
    };
  }

  async function loadPortfolioData() {
    if (cached) return cached;
    if (!pending) {
      pending = fetch(jsonUrl, { cache: 'force-cache' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          cached = data || buildSyncFallback();
          SKY.portfolioData = cached;
          return cached;
        })
        .catch(() => {
          cached = buildSyncFallback();
          SKY.portfolioData = cached;
          return cached;
        });
    }
    return pending;
  }

  SKY.getPortfolioData = loadPortfolioData;
  SKY.getPortfolioDataSync = () => cached || buildSyncFallback();
})();
