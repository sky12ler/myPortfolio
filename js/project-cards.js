(() => {
  const grid = document.querySelector('.project-grid');
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  if (!grid || !projects.length) return;
  const github = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .7a11.3 11.3 0 0 0-3.6 22c.6.1.8-.2.8-.5v-2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.3 11.3 0 0 0 12 .7Z"/></svg>';
  const external = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const remember = () => sessionStorage.setItem('skylerWorkScroll', String(scrollY));
  const fragment = document.createDocumentFragment();

  projects.forEach((project, index) => {
    const article = document.createElement('article');
    article.className = `project-card ${index === 0 ? 'featured ' : ''}${index > 5 ? 'compact ' : ''}reveal`;
    article.dataset.category = project.category;
    const detailUrl = `work/${project.slug}/`;
    const cover = document.createElement('a');
    cover.className = 'project-cover project-cover-link';
    cover.href = detailUrl;
    cover.setAttribute('aria-label', `View ${project.title} project details`);
    cover.addEventListener('click', remember);
    const image = document.createElement('img');
    image.src = project.cover;
    image.alt = project.alt;
    image.loading = index < 2 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.style.viewTransitionName = `project-${project.slug}`;
    cover.append(image);

    const body = document.createElement('div');
    body.className = 'project-body';
    const meta = document.createElement('p'); meta.className = 'meta'; meta.textContent = project.meta;
    const heading = document.createElement('h3');
    const title = document.createElement('a'); title.href = detailUrl; title.textContent = project.title; title.addEventListener('click', remember); title.setAttribute('aria-label', `View ${project.title} project details`); heading.append(title);
    const description = document.createElement('p'); description.textContent = project.description;
    const tags = document.createElement('div'); tags.className = 'tags'; project.tags.forEach(value => { const tag = document.createElement('span'); tag.textContent = value; tags.append(tag); });
    const outcome = document.createElement('p'); outcome.className = 'outcome'; outcome.textContent = project.outcome;
    const actions = document.createElement('div'); actions.className = 'project-actions';
    const detail = document.createElement('a'); detail.className = 'project-action project-detail-action'; detail.href = detailUrl; detail.innerHTML = `<span>View Project</span>${external}`; detail.addEventListener('click', remember); detail.setAttribute('aria-label', `View ${project.title} project details`); actions.append(detail);
    project.repositories.forEach(repository => {
      const repo = document.createElement('a'); repo.className = 'project-action repository-action'; repo.href = repository.url; repo.target = '_blank'; repo.rel = 'noopener'; repo.innerHTML = `${github}<span>${repository.label}</span>`; repo.setAttribute('aria-label', `${repository.label} for ${project.title} on GitHub, opens in a new tab`); actions.append(repo);
    });
    body.append(meta, heading, description, tags, outcome, actions);
    article.append(cover, body);
    fragment.append(article);
  });
  grid.replaceChildren(fragment);
  if (location.hash === '#work') {
    const saved = Number(sessionStorage.getItem('skylerWorkScroll'));
    if (Number.isFinite(saved) && saved > 0) requestAnimationFrame(() => scrollTo({ top: saved, behavior: 'instant' }));
  }
})();
