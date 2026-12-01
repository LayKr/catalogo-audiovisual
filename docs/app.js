'use strict';

const films = [
  { name: 'Viaje Estelar', category: 'Ciencia ficción', age: '12+', date: '18/09/2026', isoDate: '2026-09-18', description: 'Una tripulación explora un sistema desconocido y redefine su destino.', initial: 'V', tone: '' },
  { name: 'Horizonte Azul', category: 'Drama', age: '12+', date: '07/06/2026', isoDate: '2026-06-07', description: 'Una familia reconstruye su historia junto al mar.', initial: 'H', tone: 'sea' },
  { name: 'La Última Estación', category: 'Romance', age: '14+', date: '22/03/2026', isoDate: '2026-03-22', description: 'Dos desconocidos coinciden durante una noche decisiva.', initial: 'L', tone: 'rail' }
];

const categories = [
  { name: 'Ciencia ficción', initial: 'C', count: 24, age: 12 },
  { name: 'Drama', initial: 'D', count: 20, age: 12 },
  { name: 'Romance', initial: 'R', count: 16, age: 14 },
  { name: 'Aventura', initial: 'A', count: 12, age: 10 }
];

const state = {
  screen: 'login',
  selected: 0,
  formKind: 'movie',
  formMode: 'new',
  query: '',
  category: 'Todas',
  notice: ''
};

const app = document.querySelector('#app');
const dialog = document.querySelector('#delete-dialog');
const announcer = document.querySelector('#announcer');

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character]);

function announce(message) {
  announcer.textContent = '';
  window.setTimeout(() => { announcer.textContent = message; }, 40);
}

function header() {
  return `
    <header class="app-header">
      <div class="status-row" aria-hidden="true"><span>9:41</span><span>•••</span></div>
      <div class="brand-row"><span class="brand-dot" aria-hidden="true"></span><span>Ciné Archivo</span></div>
    </header>`;
}

function navigation() {
  const items = [
    ['catalog', '▦', 'Catálogo'],
    ['categories', '▤', 'Categorías'],
    ['profile', '○', 'Cuenta']
  ];
  return `
    <nav class="bottom-nav" aria-label="Navegación principal">
      ${items.map(([screen, icon, label]) => `
        <button class="nav-button ${state.screen === screen || (screen === 'catalog' && ['detail', 'form'].includes(state.screen)) ? 'active' : ''}"
          type="button" data-action="go" data-screen="${screen}" ${state.screen === screen ? 'aria-current="page"' : ''}>
          <span aria-hidden="true">${icon}</span>${label}
        </button>`).join('')}
    </nav>`;
}

function poster(movie, extraClass = '') {
  return `<div class="poster ${movie.tone} ${extraClass}" aria-hidden="true">${escapeHtml(movie.initial)}</div>`;
}

function loginScreen() {
  return `
    <main class="login-main">
      <div class="brand-mark" aria-hidden="true">C</div>
      <div class="login-copy">
        <p class="eyebrow">Archivo personal</p>
        <h1 id="main-title" tabindex="-1">Tu cine.<br>Bien organizado.</h1>
        <p>Gestiona tu colección desde cualquier lugar.</p>
      </div>
      <form id="login-form" class="panel login-panel" action="#" method="post">
        <h2>Iniciar sesión</h2>
        <div class="field">
          <label for="username">Usuario</label>
          <input id="username" name="username" autocomplete="username" autocorrect="off" autocapitalize="none" spellcheck="false" value="Usuario de demostración" required>
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" name="password" type="password" autocomplete="current-password" value="demostracion" required>
        </div>
        <button class="btn btn-block" type="submit">Ingresar al catálogo <span aria-hidden="true">→</span></button>
      </form>
    </main>`;
}

function movieCards() {
  const matches = films
    .map((movie, index) => ({ movie, index }))
    .filter(({ movie }) =>
      (state.category === 'Todas' || movie.category === state.category) &&
      movie.name.toLocaleLowerCase('es').includes(state.query.toLocaleLowerCase('es'))
    );

  if (!matches.length) return '<p>No hay películas que coincidan con la búsqueda.</p>';

  return matches.map(({ movie, index }) => `
    <button class="movie-card" type="button" data-action="open-movie" data-index="${index}" aria-label="Ver ficha de ${escapeHtml(movie.name)}">
      ${poster(movie)}
      <span class="movie-copy">
        <span class="eyebrow">${escapeHtml(movie.category)}</span>
        <h2>${escapeHtml(movie.name)}</h2>
        <p>${movie.date} · ${movie.age}</p>
        <strong>Ver ficha <span aria-hidden="true">→</span></strong>
      </span>
    </button>`).join('');
}

