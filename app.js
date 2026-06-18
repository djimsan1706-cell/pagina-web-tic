// ================================================================
// NEXOFORO — LÓGICA DE LA APLICACIÓN
// Archivo: app.js
// Toda la interactividad del foro: publicaciones, búsqueda,
// comentarios, likes, perfiles, categorías, modales y más.
// ================================================================

// ----------------------------------------------------------------
// 1. BASE DE DATOS EN MEMORIA
// ----------------------------------------------------------------

// Paleta de colores de avatar: se asigna cíclicamente a los usuarios
const AVATAR_COLORS = [
  'linear-gradient(135deg,#4361EE,#3BA5C0)',
  'linear-gradient(135deg,#F4A261,#E74C3C)',
  'linear-gradient(135deg,#2ECC71,#3BA5C0)',
  'linear-gradient(135deg,#A855F7,#4361EE)',
  'linear-gradient(135deg,#F4A261,#A855F7)',
  'linear-gradient(135deg,#E74C3C,#A855F7)',
];

// Datos de categorías con emoji, nombre clave y color de acento
const CATEGORIES = [
  { key: 'tecnologia',   label: 'Tecnología',   emoji: '💻', color: '#4361EE' },
  { key: 'diseño',       label: 'Diseño',        emoji: '🎨', color: '#F4A261' },
  { key: 'programacion', label: 'Programación',  emoji: '⚙️', color: '#2ECC71' },
  { key: 'recursos',     label: 'Recursos',      emoji: '📦', color: '#A855F7' },
  { key: 'debate',       label: 'Debate',        emoji: '🔥', color: '#E74C3C' },
  { key: 'general',      label: 'General',       emoji: '💬', color: '#3BA5C0' },
];

// Datos de usuarios de la comunidad
const USERS = [
  { id: 1, name: 'Elena Torres',   initials: 'ET', bio: 'Full-stack dev · Madrid',    posts: 42, likes: 312, colorIdx: 0 },
  { id: 2, name: 'Carlos Ruiz',    initials: 'CR', bio: 'UX Designer · Barcelona',    posts: 38, likes: 289, colorIdx: 1 },
  { id: 3, name: 'María Gómez',    initials: 'MG', bio: 'Desarrolladora Python',      posts: 31, likes: 224, colorIdx: 2 },
  { id: 4, name: 'Javier López',   initials: 'JL', bio: 'DevOps Engineer',            posts: 27, likes: 198, colorIdx: 3 },
  { id: 5, name: 'Ana Martínez',   initials: 'AM', bio: 'Diseñadora de productos',    posts: 22, likes: 175, colorIdx: 4 },
  { id: 6, name: 'Pablo Sánchez',  initials: 'PS', bio: 'Estudiante de CS',           posts: 18, likes: 143, colorIdx: 5 },
];

// Función auxiliar: formatea fechas relativas en español
function timeAgo(date) {
  const diff = Math.floor((Date.now() - date) / 1000); // diferencia en segundos
  if (diff < 60)    return 'Ahora mismo';
  if (diff < 3600)  return `Hace ${Math.floor(diff/60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff/3600)} h`;
  return `Hace ${Math.floor(diff/86400)} días`;
}

