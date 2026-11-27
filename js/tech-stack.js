(() => {
  const grid = document.querySelector('#tech-stack-grid');
  const technologies = window.TECH_STACK;
  if (!grid || !Array.isArray(technologies)) return;
  const categories = [
    {id:'ai',label:'AI & Machine Learning',code:'MODEL / 01'},
    {id:'cloud',label:'Cloud & Infrastructure',code:'DEPLOY / 02'},
    {id:'data',label:'Data & Analytics',code:'SIGNAL / 03'},
    {id:'software',label:'Software Engineering',code:'BUILD / 04'}
  ];
  const createTechnology = (technology, index) => {
    const item = document.createElement('article');
    const tooltipId = `tech-tooltip-${technology.category}-${index}`;
    item.className = 'tech-item';
    item.tabIndex = 0;
    item.setAttribute('aria-describedby', tooltipId);
    item.style.setProperty('--tech-delay', `${Math.min(index * 45, 270)}ms`);
    item.innerHTML = `<span class="tech-logo"><img src="${technology.logo}" alt="" loading="lazy" decoding="async"></span><strong>${technology.name}</strong><span class="tech-tooltip" id="${tooltipId}" role="tooltip"><b>${technology.name}</b><span>${technology.application}</span><small>${technology.projects.join(' · ')}</small></span>`;
    return item;
  };
  categories.forEach((category, categoryIndex) => {
    const module = document.createElement('section');
    const categoryTechnologies = technologies.filter(technology => technology.category === category.id);
    module.className = `tech-module tech-module-${category.id} reveal`;
    module.dataset.techCategory = category.id;
    module.style.setProperty('--module-delay', `${categoryIndex * 70}ms`);
    module.innerHTML = `<header class="tech-module-head"><div><span>${category.code}</span><h3>${category.label}</h3></div><b>${String(categoryTechnologies.length).padStart(2,'0')} tools</b></header><div class="tech-list"></div>`;
    const list = module.querySelector('.tech-list');
    categoryTechnologies.forEach((technology, index) => list.appendChild(createTechnology(technology, index)));
    grid.appendChild(module);
  });
  const filterButtons = document.querySelectorAll('[data-tech-filter]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.techFilter;
    filterButtons.forEach(candidate => {
      const active = candidate === button;
      candidate.classList.toggle('active', active);
      candidate.setAttribute('aria-pressed', String(active));
    });
    grid.querySelectorAll('.tech-module').forEach(module => module.classList.toggle('tech-hidden', filter !== 'all' && module.dataset.techCategory !== filter));
  }));
})();
