(() => {
  const project = (window.PROJECTS || []).find(item => item.slug === document.body.dataset.projectSlug);
  const mount = document.querySelector('#project-detail');
  if (!project || !mount) { if (mount) mount.textContent = 'Project not found.'; return; }
  document.title = `${project.title} · SKYLER`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', project.description);
  const projects = window.PROJECTS;
  const index = projects.indexOf(project);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const github = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .7a11.3 11.3 0 0 0-3.6 22c.6.1.8-.2.8-.5v-2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.3 11.3 0 0 0 12 .7Z"/></svg>';
  const repositoryButtons = project.repositories.map(repo => `<a class="detail-button repository-button" href="${repo.url}" target="_blank" rel="noopener" aria-label="${repo.label} for ${project.title} on GitHub, opens in a new tab">${github}<span>${repo.label}</span></a>`).join('');

  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const extraAssets = (window.ASSETS_INDEX?.projects?.[project.slug]?.assets || [])
    .filter(asset => asset.approvedForPublic && !asset.cover && ['image', 'video', 'document'].includes(asset.type)
      && /^assets\/projects\/[^\\?#]+$/.test(asset.path) && !asset.path.split('/').includes('..'))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const assetUrl = asset => '../../' + asset.path.split('/').map(encodeURIComponent).join('/');
  const assetMarkup = asset => {
    const url = assetUrl(asset);
    const title = escape(asset.title || project.title);
    if (asset.type === 'image') return `<button type="button" class="detail-gallery-image" aria-label="Expand ${title}"><img src="${url}" alt="${escape(asset.alt || asset.title || project.title)}" loading="lazy"></button>`;
    if (asset.type === 'video') return `<video controls preload="none" aria-label="${title}" src="${url}"></video>`;
    return `<a class="detail-button" href="${url}" target="_blank" rel="noopener"${asset.downloadable ? ' download' : ''}>${title}</a>`;
  };
  const galleryHTML = extraAssets.length ? `
    <section class="detail-narrative">
      <p class="detail-meta">PROJECT GALLERY</p>
      <h2>Project evidence.</h2>
      <div class="detail-gallery-grid">${extraAssets.map(asset => `<figure>${assetMarkup(asset)}${asset.caption ? `<figcaption>${escape(asset.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
    </section>` : '';

  mount.innerHTML = `
    <a class="back-link" href="../../home.html#work">Back to selected work</a>
    <section class="detail-hero">
      <div class="detail-copy"><p class="detail-meta">${project.meta}</p><h1>${project.title}</h1><p class="detail-lead">${project.overview || project.description}</p><div class="detail-actions">${repositoryButtons}</div></div>
      <button class="detail-cover" type="button" aria-label="Expand ${project.title} cover image"><img src="../../${project.cover}" alt="${project.alt}" style="view-transition-name:project-${project.slug}"><span>Open image</span></button>
    </section>
    <section class="detail-grid" aria-label="Project summary">
      <article><span>ROLE</span><strong>${project.role}</strong></article>
      <article><span>PROJECT EVIDENCE</span><strong>${project.outcome}</strong></article>
      <article><span>TECHNICAL FOCUS</span><div class="detail-tags">${project.tags.map(tag => `<em>${tag}</em>`).join('')}</div></article>
    </section>
    <section class="detail-narrative">
      <p class="detail-meta">PROJECT DESCRIPTION / CASE STUDY</p>
      <h2>From problem to working workflow.</h2>
      <div class="detail-case-blocks">
        ${project.problem ? `<div><h3>Problem Statement</h3><p>${project.problem}</p></div>` : ''}
        ${project.solution ? `<div><h3>Proposed Solution</h3><p>${project.solution}</p></div>` : ''}
        ${project.contributions ? `<div><h3>My Role &amp; Contributions</h3><p>${project.contributions}</p></div>` : ''}
        ${[['System Architecture', project.architecture], ['Technical Implementation', project.implementation], ['Evaluation', project.evaluation], ['Limitations', project.limitations]].filter(([, content]) => content).map(([title, content]) => `<div><h3>${title}</h3><p>${escape(content)}</p></div>`).join('')}
      </div>
    </section>
    ${galleryHTML}
    <nav class="project-pagination" aria-label="Adjacent projects"><a href="../${previous.slug}/"><small>Previous project</small><strong>${previous.title}</strong></a><a href="../${next.slug}/"><small>Next project</small><strong>${next.title}</strong></a></nav>
    <dialog class="image-dialog"><button type="button" aria-label="Close expanded image">Close</button><img src="../../${project.cover}" alt="${project.alt}"></dialog>`;
  const dialog = mount.querySelector('.image-dialog');
  const expanded = dialog.querySelector('img');
  mount.querySelectorAll('.detail-cover, .detail-gallery-image').forEach(button => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      expanded.src = image.src;
      expanded.alt = image.alt;
      dialog.showModal();
    });
  });
  dialog.querySelector('button')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
