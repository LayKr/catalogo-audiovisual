'use strict';

const STORAGE_KEY = 'cineArchivo.webDemo.v1';
const SESSION_KEY = 'cineArchivo.webDemo.session';
const PAGE_SIZE = 6;

const seedData = {
  categories: [
    { id: 'c1', name: 'Ciencia ficción', minimumAge: 12 },
    { id: 'c2', name: 'Drama', minimumAge: 12 },
    { id: 'c3', name: 'Romance', minimumAge: 14 },
    { id: 'c4', name: 'Aventura', minimumAge: 10 }
  ],
  movies: [
    { id: 'm1', name: 'Viaje Estelar', categoryId: 'c1', releaseDate: '2026-09-18', description: 'Una tripulación explora un sistema desconocido y redefine su destino.' },
    { id: 'm2', name: 'Horizonte Azul', categoryId: 'c2', releaseDate: '2026-06-07', description: 'Una familia reconstruye su historia junto al mar.' },
    { id: 'm3', name: 'La Última Estación', categoryId: 'c3', releaseDate: '2026-03-22', description: 'Dos desconocidos coinciden durante una noche decisiva.' },
    { id: 'm4', name: 'Rutas del Sur', categoryId: 'c4', releaseDate: '2025-12-12', description: 'Un viaje por paisajes remotos transforma a un grupo de amigos.' },
    { id: 'm5', name: 'Código Aurora', categoryId: 'c1', releaseDate: '2025-10-04', description: 'Una señal imposible obliga a una científica a cuestionar su investigación.' },
    { id: 'm6', name: 'El Jardín de Sal', categoryId: 'c2', releaseDate: '2025-08-16', description: 'Una comunidad costera protege su memoria frente a una decisión inesperada.' },
    { id: 'm7', name: 'Cartas de Invierno', categoryId: 'c3', releaseDate: '2025-07-02', description: 'Cartas perdidas reúnen dos historias separadas por décadas.' },
    { id: 'm8', name: 'La Brújula Roja', categoryId: 'c4', releaseDate: '2025-04-21', description: 'Una expedición sigue un mapa que cambia con cada amanecer.' },
    { id: 'm9', name: 'Órbita Cero', categoryId: 'c1', releaseDate: '2024-11-09', description: 'La última estación orbital debe elegir entre regresar o descubrir.' },
    { id: 'm10', name: 'Marea Adentro', categoryId: 'c2', releaseDate: '2024-05-30', description: 'Un pescador vuelve a su isla para reparar vínculos familiares.' }
  ]
};

const cloneSeed = () => JSON.parse(JSON.stringify(seedData));
const uid = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function readData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(parsed?.movies) && Array.isArray(parsed?.categories)) return parsed;
  } catch (error) {
    console.warn('No fue posible leer la demostración guardada.', error);
  }
  const initial = cloneSeed();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

let data = readData();
const state = {
  authenticated: sessionStorage.getItem(SESSION_KEY) === 'true',
  view: 'catalog',
  selectedId: null,
  editingId: null,
  query: '',
  categoryId: '',
  page: 1,
  notice: ''
};
let pendingDelete = null;

const app = document.querySelector('#app');
const nav = document.querySelector('#main-nav');
const logoutButton = document.querySelector('#logout-button');
const dialog = document.querySelector('#delete-dialog');
const deleteMessage = document.querySelector('#delete-message');
const announcer = document.querySelector('#announcer');

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function announce(message) {
  announcer.textContent = '';
  window.setTimeout(() => { announcer.textContent = message; }, 40);
}