function catalogScreen() {
  return `
    <main>
      <section class="hero" aria-labelledby="main-title">
        <p class="eyebrow">Biblioteca digital</p>
        <h1 id="main-title" tabindex="-1">Explora tu catálogo</h1>
        <p>Películas y categorías en un solo lugar.</p>
      </section>
      ${state.notice ? `<div class="notice" role="status">${escapeHtml(state.notice)}</div>` : ''}
      <search>
        <form id="filter-form" class="search-form" action="#" method="get" aria-label="Filtrar catálogo">
          <div class="field">
            <label for="search">Buscar película</label>
            <input id="search" name="q" type="search" value="${escapeHtml(state.query)}" placeholder="Escribe un título…" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">
          </div>
          <div class="field">
            <label for="category-filter">Categoría</label>
            <select id="category-filter" name="category">
              ${['Todas', ...categories.map(({ name }) => name)].map((name) => `<option ${name === state.category ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
            </select>
          </div>
        </form>
      </search>
      <button class="btn btn-block" type="button" data-action="edit" data-kind="movie" data-mode="new">＋ Nueva película</button>
      <section id="movie-results" class="movie-list" aria-label="Películas">
        ${movieCards()}
      </section>
    </main>`;
}

function detailScreen() {
  const movie = films[state.selected];
  return `
    <main>
      ${poster(movie, 'detail-poster')}
      <span class="chip">${escapeHtml(movie.category)}</span>
      <h1 id="main-title" class="detail-title" tabindex="-1">${escapeHtml(movie.name)}</h1>
      <p class="detail-meta">${movie.date} · ${movie.age}</p>
      <div class="divider"></div>
      <section class="synopsis" aria-labelledby="synopsis-title">
        <h2 id="synopsis-title">Sinopsis</h2>
        <p>${escapeHtml(movie.description)}</p>
      </section>
      <div class="detail-actions">
        <button class="btn" type="button" data-action="edit" data-kind="movie" data-mode="edit">Editar película</button>
        <button class="btn btn-secondary" type="button" data-action="delete">Eliminar</button>
      </div>
    </main>`;
}

function formScreen() {
  const isMovie = state.formKind === 'movie';
  const isEdit = state.formMode === 'edit';
  const movie = films[state.selected];
  const category = categories[state.selected] || categories[0];
  const title = `${isEdit ? 'Editar' : 'Nueva'} ${isMovie ? 'película' : 'categoría'}`;

  return `
    <main class="form-view">
      <div class="page-intro">
        <p class="eyebrow">Gestión del catálogo</p>
        <h1 id="main-title" tabindex="-1">${title}</h1>
        <p>${isEdit ? 'Modifica la información de la ficha.' : 'Completa la información de la nueva ficha.'}</p>
      </div>
      <form id="edit-form" action="#" method="post">
        <div class="field">
          <label for="name">Nombre</label>
          <input id="name" name="name" value="${isEdit ? escapeHtml(isMovie ? movie.name : category.name) : ''}" required>
        </div>
        ${isMovie ? `
          <div class="field">
            <label for="movie-category">Categoría</label>
            <select id="movie-category" name="category" required>
              ${categories.map(({ name }) => `<option ${isEdit && name === movie.category ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="release-date">Fecha de estreno</label>
              <input id="release-date" name="release_date" type="date" value="${isEdit ? movie.isoDate : ''}" required>
            </div>
            <div class="field">
              <label for="minimum-age">Edad</label>
              <input id="minimum-age" name="minimum_age" type="text" inputmode="numeric" value="${isEdit ? movie.age : ''}" placeholder="12+" required>
            </div>
          </div>
          <div class="field">
            <label for="description">Sinopsis</label>
            <textarea id="description" name="description" required>${isEdit ? escapeHtml(movie.description) : ''}</textarea>
          </div>
        ` : `
          <div class="field">
            <label for="minimum-age">Edad mínima</label>
            <input id="minimum-age" name="minimum_age" type="number" min="0" max="18" inputmode="numeric" value="${isEdit ? category.age : 0}" required>
          </div>
        `}
        <div class="form-actions">
          <button class="btn btn-secondary" type="button" data-action="cancel-form">Cancelar</button>
          <button class="btn" type="submit">${isEdit ? 'Guardar cambios' : 'Crear ficha'}</button>
        </div>
      </form>
    </main>`;
}

function categoriesScreen() {
  return `
    <main>
      <div class="page-intro">
        <p class="eyebrow">Organización</p>
        <h1 id="main-title" tabindex="-1">Categorías</h1>
        <p>Explora el catálogo por género.</p>
      </div>
      ${state.notice ? `<div class="notice" role="status">${escapeHtml(state.notice)}</div>` : ''}
      <section class="category-grid" aria-label="Categorías disponibles">
        ${categories.map((category, index) => `
          <article class="category-card">
            <div class="category-art" aria-hidden="true">${category.initial}</div>
            <div class="category-meta">
              <div>
                <h2>${escapeHtml(category.name)}</h2>
                <p>${category.count} películas</p>
              </div>
              <button class="btn btn-secondary btn-compact visually-hidden" type="button" data-action="edit-category" data-index="${index}">Editar ${escapeHtml(category.name)}</button>
            </div>
          </article>`).join('')}
      </section>
      <button class="btn btn-block" type="button" data-action="edit" data-kind="category" data-mode="new">＋ Nueva categoría</button>
    </main>`;
}

function profileScreen() {
  return `
    <main>
      <div class="page-intro">
        <p class="eyebrow">Perfil</p>
        <h1 id="main-title" tabindex="-1">Mi cuenta</h1>
        <p>Preferencias del prototipo.</p>
      </div>
      <article class="panel profile-card">
        <h2>Usuario de demostración</h2>
        <p>Rol visual: editor del catálogo.</p>
        <span class="chip">Modo prototipo</span>
      </article>
      <button class="btn btn-secondary btn-block" type="button" data-action="logout">Cerrar sesión</button>
    </main>`;
}

function render({ focusTitle = false } = {}) {
  let content = '';
  if (state.screen === 'login') content = loginScreen();
  if (state.screen === 'catalog') content = catalogScreen();
  if (state.screen === 'detail') content = detailScreen();
  if (state.screen === 'form') content = formScreen();
  if (state.screen === 'categories') content = categoriesScreen();
  if (state.screen === 'profile') content = profileScreen();

  app.innerHTML = `${header()}${content}${state.screen === 'login' ? '' : navigation()}`;
  document.title = `${document.querySelector('#main-title')?.textContent || 'Ciné Archivo'} · Ciné Archivo`;

  if (focusTitle) {
    document.querySelector('#main-title')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function go(screen) {
  state.screen = screen;
  state.notice = '';
  render({ focusTitle: true });
}

function openDeleteDialog() {
  const movie = films[state.selected];
  dialog.innerHTML = `
    <div class="dialog-icon" aria-hidden="true">!</div>
    <h1 id="delete-title">Confirmar eliminación</h1>
    <p>¿Eliminar “${escapeHtml(movie.name)}”?<br>Esta acción no se puede deshacer.</p>
    <form class="dialog-actions" method="dialog">
      <button class="btn btn-danger btn-block" value="delete" type="submit">Eliminar</button>
      <button class="btn btn-secondary btn-block" value="cancel" type="submit" autofocus>Cancelar</button>
    </form>`;
  dialog.showModal();
}

app.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;

  if (action === 'go') go(control.dataset.screen);
  if (action === 'open-movie') {
    state.selected = Number(control.dataset.index);
    go('detail');
  }
  if (action === 'edit') {
    state.formKind = control.dataset.kind;
    state.formMode = control.dataset.mode;
    state.screen = 'form';
    render({ focusTitle: true });
  }
  if (action === 'edit-category') {
    state.selected = Number(control.dataset.index);
    state.formKind = 'category';
    state.formMode = 'edit';
    state.screen = 'form';
    render({ focusTitle: true });
  }
  if (action === 'cancel-form') go(state.formKind === 'movie' && state.formMode === 'edit' ? 'detail' : state.formKind === 'movie' ? 'catalog' : 'categories');
  if (action === 'delete') openDeleteDialog();
  if (action === 'logout') {
    state.query = '';
    state.category = 'Todas';
    go('login');
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return;
  state.query = event.target.value;
  document.querySelector('#movie-results').innerHTML = movieCards();
});

app.addEventListener('change', (event) => {
  if (event.target.id !== 'category-filter') return;
  state.category = event.target.value;
  document.querySelector('#movie-results').innerHTML = movieCards();
});

app.addEventListener('submit', (event) => {
  event.preventDefault();

  if (event.target.id === 'login-form') {
    go('catalog');
    announce('Sesión de demostración iniciada.');
  }

  if (event.target.id === 'filter-form') {
    document.querySelector('#movie-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (event.target.id === 'edit-form') {
    const destination = state.formKind === 'movie' ? 'catalog' : 'categories';
    state.notice = 'Cambios simulados: el prototipo no modifica datos reales.';
    state.screen = destination;
    render({ focusTitle: true });
    announce(state.notice);
  }
});

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'delete') {
    state.screen = 'catalog';
    state.notice = 'Eliminación simulada: no se modificaron datos reales.';
    render({ focusTitle: true });
    announce(state.notice);
  }
  dialog.returnValue = '';
});

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => { pressedOutside = isOutside(event); });
  dialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && isOutside(event)) dialog.close();
  });
}

render();