// Publicaciones iniciales del foro con comentarios anidados
let POSTS = [
  {
    id: 1, userId: 1, featured: true,
    title: '¿Cómo aprender Rust en 2025? Guía completa para principiantes',
    content: 'Rust ha ganado popularidad enorme estos años. Aquí comparto mi ruta de aprendizaje: desde el libro oficial hasta proyectos reales. El borrow checker fue lo más difícil al principio, pero con práctica todo hace clic. La comunidad en Discord es genial para resolver dudas.',
    category: 'programacion', tags: ['rust', 'tutorial', 'principiantes'],
    likes: 47, views: 312, saved: false, liked: false,
    timestamp: Date.now() - 2 * 60 * 1000,
    comments: [
      { userId: 2, text: '¡Excelente post! Yo empecé con Rustlings y fue un gran punto de partida.', timestamp: Date.now() - 60 * 1000 },
      { userId: 3, text: 'El libro "The Rust Programming Language" es gratis online y brutalmente bueno.', timestamp: Date.now() - 30 * 1000 },
    ],
  },
  {
    id: 2, userId: 2, featured: false,
    title: 'Recursos de diseño gratuitos que todo diseñador debe conocer',
    content: 'Lista curada de herramientas y recursos gratuitos: Figma Community, Unsplash, Coolors, Google Fonts, Lucide Icons, Heroicons y muchos más. Llevo años recopilando esta lista y se la comparto a la comunidad.',
    category: 'diseño', tags: ['diseño', 'recursos', 'figma', 'gratis'],
    likes: 89, views: 654, saved: false, liked: false,
    timestamp: Date.now() - 45 * 60 * 1000,
    comments: [
      { userId: 4, text: 'Añadiría Pexels y Storyset para ilustraciones SVG gratuitas.', timestamp: Date.now() - 20 * 60 * 1000 },
    ],
  },
  {
    id: 3, userId: 3, featured: false,
    title: '¿Vale la pena aprender TypeScript en 2025? Mi experiencia tras 2 años',
    content: 'Migré un proyecto grande de JS a TS y jamás volvería atrás. La inferencia de tipos ahorra horas de debugging. El overhead inicial vale totalmente la pena, especialmente en equipos.',
    category: 'programacion', tags: ['typescript', 'javascript', 'experiencia'],
    likes: 63, views: 489, saved: false, liked: false,
    timestamp: Date.now() - 3 * 3600 * 1000,
    comments: [],
  },
  {
    id: 4, userId: 4, featured: true,
    title: 'Debate: ¿Linux o macOS para desarrolladores en 2025?',
    content: 'Llevo 5 años en Linux (Arch btw) y 2 en macOS. Ambos tienen pros y contras. En Linux tengo control total; en macOS tengo mejor integración de hardware. ¿Qué usa la comunidad?',
    category: 'debate', tags: ['linux', 'macos', 'debate', 'devtools'],
    likes: 124, views: 1021, saved: false, liked: false,
    timestamp: Date.now() - 6 * 3600 * 1000,
    comments: [
      { userId: 1, text: 'Soy team Linux. Pop!_OS tiene todo lo que necesito y sin el precio de Apple.', timestamp: Date.now() - 5 * 3600 * 1000 },
      { userId: 5, text: 'macOS por el ecosistema y para desarrollo iOS. Pero con un buen setup Linux es igual.', timestamp: Date.now() - 4 * 3600 * 1000 },
      { userId: 6, text: 'WSL2 en Windows ha nivelado mucho el campo de juego honestamente.', timestamp: Date.now() - 3 * 3600 * 1000 },
    ],
  },
  {
    id: 5, userId: 5, featured: false,
    title: 'Pack de plantillas Figma para componentes de UI — Descarga gratis',
    content: 'Comparto mi sistema de diseño personal con más de 200 componentes listos para usar: botones, cards, forms, navegación, modales y mucho más. Todo en variables de Figma para modo oscuro/claro.',
    category: 'recursos', tags: ['figma', 'ui', 'plantillas', 'componentes'],
    likes: 201, views: 1876, saved: false, liked: false,
    timestamp: Date.now() - 24 * 3600 * 1000,
    comments: [
      { userId: 2, text: '¡Increíble recurso! Gracias por compartirlo con la comunidad 🙌', timestamp: Date.now() - 23 * 3600 * 1000 },
    ],
  },
  {
    id: 6, userId: 6, featured: false,
    title: '¿Cuáles son las mejores fuentes de aprendizaje gratuitas en español?',
    content: 'Soy estudiante y busco recursos de calidad para aprender programación en español. He probado FreeCodeCamp en español, MoureDev en YouTube y algunos cursos de OpenBootcamp. ¿Qué más recomendáis?',
    category: 'general', tags: ['aprendizaje', 'español', 'recursos', 'gratuito'],
    likes: 38, views: 287, saved: false, liked: false,
    timestamp: Date.now() - 2 * 24 * 3600 * 1000,
    comments: [
      { userId: 3, text: 'Platzi tiene contenido en español muy bueno. El acceso Expert vale la pena.', timestamp: Date.now() - 47 * 3600 * 1000 },
      { userId: 1, text: 'midudev en Twitch/YouTube es increíble para JS y React en español.', timestamp: Date.now() - 46 * 3600 * 1000 },
    ],
  },
  {
    id: 7, userId: 1, featured: false,
    title: 'Cómo monté mi homelab con Proxmox, Jellyfin y Pi-hole',
    content: 'Tutorial paso a paso de mi setup de homelab: virtualización con Proxmox, servidor de media con Jellyfin, bloqueo de anuncios con Pi-hole y backup automático con Borgbackup. Hardware total: 200€.',
    category: 'tecnologia', tags: ['homelab', 'proxmox', 'linux', 'tutorial'],
    likes: 77, views: 543, saved: false, liked: false,
    timestamp: Date.now() - 3 * 24 * 3600 * 1000,
    comments: [],
  },
  {
    id: 8, userId: 3, featured: false,
    title: 'FastAPI vs Flask en 2025: ¿cuál elegir para tu próximo proyecto?',
    content: 'Comparativa honesta después de usar ambos en producción. FastAPI gana en rendimiento, documentación automática y tipado. Flask sigue siendo mejor para proyectos pequeños por su simplicidad.',
    category: 'programacion', tags: ['python', 'fastapi', 'flask', 'backend'],
    likes: 55, views: 398, saved: false, liked: false,
    timestamp: Date.now() - 4 * 24 * 3600 * 1000,
    comments: [],
  },
];

// Estado global de la aplicación
const state = {
  activeFilter: 'all',   // Filtro activo del feed ('all', 'trending', 'recent', 'saved')
  activeSort: 'recent',  // Ordenación activa ('recent', 'popular', 'comments')
  currentView: 'home',   // Vista activa ('home', 'category', 'profile', 'search')
  openThreadId: null,    // ID del hilo actualmente abierto en el modal
  nextPostId: POSTS.length + 1, // Contador para IDs de nuevos posts
};