function categoryFor(movie) {
  return data.categories.find((category) => category.id === movie.categoryId) || { name: 'Sin categoría', minimumAge: 0 };
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function poster(movie, extraClass = '') {
  return `<div class="poster-placeholder ${extraClass}" aria-hidden="true"><span>${escapeHtml(movie.name.slice(0, 1).toUpperCase())}</span><small>Ciné Archivo</small></div>`;
}

function loginView() {
  return `
    <section class="login-layout" aria-labelledby="vista-titulo">
      <div class="login-pitch">
        <p class="eyebrow">Archivo personal · Demo académica</p>
        <h1 id="vista-titulo" tabindex="-1">Tu cine.<br>Bien organizado.</h1>
        <p>Prueba el flujo completo sin crear una cuenta. Ningún dato sale de tu navegador.</p>
        <div class="film-strip" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      </div>
      <article class="login-card">
        <header><p class="eyebrow">Acceso simulado</p><h2>Iniciar demostración</h2></header>
        <form id="login-form" action="#" method="post" aria-labelledby="login-heading">
          <span id="login-heading" class="visually-hidden">Formulario de acceso simulado</span>
          <div class="field"><label for="username">Usuario de demostración</label><input id="username" name="username" autocomplete="username" autocorrect="off" autocapitalize="none" spellcheck="false" value="profesor" required></div>
          <div class="field"><label for="password">Contraseña ficticia</label><input id="password" name="password" type="password" autocomplete="current-password" value="demostracion" required></div>
          <button class="button-primary button-block" type="submit">Ingresar al catálogo</button>
        </form>
        <p class="security-note">Los valores son ficticios y solo validan que los campos no estén vacíos.</p>
      </article>
    </section>`;
}

function filteredMovies() {
  const query = state.query.trim().toLocaleLowerCase('es');
  return data.movies.filter((movie) => {
    const matchesText = !query || `${movie.name} ${movie.description}`.toLocaleLowerCase('es').includes(query);
    return matchesText && (!state.categoryId || movie.categoryId === state.categoryId);
  });
}

function movieCard(movie) {
  const category = categoryFor(movie);
  return `
    <li><article class="movie-card">
      <div class="poster-frame">${poster(movie)}</div>
      <div class="card-content">
        <p class="card-meta"><span>${escapeHtml(category.name)}</span><time datetime="${movie.releaseDate}">${escapeHtml(movie.releaseDate.slice(0, 4))}</time></p>
        <h2>${escapeHtml(movie.name)}</h2>
        <p class="card-description">${escapeHtml(movie.description)}</p>
        <footer class="card-actions">
          <button type="button" data-action="detail" data-id="${movie.id}">Ver ficha <span aria-hidden="true">→</span></button>
          <button type="button" data-action="edit-movie" data-id="${movie.id}" aria-label="Editar ${escapeHtml(movie.name)}">Editar</button>
          <button class="danger-link" type="button" data-action="delete-movie" data-id="${movie.id}" aria-label="Eliminar ${escapeHtml(movie.name)}">Eliminar</button>
        </footer>
      </div>
    </article></li>`;
}

function catalogView() {
  const matches = filteredMovies();
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  state.page = Math.min(state.page, pageCount);
  const visible = matches.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
  return `
    <section class="hero" aria-labelledby="vista-titulo">
      <div><p class="eyebrow">Colección local</p><h1 id="vista-titulo" tabindex="-1">Historias para volver a mirar.</h1><p class="hero-copy">Explora, filtra y administra este archivo audiovisual de demostración.</p></div>
      <dl class="hero-stat"><dt>Películas</dt><dd>${String(data.movies.length).padStart(2, '0')}</dd></dl>
    </section>
    <section class="catalog-toolbar" aria-labelledby="catalog-title">
      ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}
      <div class="section-heading"><div><p class="eyebrow">Biblioteca</p><h2 id="catalog-title">Tu catálogo</h2></div><button class="button-primary" type="button" data-action="new-movie">＋ Nueva película</button></div>
      <search><form id="filter-form" class="filters" action="#" method="get" aria-label="Filtrar catálogo">
        <div class="field"><label for="search">Buscar película</label><input id="search" name="q" type="search" value="${escapeHtml(state.query)}" placeholder="Título o descripción" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"></div>
        <div class="field"><label for="category-filter">Categoría</label><select id="category-filter" name="category"><option value="">Todas las categorías</option>${data.categories.map((category) => `<option value="${category.id}" ${state.categoryId === category.id ? 'selected' : ''}>${escapeHtml(category.name)}</option>`).join('')}</select></div>
        <button class="button-secondary" type="submit">Aplicar filtros</button>
      </form></search>
    </section>
    <ul id="movie-results" class="movie-grid" role="list">${visible.length ? visible.map(movieCard).join('') : '<li class="empty-state"><h2>Sin coincidencias</h2><p>Prueba otro texto o elimina los filtros.</p><button class="button-secondary" type="button" data-action="clear-filters">Ver todo el catálogo</button></li>'}</ul>
    <nav class="pagination" aria-label="Paginación"><div><button type="button" data-action="page" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>← Anterior</button></div><strong>Página ${state.page} <span>de ${pageCount}</span></strong><div><button type="button" data-action="page" data-page="${state.page + 1}" ${state.page === pageCount ? 'disabled' : ''}>Siguiente →</button></div></nav>`;
}

function detailView() {
  const movie = data.movies.find((item) => item.id === state.selectedId);
  if (!movie) { state.view = 'catalog'; return catalogView(); }
  const category = categoryFor(movie);
  return `
    <button class="back-button" type="button" data-action="go" data-view="catalog">← Volver al catálogo</button>
    <article class="detail-layout">
      <div class="detail-poster">${poster(movie)}</div>
      <div class="detail-copy"><p class="eyebrow">${escapeHtml(category.name)} · ${category.minimumAge}+</p><h1 id="vista-titulo" tabindex="-1">${escapeHtml(movie.name)}</h1><p class="release"><span>Fecha de estreno</span><time datetime="${movie.releaseDate}">${formatDate(movie.releaseDate)}</time></p><div class="synopsis"><h2>Sinopsis</h2><p>${escapeHtml(movie.description)}</p></div><div class="action-row"><button class="button-primary" type="button" data-action="edit-movie" data-id="${movie.id}">Editar película</button><button class="button-danger-quiet" type="button" data-action="delete-movie" data-id="${movie.id}">Eliminar</button></div></div>
    </article>`;
}

function movieFormView() {
  const movie = data.movies.find((item) => item.id === state.editingId);
  const editing = Boolean(movie);
  return `
    <button class="back-button" type="button" data-action="go" data-view="${editing ? 'detail' : 'catalog'}">← Volver</button>
    <section class="form-layout">
      <header><p class="eyebrow">Gestión del catálogo</p><h1 id="vista-titulo" tabindex="-1">${editing ? 'Editar película' : 'Nueva película'}</h1><p>Los cambios se guardarán únicamente en este navegador.</p></header>
      <form id="movie-form" class="editor-form" action="#" method="post">
        <div class="field"><label for="movie-name">Nombre</label><input id="movie-name" name="name" value="${escapeHtml(movie?.name || '')}" maxlength="100" required autofocus></div>
        <div class="field"><label for="movie-category">Categoría</label><select id="movie-category" name="categoryId" required><option value="">Selecciona una categoría</option>${data.categories.map((category) => `<option value="${category.id}" ${movie?.categoryId === category.id ? 'selected' : ''}>${escapeHtml(category.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="release-date">Fecha de estreno</label><input id="release-date" name="releaseDate" type="date" value="${movie?.releaseDate || ''}" required></div>
        <div class="field"><label for="description">Sinopsis</label><textarea id="description" name="description" maxlength="500" required>${escapeHtml(movie?.description || '')}</textarea></div>
        <div class="form-actions"><button class="button-primary" type="submit">${editing ? 'Guardar cambios' : 'Crear película'}</button><button class="button-secondary" type="button" data-action="go" data-view="${editing ? 'detail' : 'catalog'}">Cancelar</button></div>
      </form>
    </section>`;
}

function categoriesView() {
  return `
    <section class="page-intro"><div><p class="eyebrow">Organización</p><h1 id="vista-titulo" tabindex="-1">Categorías</h1><p>Ordena la colección y define su clasificación por edad.</p></div><button class="button-primary" type="button" data-action="new-category">＋ Nueva categoría</button></section>
    ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}
    <ul class="category-grid" role="list">${data.categories.map((category) => {
      const count = data.movies.filter((movie) => movie.categoryId === category.id).length;
      return `<li><article class="category-card"><div class="category-icon" aria-hidden="true">${escapeHtml(category.name.slice(0, 1).toUpperCase())}</div><div><p class="eyebrow">Clasificación ${category.minimumAge}+</p><h2>${escapeHtml(category.name)}</h2><p>${count} ${count === 1 ? 'película asociada' : 'películas asociadas'}.</p></div><footer><button type="button" data-action="edit-category" data-id="${category.id}" aria-label="Editar categoría ${escapeHtml(category.name)}">Editar</button><button class="danger-link" type="button" data-action="delete-category" data-id="${category.id}" aria-label="Eliminar categoría ${escapeHtml(category.name)}">Eliminar</button></footer></article></li>`;
    }).join('')}</ul>
    <div class="action-row"><button class="button-secondary" type="button" data-action="reset">Restablecer datos ficticios</button></div>`;
}

function categoryFormView() {
  const category = data.categories.find((item) => item.id === state.editingId);
  const editing = Boolean(category);
  return `
    <button class="back-button" type="button" data-action="go" data-view="categories">← Volver</button>
    <section class="form-layout"><header><p class="eyebrow">Organización</p><h1 id="vista-titulo" tabindex="-1">${editing ? 'Editar categoría' : 'Nueva categoría'}</h1><p>La clasificación se mostrará en todas las películas asociadas.</p></header>
      <form id="category-form" class="editor-form" action="#" method="post">
        <div class="field"><label for="category-name">Nombre</label><input id="category-name" name="name" value="${escapeHtml(category?.name || '')}" maxlength="60" required autofocus></div>
        <div class="field"><label for="minimum-age">Edad mínima</label><input id="minimum-age" name="minimumAge" type="text" inputmode="numeric" pattern="(?:[0-9]|1[0-8])" value="${category?.minimumAge ?? 0}" aria-describedby="age-help" required><span id="age-help" class="field-help">Número entre 0 y 18.</span></div>
        <div class="form-actions"><button class="button-primary" type="submit">${editing ? 'Guardar cambios' : 'Crear categoría'}</button><button class="button-secondary" type="button" data-action="go" data-view="categories">Cancelar</button></div>
      </form>
    </section>`;
}

function render({ focusTitle = false } = {}) {
  nav.hidden = !state.authenticated;
  logoutButton.hidden = !state.authenticated;
  if (!state.authenticated) {
    app.innerHTML = loginView();
  } else {
    const views = { catalog: catalogView, detail: detailView, 'movie-form': movieFormView, categories: categoriesView, 'category-form': categoryFormView };
    app.innerHTML = (views[state.view] || catalogView)();
  }
  for (const button of nav.querySelectorAll('[data-view]')) {
    const active = button.dataset.view === state.view || (button.dataset.view === 'catalog' && ['detail', 'movie-form'].includes(state.view));
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  }
  const title = document.querySelector('#vista-titulo')?.textContent || 'Demostración web';
  document.title = `${title} | Ciné Archivo`;
  if (focusTitle) {
    document.querySelector('#vista-titulo')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function go(view) {
  state.view = view;
  state.notice = '';
  render({ focusTitle: true });
}

function openDelete(kind, id) {
  const item = kind === 'movie' ? data.movies.find((movie) => movie.id === id) : data.categories.find((category) => category.id === id);
  if (!item) return;
  if (kind === 'category' && data.movies.some((movie) => movie.categoryId === id)) {
    state.notice = 'No se puede eliminar una categoría que tiene películas asociadas.';
    render();
    announce(state.notice);
    return;
  }
  pendingDelete = { kind, id };
  deleteMessage.textContent = `¿Eliminar “${item.name}”? Esta acción modifica solamente los datos locales de la demostración.`;
  dialog.showModal();
}

app.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, id, view } = control.dataset;
  if (action === 'go') go(view);
  if (action === 'detail') { state.selectedId = id; go('detail'); }
  if (action === 'new-movie') { state.editingId = null; go('movie-form'); }
  if (action === 'edit-movie') { state.selectedId = id; state.editingId = id; go('movie-form'); }
  if (action === 'delete-movie') openDelete('movie', id);
  if (action === 'new-category') { state.editingId = null; go('category-form'); }
  if (action === 'edit-category') { state.editingId = id; go('category-form'); }
  if (action === 'delete-category') openDelete('category', id);
  if (action === 'clear-filters') { state.query = ''; state.categoryId = ''; state.page = 1; render(); }
  if (action === 'page') { state.page = Number(control.dataset.page); render(); document.querySelector('#movie-results')?.scrollIntoView({ behavior: 'smooth' }); }
  if (action === 'reset') {
    data = cloneSeed();
    saveData();
    state.notice = 'Datos ficticios restablecidos.';
    render();
    announce(state.notice);
  }
});

document.body.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  if (control.dataset.action === 'go' && !app.contains(control)) {
    go(control.dataset.view);
    return;
  }
  if (control.dataset.action !== 'logout') return;
  sessionStorage.removeItem(SESSION_KEY);
  state.authenticated = false;
  state.view = 'catalog';
  render({ focusTitle: true });
  announce('Sesión simulada cerrada.');
});

app.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return;
  state.query = event.target.value;
  state.page = 1;
  render();
  document.querySelector('#search')?.focus();
  document.querySelector('#search')?.setSelectionRange(state.query.length, state.query.length);
});

app.addEventListener('change', (event) => {
  if (event.target.id !== 'category-filter') return;
  state.categoryId = event.target.value;
  state.page = 1;
  render();
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (!form.checkValidity()) { form.reportValidity(); return; }
  const values = Object.fromEntries(new FormData(form));

  if (form.id === 'login-form') {
    sessionStorage.setItem(SESSION_KEY, 'true');
    state.authenticated = true;
    go('catalog');
    announce('Sesión de demostración iniciada.');
  }
  if (form.id === 'filter-form') document.querySelector('#movie-results')?.scrollIntoView({ behavior: 'smooth' });
  if (form.id === 'movie-form') {
    if (state.editingId) {
      const movie = data.movies.find((item) => item.id === state.editingId);
      Object.assign(movie, values);
      state.selectedId = movie.id;
      state.notice = 'Película actualizada en el almacenamiento local.';
    } else {
      const movie = { id: uid('movie'), ...values };
      data.movies.unshift(movie);
      state.selectedId = movie.id;
      state.notice = 'Película creada en el almacenamiento local.';
    }
    saveData();
    state.page = 1;
    state.view = 'catalog';
    render({ focusTitle: true });
    announce(state.notice);
  }
  if (form.id === 'category-form') {
    const normalizedName = values.name.trim();
    const duplicate = data.categories.some((category) => category.id !== state.editingId && category.name.toLocaleLowerCase('es') === normalizedName.toLocaleLowerCase('es'));
    if (duplicate) {
      const input = form.elements.name;
      input.setCustomValidity('Ya existe una categoría con este nombre.');
      input.reportValidity();
      return;
    }
    const categoryValues = { name: normalizedName, minimumAge: Number(values.minimumAge) };
    if (state.editingId) Object.assign(data.categories.find((item) => item.id === state.editingId), categoryValues);
    else data.categories.push({ id: uid('category'), ...categoryValues });
    saveData();
    state.notice = state.editingId ? 'Categoría actualizada en el almacenamiento local.' : 'Categoría creada en el almacenamiento local.';
    state.view = 'categories';
    render({ focusTitle: true });
    announce(state.notice);
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'category-name') event.target.setCustomValidity('');
});

dialog.addEventListener('close', () => {
  const confirmed = dialog.returnValue === 'delete';
  dialog.returnValue = '';
  if (!confirmed || !pendingDelete) { pendingDelete = null; return; }
  if (pendingDelete.kind === 'movie') {
    data.movies = data.movies.filter((movie) => movie.id !== pendingDelete.id);
    state.view = 'catalog';
    state.notice = 'Película eliminada del almacenamiento local.';
  } else {
    data.categories = data.categories.filter((category) => category.id !== pendingDelete.id);
    state.view = 'categories';
    state.notice = 'Categoría eliminada del almacenamiento local.';
  }
  pendingDelete = null;
  saveData();
  render({ focusTitle: true });
  announce(state.notice);
});

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => { pressedOutside = outside(event); });
  dialog.addEventListener('pointerup', (event) => { if (pressedOutside && outside(event)) dialog.close(); });
}

render();
