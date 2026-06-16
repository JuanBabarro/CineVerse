const moviesGrid = document.getElementById('moviesGrid');
const resultCount = document.getElementById('resultCount');
const searchInput = document.getElementById('searchInput');
const genreSelect = document.getElementById('genreSelect');
const searchButton = document.querySelector('.btn-search');

let peliculasActuales = [];

document.addEventListener('DOMContentLoaded', function () {
    setupLogoutHandlers();
    setupAdminNav('.nav-actions');
    setupAdminNav('.movies-actions');

    if (!requireAuth()) {
        return;
    }

    if (moviesGrid) {
        cargarPeliculas();
    }
});

async function fetchPeliculas(endpoint = '') {
    const response = await fetch(`${MOVIES_API_BASE}${endpoint}`, {
        headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json'
        }
    });

    if (response.status === 401 || response.status === 403) {
        if (response.status === 401) {
            clearSession();
        }
        window.location.href = './auth-login.html';
        return [];
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.mensaje || errorData.message || 'Error al cargar películas');
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
}

function renderPeliculas(peliculas) {
    peliculasActuales = peliculas;
    if (!moviesGrid) return;

    moviesGrid.innerHTML = '';

    if (!peliculas.length) {
        moviesGrid.innerHTML = '<p class="no-results">No se encontraron películas.</p>';
        if (resultCount) resultCount.textContent = '0 resultados';
        return;
    }

    if (resultCount) resultCount.textContent = `${peliculas.length} resultados`;

    peliculas.forEach((pelicula, index) => {
        const card = document.createElement('article');
        card.className = 'movie-card';
        card.dataset.movieIndex = String(index);

        const imagen = pelicula.imagen || 'prodigy.avif';
        const premiumBadge = pelicula.esPremium
            ? '<span class="badge premium-badge card-premium-badge"><i class="fas fa-crown"></i> Premium</span>'
            : '';
        card.innerHTML = `
            <div class="poster">
                <img src="../images/${encodeURI(imagen)}" alt="${escapeHtml(pelicula.titulo)}">
                ${premiumBadge}
            </div>
            <div class="movie-meta">
                <h3>${escapeHtml(pelicula.titulo)}</h3>
                <span class="rating">${escapeHtml(pelicula.calificacion ?? '0.0')}</span>
            </div>
        `;

        card.addEventListener('click', () => {
            if (typeof openMovieModal === 'function') {
                openMovieModal(pelicula);
            } else if (!canAccessPremiumMovie(pelicula, getUserRole())) {
                alert('Esta película es exclusiva para usuarios Premium.');
            } else {
                window.location.href = `./movie-view.html?id=${pelicula.id}`;
            }
        });

        moviesGrid.appendChild(card);
    });
}

async function cargarPeliculas() {
    try {
        const peliculas = await fetchPeliculas('');
        renderPeliculas(peliculas);
    } catch (error) {
        console.error(error);
        if (moviesGrid) {
            moviesGrid.innerHTML = '<p class="no-results">Error al cargar películas. Verifica que el backend esté activo.</p>';
        }
        if (resultCount) resultCount.textContent = '0 resultados';
    }
}

async function buscarPeliculas() {
    const termino = searchInput?.value.trim() || '';
    const genero = genreSelect?.value || '';

    try {
        let peliculas;

        if (genero) {
            peliculas = await fetchPeliculas(`/genero/${encodeURIComponent(genero)}`);
            if (termino) {
                const busqueda = termino.toLowerCase();
                peliculas = peliculas.filter((p) =>
                    p.titulo.toLowerCase().includes(busqueda) ||
                    p.genero.toLowerCase().includes(busqueda)
                );
            }
        } else if (termino) {
            peliculas = await fetchPeliculas(`/titulo/${encodeURIComponent(termino)}`);
        } else {
            peliculas = await fetchPeliculas('');
        }

        renderPeliculas(peliculas);
    } catch (error) {
        console.error(error);
        alert(error.message || 'Error al buscar películas');
    }
}

searchButton?.addEventListener('click', (e) => {
    e.preventDefault();
    buscarPeliculas();
});

searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        buscarPeliculas();
    }
});

genreSelect?.addEventListener('change', buscarPeliculas);

window.getPeliculasActuales = () => peliculasActuales;