// ----------------------------------------------------------------
// 2. INICIALIZACIÓN DE ÍCONOS LUCIDE
// ----------------------------------------------------------------

// Inicializa todos los íconos data-lucide en el DOM después de cargar
function initIcons() {
  if (window.lucide) lucide.createIcons();
}

// ----------------------------------------------------------------
// 3. UTILIDADES DE DOM
// ----------------------------------------------------------------

// Obtiene un elemento por su ID
const $ = id => document.getElementById(id);

// Muestra el overlay semitransparente (para modales/drawers)
function showOverlay() {
  $('overlay').classList.add('is-active');
}

// Oculta el overlay
function hideOverlay() {
  $('overlay').classList.remove('is-active');
}

// Muestra una notificación toast temporal
function showToast(message, icon = '✅') {
  const container = $('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  // Elimina el toast después de 3 segundos con animación de salida
  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Obtiene el color de avatar de un usuario por índice cíclico
function getAvatarStyle(userId) {
  const user = USERS.find(u => u.id === userId);
  return user ? AVATAR_COLORS[user.colorIdx] : AVATAR_COLORS[0];
}

// Obtiene el nombre de usuario por ID
function getUserName(userId) {
  const user = USERS.find(u => u.id === userId);
  return user ? user.name : 'Usuario Desconocido';
}

// Obtiene las iniciales de un usuario por ID
function getUserInitials(userId) {
  const user = USERS.find(u => u.id === userId);
  return user ? user.initials : '??';
}

// ----------------------------------------------------------------
// 4. RENDERIZADO DE TARJETAS DE POST
// ----------------------------------------------------------------

// Genera el HTML de una tarjeta de publicación
function renderPostCard(post) {
  const user = USERS.find(u => u.id === post.userId);
  const cat  = CATEGORIES.find(c => c.key === post.category);

  // Genera las etiquetas del post
  const tagsHTML = post.tags.map(t => `<span class="post-tag">${t}</span>`).join('');

  // Badge de "Destacado" o "Nuevo"
  let badgeHTML = '';
  if (post.featured) {
    badgeHTML = `<span class="post-badge post-badge--featured">⭐ Destacado</span>`;
  } else if ((Date.now() - post.timestamp) < 3600 * 1000) {
    badgeHTML = `<span class="post-badge post-badge--new">🆕 Nuevo</span>`;
  }

  return `
    <article class="post-card" data-category="${post.category}" data-id="${post.id}">
      <div class="post-card-header">
        <div class="post-author">
          <div class="avatar avatar--sm" style="background:${getAvatarStyle(post.userId)}" data-user-id="${post.userId}">
            ${getUserInitials(post.userId)}
          </div>
          <div class="post-author-info">
            <span class="post-author-name" data-user-id="${post.userId}">${getUserName(post.userId)}</span>
            <span class="post-time">${timeAgo(post.timestamp)}</span>
          </div>
        </div>
        ${badgeHTML}
      </div>

      <span class="post-category-pill">${cat ? cat.emoji : ''} ${cat ? cat.label : post.category}</span>

      <h2 class="post-title">${post.title}</h2>
      <p class="post-excerpt">${post.content}</p>

      <div class="post-tags">${tagsHTML}</div>

      <div class="post-footer">
        <div class="post-actions">
          <button class="post-action-btn ${post.liked ? 'is-liked' : ''}" data-action="like" data-id="${post.id}" title="Me gusta">
            <i data-lucide="heart"></i>
            <span class="like-count">${post.likes}</span>
          </button>
          <button class="post-action-btn" data-action="comment" data-id="${post.id}" title="Comentar">
            <i data-lucide="message-circle"></i>
            <span>${post.comments.length}</span>
          </button>
          <button class="post-action-btn ${post.saved ? 'is-saved' : ''}" data-action="save" data-id="${post.id}" title="Guardar">
            <i data-lucide="bookmark"></i>
          </button>
          <button class="post-action-btn" data-action="share" data-id="${post.id}" title="Compartir">
            <i data-lucide="share-2"></i>
          </button>
        </div>
        <div class="post-views">
          <i data-lucide="eye"></i>
          <span>${post.views}</span>
        </div>
      </div>
    </article>
  `;
}

// ----------------------------------------------------------------
// 5. FILTRADO Y ORDENACIÓN DEL FEED
// ----------------------------------------------------------------

// Devuelve los posts filtrados según el filtro activo
function getFilteredPosts(posts, filter) {
  switch (filter) {
    case 'trending': return posts.filter(p => p.likes >= 50);
    case 'recent':   return [...posts].sort((a, b) => b.timestamp - a.timestamp);
    case 'saved':    return posts.filter(p => p.saved);
    default:         return posts; // 'all': sin filtro
  }
}

// Devuelve los posts ordenados según el criterio activo
function getSortedPosts(posts, sort) {
  const copy = [...posts];
  switch (sort) {
    case 'popular':  return copy.sort((a, b) => b.likes - a.likes);
    case 'comments': return copy.sort((a, b) => b.comments.length - a.comments.length);
    default:         return copy.sort((a, b) => b.timestamp - a.timestamp); // 'recent'
  }
}

// ----------------------------------------------------------------
// 6. RENDERIZADO DEL GRID DE POSTS
// ----------------------------------------------------------------

// Renderiza el grid de publicaciones en un contenedor específico
function renderPostsGrid(containerId, posts) {
  const container = $(containerId);
  if (!container) return;

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p class="empty-state-title">No hay publicaciones aquí</p>
        <p class="empty-state-text">Sé el primero en publicar o ajusta los filtros para ver más contenido.</p>
      </div>
    `;
    initIcons();
    return;
  }

  container.innerHTML = posts.map(renderPostCard).join('');
  initIcons(); // Reinicializa íconos tras insertar HTML dinámico
  attachPostCardEvents(container); // Añade eventos a los botones de las tarjetas
}

// Renderiza el feed principal aplicando filtro y orden actuales
function renderMainFeed() {
  let posts = getFilteredPosts(POSTS, state.activeFilter);
  posts = getSortedPosts(posts, state.activeSort);
  renderPostsGrid('postsGrid', posts);
  // Actualiza estadísticas del hero
  $('statPostsToday').textContent = POSTS.filter(p => Date.now() - p.timestamp < 86400000).length;
  $('totalPostsStat').textContent = POSTS.length;
}

// ----------------------------------------------------------------
// 7. EVENTOS DE LAS TARJETAS (like, comentar, guardar, compartir)
// ----------------------------------------------------------------

// Añade todos los event listeners a los botones dentro de un contenedor de tarjetas
function attachPostCardEvents(container) {
  // Delegación de eventos: un solo listener en el contenedor padre
  container.addEventListener('click', handleCardClick);
}

// Manejador centralizado de clics en tarjetas
function handleCardClick(e) {
  const btn = e.target.closest('[data-action]');
  if (btn) {
    e.stopPropagation(); // Evita que el clic se propague a la tarjeta
    const action = btn.dataset.action;
    const postId = parseInt(btn.dataset.id);
    switch (action) {
      case 'like':    handleLike(postId, btn); break;
      case 'comment': openThreadModal(postId); break;
      case 'save':    handleSave(postId, btn); break;
      case 'share':   handleShare(postId);     break;
    }
    return;
  }

  // Clic en nombre de autor → abre perfil
  const authorName = e.target.closest('[data-user-id]');
  if (authorName) {
    const userId = parseInt(authorName.dataset.userId);
    openProfileView(userId);
    return;
  }

  // Clic en la tarjeta en sí → abre el hilo
  const card = e.target.closest('.post-card');
  if (card) {
    const postId = parseInt(card.dataset.id);
    openThreadModal(postId);
  }
}

// Maneja el toggle de "Me gusta" en un post
function handleLike(postId, btn) {
  const post = POSTS.find(p => p.id === postId);
  if (!post) return;
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  btn.classList.toggle('is-liked', post.liked);
  const countEl = btn.querySelector('.like-count');
  if (countEl) countEl.textContent = post.likes;
  initIcons();
  showToast(post.liked ? '❤️ Te ha gustado' : 'Ya no te gusta', post.liked ? '❤️' : '💔');
}

// Maneja el toggle de "Guardar" en un post
function handleSave(postId, btn) {
  const post = POSTS.find(p => p.id === postId);
  if (!post) return;
  post.saved = !post.saved;
  btn.classList.toggle('is-saved', post.saved);
  initIcons();
  showToast(post.saved ? 'Publicación guardada' : 'Eliminada de guardados', post.saved ? '🔖' : '');
}

// Simula compartir un post
function handleShare(postId) {
  const post = POSTS.find(p => p.id === postId);
  if (!post) return;
  // Copia el título al portapapeles (API moderna)
  if (navigator.clipboard) {
    navigator.clipboard.writeText(`NexoForo: "${post.title}"`).catch(() => {});
  }
  showToast('Enlace copiado al portapapeles', '🔗');
}

// ----------------------------------------------------------------
// 8. MODAL: VER HILO COMPLETO CON COMENTARIOS
// ----------------------------------------------------------------

// Abre el modal de hilo con los comentarios del post indicado
function openThreadModal(postId) {
  const post = POSTS.find(p => p.id === postId);
  if (!post) return;
  state.openThreadId = postId;

  const user = USERS.find(u => u.id === post.userId);
  const cat  = CATEGORIES.find(c => c.key === post.category);

  // Construye el HTML de los comentarios existentes
  const commentsHTML = post.comments.length
    ? post.comments.map(c => `
        <div class="comment-item">
          <div class="avatar avatar--sm" style="background:${getAvatarStyle(c.userId)}">${getUserInitials(c.userId)}</div>
          <div class="comment-bubble">
            <div class="comment-author">${getUserName(c.userId)}</div>
            <p class="comment-text">${c.text}</p>
            <span class="comment-time">${timeAgo(c.timestamp)}</span>
          </div>
        </div>
      `).join('')
    : `<p style="color:var(--color-text-faint);font-size:var(--text-sm);text-align:center;padding:1rem 0">Aún no hay comentarios. ¡Sé el primero!</p>`;

  // Inserta el contenido del hilo en el modal
  $('threadModalTitle').textContent = post.title;
  $('threadModalBody').innerHTML = `
    <div class="thread-content">
      <div class="thread-original-post">
        <div class="thread-post-meta">
          <div class="avatar avatar--sm" style="background:${getAvatarStyle(post.userId)}">${getUserInitials(post.userId)}</div>
          <div>
            <div style="font-family:var(--font-display);font-size:var(--text-sm);font-weight:600;color:var(--color-text)">${getUserName(post.userId)}</div>
            <div style="font-size:var(--text-xs);color:var(--color-text-faint);font-family:var(--font-mono)">${timeAgo(post.timestamp)} · ${cat ? cat.emoji + ' ' + cat.label : ''}</div>
          </div>
        </div>
        <p class="thread-post-body">${post.content}</p>
        <div style="margin-top:var(--space-3);display:flex;gap:var(--space-2);flex-wrap:wrap">
          ${post.tags.map(t => `<span class="post-tag">${t}</span>`).join('')}
        </div>
      </div>
      <p class="thread-comments-title">${post.comments.length} Comentarios</p>
      <div id="commentsContainer">${commentsHTML}</div>
    </div>
  `;

  $('threadModal').classList.add('is-open');
  showOverlay();
  initIcons();
  $('newCommentInput').value = ''; // Limpia el campo de comentario
  $('newCommentInput').focus();    // Foco en el campo al abrir
}

// Cierra el modal del hilo
function closeThreadModal() {
  $('threadModal').classList.remove('is-open');
  hideOverlay();
  state.openThreadId = null;
}

// Envía un nuevo comentario al hilo abierto
function submitComment() {
  const input = $('newCommentInput');
  const text = input.value.trim();
  if (!text || !state.openThreadId) return;

  const post = POSTS.find(p => p.id === state.openThreadId);
  if (!post) return;

  // Añade el comentario al array del post (usuario "TU" = userId especial 0)
  const newComment = { userId: 0, text, timestamp: Date.now() };
  post.comments.push(newComment);

  // Inserta el nuevo comentario en el DOM sin recargar el modal completo
  const container = document.getElementById('commentsContainer');
  if (container) {
    // Elimina el mensaje de "sin comentarios" si existía
    const emptyMsg = container.querySelector('p');
    if (emptyMsg) emptyMsg.remove();

    const commentEl = document.createElement('div');
    commentEl.className = 'comment-item';
    commentEl.innerHTML = `
      <div class="avatar avatar--sm" style="background:linear-gradient(135deg,#4361EE,#F4A261)">TU</div>
      <div class="comment-bubble">
        <div class="comment-author">Tú</div>
        <p class="comment-text">${text}</p>
        <span class="comment-time">Ahora mismo</span>
      </div>
    `;
    container.appendChild(commentEl);
    // Hace scroll al nuevo comentario
    commentEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  input.value = ''; // Limpia el input
  showToast('Comentario publicado', '💬');
  // Actualiza el contador de comentarios en el título del modal
  const title = $('threadModalTitle');
  // Actualiza la tarjeta correspondiente en el grid
  renderMainFeed();
}

// ----------------------------------------------------------------
// 9. MODAL: NUEVA PUBLICACIÓN
// ----------------------------------------------------------------

// Abre el modal para crear una nueva publicación
function openNewPostModal() {
  $('newPostModal').classList.add('is-open');
  showOverlay();
  // Limpia los campos del formulario
  $('postTitle').value = '';
  $('postCategory').value = '';
  $('postTags').value = '';
  $('postContent').value = '';
  $('postTitle').focus();
}

// Cierra el modal de nueva publicación
function closeNewPostModal() {
  $('newPostModal').classList.remove('is-open');
  hideOverlay();
}

// Envía la nueva publicación al "foro"
function submitNewPost() {
  const title    = $('postTitle').value.trim();
  const category = $('postCategory').value;
  const tagsRaw  = $('postTags').value.trim();
  const content  = $('postContent').value.trim();

  // Validación básica: título y categoría son obligatorios
  if (!title) {
    $('postTitle').focus();
    showToast('El título es obligatorio', '⚠️');
    return;
  }
  if (!category) {
    $('postCategory').focus();
    showToast('Elige una categoría', '⚠️');
    return;
  }
  if (!content) {
    $('postContent').focus();
    showToast('Escribe algo de contenido', '⚠️');
    return;
  }

  // Procesa las etiquetas: split por coma, trim y lowercase
  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : [];

  // Crea el objeto del nuevo post
  const newPost = {
    id: state.nextPostId++,
    userId: 0, // 0 = usuario actual ("TU")
    featured: false,
    title,
    content,
    category,
    tags,
    likes: 0, views: 0, saved: false, liked: false,
    timestamp: Date.now(),
    comments: [],
  };

  // Añade el post al principio del array (más reciente primero)
  POSTS.unshift(newPost);

  closeNewPostModal();
  renderMainFeed();
  renderSidebar();
  showToast('¡Publicación creada con éxito!', '🚀');
}

// ----------------------------------------------------------------
// 10. BARRA DE BÚSQUEDA FUNCIONAL
// ----------------------------------------------------------------

// Ejecuta la búsqueda y navega a la vista de resultados
function executeSearch() {
  const query = $('searchInput').value.trim().toLowerCase();
  if (!query) {
    showToast('Escribe algo para buscar', '🔍');
    return;
  }

  // Filtra posts por título, contenido, tags y categoría
  const results = POSTS.filter(p =>
    p.title.toLowerCase().includes(query) ||
    p.content.toLowerCase().includes(query) ||
    p.tags.some(t => t.includes(query)) ||
    p.category.toLowerCase().includes(query) ||
    getUserName(p.userId).toLowerCase().includes(query)
  );

  // Actualiza la cabecera de resultados
  $('searchResultsHeader').innerHTML = `
    <h2 class="search-results-title">Resultados de búsqueda</h2>
    <p class="search-results-meta">
      <strong>${results.length}</strong> resultado${results.length !== 1 ? 's' : ''} para
      <span class="search-results-query">"${query}"</span>
    </p>
  `;

  renderPostsGrid('searchPostsGrid', results);
  openView('searchView');
}

// ----------------------------------------------------------------
// 11. NAVEGACIÓN ENTRE VISTAS (subpáginas)
// ----------------------------------------------------------------

// Abre una vista de subpágina
function openView(viewId) {
  // Cierra cualquier vista abierta previamente
  document.querySelectorAll('.page-view').forEach(v => v.classList.remove('is-open'));
  const view = $(viewId);
  if (view) {
    view.classList.add('is-open');
    state.currentView = viewId;
  }
}

// Cierra la vista activa y vuelve al inicio
function closeView() {
  document.querySelectorAll('.page-view').forEach(v => v.classList.remove('is-open'));
  state.currentView = 'home';
}

// Abre la vista de categoría con los posts filtrados
function openCategoryView(categoryKey) {
  const cat = CATEGORIES.find(c => c.key === categoryKey);
  const posts = POSTS.filter(p => p.category === categoryKey);

  // Renderiza el hero de la categoría
  $('categoryHero').innerHTML = `
    <div class="category-hero-icon">${cat ? cat.emoji : '📂'}</div>
    <div>
      <h2 class="category-hero-name">${cat ? cat.label : categoryKey}</h2>
      <p class="category-hero-count">${posts.length} publicacione${posts.length !== 1 ? 's' : ''} en esta categoría</p>
    </div>
  `;

  renderPostsGrid('categoryPostsGrid', posts);
  openView('categoryView');
}

// Abre la vista de perfil de usuario
function openProfileView(userId) {
  let user = USERS.find(u => u.id === userId);

  // Perfil del usuario actual ("TU")
  if (!user && userId === 0) {
    user = { id: 0, name: 'Tú', initials: 'TU', bio: 'Miembro activo de NexoForo', posts: 0, likes: 0, colorIdx: 0 };
  }
  if (!user) return;

  const userPosts = POSTS.filter(p => p.userId === userId);

  // Actualiza la tarjeta de perfil
  $('profileCard').innerHTML = `
    <div class="avatar avatar--lg" style="background:${AVATAR_COLORS[user.colorIdx]}">${user.initials}</div>
    <div class="profile-info">
      <h2 class="profile-name">${user.name}</h2>
      <p class="profile-bio">${user.bio}</p>
      <div class="profile-stats">
        <div class="profile-stat">
          <span class="profile-stat-number">${userPosts.length}</span>
          <span class="profile-stat-label">Posts</span>
        </div>
        <div class="profile-stat">
          <span class="profile-stat-number">${user.likes + userPosts.reduce((a, p) => a + p.likes, 0)}</span>
          <span class="profile-stat-label">Likes recibidos</span>
        </div>
        <div class="profile-stat">
          <span class="profile-stat-number">${userPosts.reduce((a, p) => a + p.comments.length, 0)}</span>
          <span class="profile-stat-label">Comentarios</span>
        </div>
      </div>
    </div>
  `;

  renderPostsGrid('profilePostsGrid', userPosts);
  openView('profileView');
  initIcons();
}

// ----------------------------------------------------------------
// 12. SIDEBAR: CATEGORÍAS Y USUARIOS TOP
// ----------------------------------------------------------------

// Renderiza las categorías en el sidebar con contador de posts
function renderSidebar() {
  const list = $('categorySidebarList');
  if (!list) return;

  list.innerHTML = CATEGORIES.map(cat => {
    const count = POSTS.filter(p => p.category === cat.key).length;
    return `
      <li>
        <a class="sidebar-link" href="#" data-category="${cat.key}">
          <span class="sidebar-cat-dot" style="background:${cat.color}"></span>
          ${cat.emoji} ${cat.label}
          <span style="margin-left:auto;font-family:var(--font-mono);font-size:var(--text-xs);color:var(--color-text-faint)">${count}</span>
        </a>
      </li>
    `;
  }).join('');

  // Añade listeners a los enlaces de categoría
  list.querySelectorAll('[data-category]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      openCategoryView(link.dataset.category);
      // Cierra el sidebar en móvil al navegar
      $('sidebar').classList.remove('is-open');
      hideOverlay();
    });
  });

  initIcons();
  $('totalPostsStat').textContent = POSTS.length;
}

// Renderiza la lista de usuarios más activos en el widget del sidebar derecho
function renderTopUsers() {
  const list = $('topUsersList');
  if (!list) return;

  const sorted = [...USERS].sort((a, b) => b.posts - a.posts).slice(0, 5);
  list.innerHTML = sorted.map((user, idx) => `
    <li class="top-user-item" data-user-id="${user.id}">
      <div class="avatar avatar--sm" style="background:${AVATAR_COLORS[user.colorIdx]}">${user.initials}</div>
      <span class="top-user-name">${user.name}</span>
      <span class="top-user-points">⭐ ${user.posts * 10 + user.likes}</span>
    </li>
  `).join('');

  // Listeners para abrir perfil al hacer clic en un usuario
  list.querySelectorAll('.top-user-item').forEach(item => {
    item.addEventListener('click', () => openProfileView(parseInt(item.dataset.userId)));
  });
}

// Renderiza la nube de etiquetas populares
function renderTagsCloud() {
  const cloud = $('tagsCloud');
  if (!cloud) return;

  // Cuenta la frecuencia de cada etiqueta en todos los posts
  const tagCount = {};
  POSTS.forEach(p => p.tags.forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; }));

  // Ordena por frecuencia y toma las 12 más comunes
  const topTags = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([tag]) => tag);

  cloud.innerHTML = topTags.map(tag =>
    `<span class="tag-pill" data-tag="${tag}">${tag}</span>`
  ).join('');

  // Listeners: buscar por etiqueta al hacer clic
  cloud.querySelectorAll('.tag-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      $('searchInput').value = pill.dataset.tag;
      executeSearch();
    });
  });
}

// ----------------------------------------------------------------
// 13. NOTIFICACIONES (drawer)
// ----------------------------------------------------------------

// Abre el drawer de notificaciones
function openNotifications() {
  $('notificationsDrawer').classList.add('is-open');
  showOverlay();
  // Marca como leídas (oculta el badge)
  $('notifBadge').style.display = 'none';
}

// Cierra el drawer de notificaciones
function closeNotifications() {
  $('notificationsDrawer').classList.remove('is-open');
  hideOverlay();
}

// ----------------------------------------------------------------
// 14. FILTROS Y ORDENACIÓN
// ----------------------------------------------------------------

// Activa el filtro seleccionado y re-renderiza el feed
function setFilter(filter) {
  state.activeFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.classList.toggle('filter-tab--active', tab.dataset.filter === filter);
    tab.setAttribute('aria-selected', tab.dataset.filter === filter);
  });
  renderMainFeed();
}

// ----------------------------------------------------------------
// 15. CARGAR MÁS (simulado)
// ----------------------------------------------------------------

// Simula cargar más publicaciones añadiendo posts generados
function loadMore() {
  // Lista de posts de relleno para simular carga
  const morePosts = [
    {
      id: state.nextPostId++, userId: 2, featured: false,
      title: 'Introducción a las Variables CSS: guía práctica',
      content: 'Las custom properties de CSS transforman cómo escribimos hojas de estilo. Aquí explico desde lo básico hasta casos avanzados con fallbacks y JS.',
      category: 'diseño', tags: ['css', 'variables', 'tutorial'],
      likes: 29, views: 187, saved: false, liked: false,
      timestamp: Date.now() - 5 * 24 * 3600 * 1000, comments: [],
    },
    {
      id: state.nextPostId++, userId: 4, featured: false,
      title: 'Docker para desarrolladores: del cero al contenedor',
      content: 'Tutorial completo sobre Docker: imágenes, contenedores, volúmenes, redes y docker-compose. Incluye ejemplos reales con Node.js y PostgreSQL.',
      category: 'tecnologia', tags: ['docker', 'devops', 'tutorial', 'contenedores'],
      likes: 41, views: 298, saved: false, liked: false,
      timestamp: Date.now() - 6 * 24 * 3600 * 1000, comments: [],
    },
    {
      id: state.nextPostId++, userId: 5, featured: false,
      title: 'Accesibilidad web: lo mínimo que debes saber',
      content: 'WCAG 2.1, roles ARIA, contraste de color, navegación por teclado... La accesibilidad no es opcional. Guía práctica para empezar.',
      category: 'diseño', tags: ['accesibilidad', 'a11y', 'wcag', 'ux'],
      likes: 55, views: 376, saved: false, liked: false,
      timestamp: Date.now() - 7 * 24 * 3600 * 1000, comments: [],
    },
  ];

  morePosts.forEach(p => POSTS.push(p));
  renderMainFeed();
  renderSidebar();
  renderTagsCloud();
  showToast('3 nuevas publicaciones cargadas', '📬');
}

// ----------------------------------------------------------------
// 16. HAMBURGESA: SIDEBAR MÓVIL
// ----------------------------------------------------------------

// Toggle del sidebar en móvil
function toggleSidebar() {
  const sidebar = $('sidebar');
  const isOpen = sidebar.classList.toggle('is-open');
  $('hamburgerBtn').setAttribute('aria-expanded', isOpen);
  if (isOpen) showOverlay(); else hideOverlay();
}

// ----------------------------------------------------------------
// 17. INICIALIZACIÓN DE EVENTOS
// ----------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {

  // --- Iconos iniciales ---
  initIcons();

  // --- Renderizado inicial ---
  renderMainFeed();
  renderSidebar();
  renderTopUsers();
  renderTagsCloud();

  // --- Header: logo → volver a inicio ---
  $('logoLink').addEventListener('click', e => {
    e.preventDefault();
    closeView();
    $('searchInput').value = '';
  });

  // --- Header: botón nueva publicación ---
  $('openNewPost').addEventListener('click', openNewPostModal);

  // --- Header: botón notificaciones ---
  $('notificationsBtn').addEventListener('click', openNotifications);

  // --- Header: botón perfil propio ---
  $('myProfileBtn').addEventListener('click', () => openProfileView(0));

  // --- Header: botón cerrar notificaciones ---
  $('closeNotifications').addEventListener('click', closeNotifications);

  // --- Barra de búsqueda: botón buscar ---
  $('searchBtn').addEventListener('click', executeSearch);

  // --- Barra de búsqueda: tecla Enter ---
  $('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') executeSearch();
  });

  // --- Modal nueva publicación: cerrar ---
  $('closeModal').addEventListener('click', closeNewPostModal);
  $('cancelPost').addEventListener('click', closeNewPostModal);

  // --- Modal nueva publicación: publicar ---
  $('submitPost').addEventListener('click', submitNewPost);

  // --- Modal hilo: cerrar ---
  $('closeThreadModal').addEventListener('click', closeThreadModal);

  // --- Modal hilo: enviar comentario con botón ---
  $('submitComment').addEventListener('click', submitComment);

  // --- Modal hilo: enviar comentario con Enter ---
  $('newCommentInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitComment();
  });

  // --- Overlay: cerrar todo al hacer clic en él ---
  $('overlay').addEventListener('click', () => {
    closeNewPostModal();
    closeThreadModal();
    closeNotifications();
    $('sidebar').classList.remove('is-open');
    hideOverlay();
  });

  // --- Hamburguesa: toggle sidebar móvil ---
  $('hamburgerBtn').addEventListener('click', toggleSidebar);

  // --- Filtros del feed ---
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => setFilter(tab.dataset.filter));
  });

  // --- Selector de ordenación ---
  $('sortSelect').addEventListener('change', e => {
    state.activeSort = e.target.value;
    renderMainFeed();
  });

  // --- Botón cargar más ---
  $('loadMoreBtn').addEventListener('click', loadMore);

  // --- Zona de drop de archivos ---
  $('fileDropZone').addEventListener('click', () => $('fileInput').click());
  $('fileInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) showToast(`Archivo adjuntado: ${file.name}`, '📎');
  });

  // --- Zona de drop: arrastrar y soltar ---
  $('fileDropZone').addEventListener('dragover', e => {
    e.preventDefault();
    $('fileDropZone').style.borderColor = 'var(--color-primary)';
  });
  $('fileDropZone').addEventListener('dragleave', () => {
    $('fileDropZone').style.borderColor = '';
  });
  $('fileDropZone').addEventListener('drop', e => {
    e.preventDefault();
    $('fileDropZone').style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file) showToast(`Archivo recibido: ${file.name}`, '📎');
  });

  // --- Volver desde subpáginas ---
  $('backFromCategory').addEventListener('click', closeView);
  $('backFromProfile').addEventListener('click', closeView);
  $('backFromSearch').addEventListener('click', () => {
    closeView();
    $('searchInput').value = ''; // Limpia también el campo al volver
  });

  // --- Navegación del sidebar izquierdo (Inicio, Tendencias, etc.) ---
  document.querySelectorAll('[data-view]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const view = link.dataset.view;
      // Actualiza el enlace activo
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('sidebar-link--active'));
      link.classList.add('sidebar-link--active');

      if (view === 'home') {
        setFilter('all');
        closeView();
      } else if (view === 'trending') {
        setFilter('trending');
        closeView();
      } else if (view === 'recent') {
        setFilter('recent');
        closeView();
      } else if (view === 'saved') {
        setFilter('saved');
        closeView();
      }

      // Cierra sidebar en móvil
      $('sidebar').classList.remove('is-open');
      hideOverlay();
    });
  });

  // --- Escape: cierra modales y vistas ---
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('newPostModal').classList.contains('is-open')) closeNewPostModal();
      else if ($('threadModal').classList.contains('is-open')) closeThreadModal();
      else if ($('notificationsDrawer').classList.contains('is-open')) closeNotifications();
      else if (state.currentView !== 'home') {
        closeView();
        $('searchInput').value = '';
      }
    }
  });

}); // Fin DOMContentLoaded