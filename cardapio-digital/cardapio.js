const filterContainer = document.getElementById('filtros');
const searchInput = document.getElementById('busca');
const menuContainer = document.getElementById('produtos');
const countMessage = document.getElementById('contagem');
const emptyMessage = document.getElementById('sem-resultados');
const errorMessage = document.getElementById('erro');
const priceFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let catalog;
let selectedCategory = 'Todas';
let revertMenuMotion;

function createFilter(name, count) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'filter-chip';
  button.dataset.category = name;
  button.setAttribute('aria-pressed', String(name === selectedCategory));
  button.append(document.createTextNode(name));

  const total = document.createElement('span');
  total.className = 'filter-count';
  total.textContent = String(count);
  button.append(total);
  return button;
}

function renderFilters() {
  const filters = [createFilter('Todas', catalog.products.length)];
  for (const category of catalog.categories) {
    const count = catalog.products.filter(product => product.category === category.name).length;
    filters.push(createFilter(category.name, count));
  }
  const gsap = window.gsap;
  for (const button of filters) {
    if (!gsap) continue;
    const move = y => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.to(button, { y, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
    };
    button.addEventListener('pointerenter', () => move(-2));
    button.addEventListener('pointerleave', () => move(0));
    button.addEventListener('focus', () => move(-2));
    button.addEventListener('blur', () => move(0));
  }
  filterContainer.replaceChildren(...filters);
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = `product-card${product.image ? '' : ' product-card--no-photo'}`;

  if (product.image) {
    const figure = document.createElement('figure');
    figure.className = 'product-photo';
    const image = document.createElement('img');
    image.src = product.image;
    image.alt = `Foto de ${product.name}`;
    image.width = 480;
    image.height = 480;
    image.loading = 'lazy';
    image.decoding = 'async';
    figure.append(image);
    card.append(figure);
  }

  const copy = document.createElement('div');
  copy.className = 'product-copy';

  const title = document.createElement('h3');
  title.textContent = product.name;
  copy.append(title);

  if (product.description) {
    const description = document.createElement('p');
    description.className = 'product-description';
    description.textContent = product.description;
    copy.append(description);
  }

  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = priceFormat.format(product.price);
  copy.append(price);
  card.append(copy);
  return card;
}

function renderMenu() {
  const query = searchInput.value.trim().toLocaleLowerCase('pt-BR');
  const visibleProducts = catalog.products.filter(product => {
    const matchesCategory = selectedCategory === 'Todas' || product.category === selectedCategory;
    const searchableText = `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase('pt-BR');
    return matchesCategory && searchableText.includes(query);
  });

  const sections = [];
  for (const category of catalog.categories) {
    const products = visibleProducts.filter(product => product.category === category.name);
    if (!products.length) continue;

    const section = document.createElement('section');
    section.className = 'menu-category';
    section.setAttribute('aria-labelledby', `categoria-${category.id}`);

    const heading = document.createElement('div');
    heading.className = 'category-heading';
    const title = document.createElement('h2');
    title.id = `categoria-${category.id}`;
    title.textContent = category.name;
    const itemCount = document.createElement('p');
    itemCount.textContent = `${products.length} ${products.length === 1 ? 'item' : 'itens'}`;
    heading.append(title, itemCount);

    const grid = document.createElement('div');
    grid.className = 'product-grid';
    for (const product of products) grid.append(createProductCard(product));
    section.append(heading, grid);
    sections.push(section);
  }

  menuContainer.replaceChildren(...sections);
  countMessage.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'item' : 'itens'} no cardápio`;
  emptyMessage.hidden = visibleProducts.length > 0;
  for (const button of filterContainer.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === selectedCategory));
  }
}

function setupMenuMotion() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const context = gsap.context(() => {
      menuContainer.querySelectorAll('.category-heading').forEach(heading => {
        gsap.from(heading, {
          y: 14,
          autoAlpha: 0,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: { trigger: heading, start: 'top 90%', once: true }
        });
      });

      ScrollTrigger.batch(menuContainer.querySelectorAll('.product-card'), {
        start: 'top 88%',
        interval: 0.12,
        batchMax: 3,
        once: true,
        onEnter: cards => gsap.from(cards, {
          y: 14,
          autoAlpha: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.out',
          overwrite: 'auto'
        })
      });
    }, menuContainer);

    return () => context.revert();
  });
  return () => motion.revert();
}

function clearMenuMotion() {
  if (!revertMenuMotion) return;
  revertMenuMotion();
  revertMenuMotion = undefined;
}

filterContainer.addEventListener('click', event => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  clearMenuMotion();
  selectedCategory = button.dataset.category;
  renderMenu();
});
searchInput.addEventListener('input', () => {
  clearMenuMotion();
  renderMenu();
});

async function loadCatalog() {
  try {
    const response = await fetch('../cardapio.json');
    if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}`);
    catalog = await response.json();
    if (!Array.isArray(catalog.categories) || !Array.isArray(catalog.products)) {
      throw new Error('Catalog data has an unexpected format');
    }
    renderFilters();
    renderMenu();
    revertMenuMotion = setupMenuMotion();
    menuContainer.setAttribute('aria-busy', 'false');
  } catch (error) {
    console.error('Não foi possível carregar o cardápio digital.', error);
    errorMessage.textContent = 'Não foi possível carregar o cardápio agora. Tente novamente mais tarde.';
    errorMessage.hidden = false;
    menuContainer.setAttribute('aria-busy', 'false');
  }
}

loadCatalog();
