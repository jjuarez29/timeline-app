/* ── Config ─────────────────────────────────────────────────── */
const API = 'https://TU-APP.onrender.com/api';  // ← cambia en producción
// Para desarrollo local: const API = 'http://localhost:3000/api';

/* ── Estado ─────────────────────────────────────────────────── */
let token       = localStorage.getItem('token') || null;
let usuario     = JSON.parse(localStorage.getItem('usuario') || 'null');
let temas       = [];
let temaActual  = null;
let eventos     = [];
let eventoSelIdx = -1;
let eventoEditId = null;
let temaEditId   = null;

/* ── Fetch con auth ─────────────────────────────────────────── */
async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {})
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error de red');
  return data;
}

/* ── Toast ──────────────────────────────────────────────────── */
function toast(msg, tipo = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${tipo}`;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

/* ── Auth ───────────────────────────────────────────────────── */
async function login() {
  const email    = document.getElementById('l-email').value.trim();
  const password = document.getElementById('l-pass').value;
  const errEl    = document.getElementById('login-error');
  errEl.textContent = '';
  try {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    guardarSesion(data);
    mostrarApp();
  } catch (e) {
    errEl.textContent = e.message;
  }
}

function guardarSesion({ token: t, usuario: u }) {
  token = t; usuario = u;
  localStorage.setItem('token', t);
  localStorage.setItem('usuario', JSON.stringify(u));
}

function logout() {
  token = null; usuario = null;
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  location.reload();
}

async function crearPrimerAdmin() {
  const nombre = document.getElementById('a-nombre').value.trim();
  const email  = document.getElementById('a-email').value.trim();
  const pass   = document.getElementById('a-pass').value;
  try {
    const data = await api('/auth/primer-admin', { method: 'POST', body: { nombre, email, password: pass } });
    guardarSesion(data);
    cerrarTodosModales();
    mostrarApp();
  } catch (e) {
    toast(e.message, 'error');
  }
}

function verPrimerAdmin() {
  document.getElementById('modal-admin').classList.remove('hidden');
}

/* ── Arranque ───────────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  if (token && usuario) {
    mostrarApp();
  }
  // Login con Enter
  document.getElementById('l-pass').addEventListener('keydown', e => {
    if (e.key === 'Enter') login();
  });
});

async function mostrarApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');

  // Mostrar info de usuario
  const ini = (usuario.nombre || 'U').charAt(0).toUpperCase();
  document.getElementById('user-avatar').textContent = ini;
  document.getElementById('user-name').textContent   = usuario.nombre;
  document.getElementById('user-rol').textContent    = usuario.rol;

  await cargarTemas();
  document.addEventListener('keydown', manejarTeclado);
}

/* ── Temas ──────────────────────────────────────────────────── */
async function cargarTemas() {
  try {
    temas = await api('/temas');
    renderizarSidebar();
  } catch (e) {
    toast('Error al cargar temas', 'error');
  }
}

function renderizarSidebar() {
  const el = document.getElementById('sidebar-temas');
  if (!temas.length) {
    el.innerHTML = `<p style="padding:1rem;font-size:.8rem;color:var(--text3)">Sin temas todavía.<br>Presiona <kbd>T</kbd> para crear uno.</p>`;
    return;
  }
  el.innerHTML = temas.map(t => `
    <div class="tema-item ${temaActual?._id === t._id ? 'active' : ''}"
         onclick="seleccionarTema('${t._id}')"
         data-id="${t._id}">
      <span class="tema-icono">${t.icono || '📁'}</span>
      <span class="tema-nombre">${esc(t.nombre)}</span>
      <span class="tema-edit" onclick="abrirModalTema(event,'${t._id}')">✎</span>
    </div>
  `).join('');
}

async function seleccionarTema(id) {
  temaActual = temas.find(t => t._id === id);
  eventoSelIdx = -1;
  renderizarSidebar();
  document.getElementById('main-empty').classList.add('hidden');
  document.getElementById('main-timeline').classList.remove('hidden');
  document.getElementById('timeline-title').textContent = temaActual.nombre;
  document.getElementById('timeline-desc').textContent  = temaActual.descripcion || '';
  await cargarEventos();
}

function abrirModalTema(e, id) {
  if (e && e.stopPropagation) e.stopPropagation();
  temaEditId = id || null;
  const modal = document.getElementById('modal-tema');
  document.getElementById('modal-tema-titulo').textContent = id ? 'Editar tema' : 'Nuevo tema';
  document.getElementById('btn-eliminar-tema').style.display = id ? 'inline-flex' : 'none';
  if (id) {
    const t = temas.find(x => x._id === id);
    document.getElementById('tema-nombre').value = t.nombre;
    document.getElementById('tema-color').value  = t.color || '#6366f1';
    document.getElementById('tema-icono').value  = t.icono || '';
    document.getElementById('tema-desc').value   = t.descripcion || '';
  } else {
    document.getElementById('tema-nombre').value = '';
    document.getElementById('tema-color').value  = '#c8a96e';
    document.getElementById('tema-icono').value  = '';
    document.getElementById('tema-desc').value   = '';
  }
  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('tema-nombre').focus(), 50);
}

async function guardarTema() {
  const nombre = document.getElementById('tema-nombre').value.trim();
  if (!nombre) { toast('El nombre es obligatorio', 'error'); return; }
  const body = {
    nombre,
    color:      document.getElementById('tema-color').value,
    icono:      document.getElementById('tema-icono').value || '📁',
    descripcion: document.getElementById('tema-desc').value.trim()
  };
  try {
    if (temaEditId) {
      await api(`/temas/${temaEditId}`, { method: 'PUT', body });
      toast('Tema actualizado');
    } else {
      body.orden = temas.length;
      await api('/temas', { method: 'POST', body });
      toast('Tema creado');
    }
    cerrarTodosModales();
    await cargarTemas();
    if (temaActual) await seleccionarTema(temaActual._id);
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function eliminarTemaActual() {
  if (!temaEditId) return;
  if (!confirm('¿Eliminar este tema? Los eventos no se borrarán.')) return;
  try {
    await api(`/temas/${temaEditId}`, { method: 'DELETE' });
    toast('Tema eliminado');
    cerrarTodosModales();
    if (temaActual?._id === temaEditId) {
      temaActual = null;
      document.getElementById('main-empty').classList.remove('hidden');
      document.getElementById('main-timeline').classList.add('hidden');
    }
    await cargarTemas();
  } catch (e) {
    toast(e.message, 'error');
  }
}

/* ── Eventos ─────────────────────────────────────────────────── */
async function cargarEventos() {
  if (!temaActual) return;
  try {
    eventos = await api(`/eventos?tema=${temaActual._id}`);
    renderizarTimeline();
  } catch (e) {
    toast('Error al cargar eventos', 'error');
  }
}

function renderizarTimeline() {
  const lista = document.getElementById('timeline-list');
  if (!eventos.length) {
    lista.innerHTML = `
      <div class="timeline-empty">
        <span>Sin eventos todavía</span>
        <span style="font-size:.78rem">Presiona <kbd>N</kbd> para agregar el primero</span>
      </div>`;
    return;
  }

  lista.innerHTML = eventos.map((ev, i) => {
    const fecha = new Date(ev.fecha);
    const fechaStr = fecha.toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });
    let linkHtml = '';
    if (ev.link) {
      const esYT = ev.tipoLink === 'youtube';
      linkHtml = `
        <a class="evento-link" href="${esc(ev.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
          <span class="link-badge ${esYT ? 'yt' : ''}">${esYT ? 'YouTube' : 'Web'}</span>
          ${esc(acortarUrl(ev.link))}
        </a>`;
    }
    return `
      <div class="evento-card ${i === eventoSelIdx ? 'selected' : ''}"
           tabindex="0" data-idx="${i}"
           onclick="seleccionarEvento(${i})"
           ondblclick="abrirModalEvento(${i})">
        <div class="evento-fecha-col">
          <span class="evento-fecha">${fechaStr}</span>
          ${ev.numero ? `<span class="evento-num">#${esc(ev.numero)}</span>` : ''}
          <div class="evento-dot"></div>
        </div>
        <div class="evento-body">
          <div class="evento-titulo">${esc(ev.titulo)}</div>
          ${ev.descripcion ? `<div class="evento-descripcion">${esc(ev.descripcion)}</div>` : ''}
          ${linkHtml}
        </div>
      </div>`;
  }).join('');
}

function seleccionarEvento(i) {
  eventoSelIdx = i;
  renderizarTimeline();
}

function abrirModalEvento(idxOrEvent) {
  const esEdicion = typeof idxOrEvent === 'number';
  eventoEditId = esEdicion ? eventos[idxOrEvent]._id : null;
  const ev = esEdicion ? eventos[idxOrEvent] : null;

  document.getElementById('modal-titulo-texto').textContent = esEdicion ? 'Editar evento' : 'Nuevo evento';
  document.getElementById('btn-eliminar-evento').style.display = esEdicion ? 'inline-flex' : 'none';

  if (ev) {
    document.getElementById('ev-fecha').value  = ev.fecha.split('T')[0];
    document.getElementById('ev-numero').value = ev.numero || '';
    document.getElementById('ev-titulo').value = ev.titulo;
    document.getElementById('ev-desc').value   = ev.descripcion || '';
    document.getElementById('ev-link').value   = ev.link || '';
  } else {
    document.getElementById('ev-fecha').value  = new Date().toISOString().split('T')[0];
    document.getElementById('ev-numero').value = '';
    document.getElementById('ev-titulo').value = '';
    document.getElementById('ev-desc').value   = '';
    document.getElementById('ev-link').value   = '';
  }

  document.getElementById('modal-evento').classList.remove('hidden');
  setTimeout(() => document.getElementById('ev-titulo').focus(), 50);
}

async function guardarEvento() {
  const titulo = document.getElementById('ev-titulo').value.trim();
  const fecha  = document.getElementById('ev-fecha').value;
  if (!titulo || !fecha) { toast('Fecha y título son obligatorios', 'error'); return; }

  const body = {
    tema:        temaActual._id,
    fecha,
    numero:      document.getElementById('ev-numero').value.trim(),
    titulo,
    descripcion: document.getElementById('ev-desc').value.trim(),
    link:        document.getElementById('ev-link').value.trim()
  };

  try {
    if (eventoEditId) {
      await api(`/eventos/${eventoEditId}`, { method: 'PUT', body });
      toast('Evento actualizado');
    } else {
      await api('/eventos', { method: 'POST', body });
      toast('Evento creado');
    }
    cerrarTodosModales();
    await cargarEventos();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function eliminarEventoActual() {
  if (!eventoEditId) return;
  if (!confirm('¿Eliminar este evento?')) return;
  try {
    await api(`/eventos/${eventoEditId}`, { method: 'DELETE' });
    toast('Evento eliminado');
    cerrarTodosModales();
    eventoSelIdx = -1;
    await cargarEventos();
  } catch (e) {
    toast(e.message, 'error');
  }
}

/* ── Teclado ─────────────────────────────────────────────────── */
function manejarTeclado(e) {
  const activo    = document.activeElement;
  const enInput   = ['INPUT','TEXTAREA','SELECT'].includes(activo?.tagName);
  const modalAbierto = !document.getElementById('modal-evento').classList.contains('hidden') ||
                       !document.getElementById('modal-tema').classList.contains('hidden');

  if (e.key === 'Escape') { cerrarTodosModales(); return; }
  if (modalAbierto) return;
  if (enInput) return;

  switch (e.key) {
    case 'n': case 'N':
      if (temaActual) { e.preventDefault(); abrirModalEvento(); }
      break;
    case 'e': case 'E':
      if (eventoSelIdx >= 0) { e.preventDefault(); abrirModalEvento(eventoSelIdx); }
      break;
    case 'Delete': case 'Backspace':
      if (eventoSelIdx >= 0) {
        e.preventDefault();
        eventoEditId = eventos[eventoSelIdx]._id;
        eliminarEventoActual();
      }
      break;
    case 't': case 'T':
      e.preventDefault();
      abrirModalTema();
      break;
    case 'ArrowDown':
      e.preventDefault();
      seleccionarEvento(Math.min(eventoSelIdx + 1, eventos.length - 1));
      scrollAlSeleccionado();
      break;
    case 'ArrowUp':
      e.preventDefault();
      seleccionarEvento(Math.max(eventoSelIdx - 1, 0));
      scrollAlSeleccionado();
      break;
    case '?':
      toast('N: nuevo · E: editar · Del: borrar · ↑↓: navegar · T: tema · Esc: cerrar');
      break;
  }
}

function scrollAlSeleccionado() {
  const card = document.querySelector('.evento-card.selected');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ── Modales ─────────────────────────────────────────────────── */
function cerrarModales(event) {
  if (event.target === event.currentTarget) cerrarTodosModales();
}
function cerrarTodosModales() {
  ['modal-evento','modal-tema','modal-admin'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
}

/* ── Utils ──────────────────────────────────────────────────── */
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function acortarUrl(url) {
  try { return new URL(url).hostname.replace('www.',''); }
  catch { return url.slice(0, 40); }
}
