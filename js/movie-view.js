const movieTitle = document.getElementById('movieTitle');
const moviePoster = document.getElementById('moviePoster');
const movieGenre = document.getElementById('movieGenre');
const movieClassification = document.getElementById('movieClassification');
const movieRating = document.getElementById('movieRating');
const movieYear = document.getElementById('movieYear');
const movieDuration = document.getElementById('movieDuration');
const movieDirector = document.getElementById('movieDirector');
const movieDescription = document.getElementById('movieDescription');
const trailerLink = document.getElementById('trailerLink');

function getMovieIdFromQuery() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id'), 10);
}

function updatePageTitle(title) {
    document.title = `CineVerse - ${title}`;
}

function formatClassification(isPremium) {
    return isPremium ? 'Premium' : 'Estándar';
}

function buildTrailerUrl(movie) {
    if (movie.trailerUrl) {
        return movie.trailerUrl;
    }
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.titulo + ' trailer')}`;
}

function renderMovie(movie) {
    if (!movie) {
        movieTitle.textContent = 'Película no encontrada';
        movieDescription.textContent = 'No se encontró la información de la película seleccionada.';
        return;
    }

    movieTitle.textContent = movie.titulo;
    moviePoster.src = `../images/${encodeURI(movie.imagen || 'prodigy.avif')}`;
    moviePoster.alt = movie.titulo;
    movieGenre.textContent = movie.genero || 'Género';
    movieClassification.textContent = formatClassification(movie.esPremium);
    movieRating.innerHTML = `<i class="fas fa-star"></i> ${movie.calificacion ?? '0.0'}`;
    movieYear.textContent = movie.anio ? `${movie.anio}` : 'Año';
    movieDuration.textContent = movie.duracion || 'Duración no disponible';
    if (movieDirector) movieDirector.textContent = movie.director ? `Dir: ${movie.director}` : 'Director N/D';
    movieDescription.textContent = movie.descripcion || 'Descripción no disponible.';

    const trailerUrl = buildTrailerUrl(movie);
    trailerLink.href = trailerUrl;
    trailerLink.innerHTML = `
        <div class="player-frame-inner">
            <div class="player-icon">
                <i class="fas fa-play"></i>
            </div>
            <div class="player-text">
                <strong>Reproducir tráiler</strong>
                <span id="trailerLabel">${movie.trailerUrl ? 'Trailer oficial' : 'Buscar trailer en YouTube'}</span>
            </div>
        </div>
    `;
    updatePageTitle(movie.titulo);
}

function showError(message) {
    movieTitle.textContent = 'Película no encontrada';
    movieDescription.textContent = message;
    moviePoster.src = '../images/prodigy.avif';
    moviePoster.alt = 'Portada no disponible';
    trailerLink.href = 'https://www.youtube.com/results?search_query=peli+no+disponible';
    trailerLink.innerHTML = `
        <div class="player-frame-inner">
            <div class="player-icon">
                <i class="fas fa-play"></i>
            </div>
            <div class="player-text">
                <strong>Reproducir tráiler</strong>
                <span id="trailerLabel">Abrir en YouTube</span>
            </div>
        </div>
    `;
}

function redirectToLogin() {
    window.location.href = './auth-login.html';
}

async function fetchMovieFromApi(id) {
    try {
        const token = getToken();
        if (!token) {
            return { status: 401, message: 'Debes iniciar sesión para ver esta película.' };
        }

        const response = await fetch(`${MOVIES_API_BASE}/${id}`, {
            headers: getAuthHeaders()
        });

        if (response.ok) {
            return { status: 200, data: await response.json() };
        }

        const errorData = await response.json().catch(() => ({}));
        return {
            status: response.status,
            message: errorData.message || errorData.mensaje || errorData.detail || 'Error al obtener la película.'
        };
    } catch (error) {
        console.warn('No se pudo obtener la película desde el backend:', error);
        return { status: 0, message: 'No se pudo contactar al backend. Verifica que el servidor esté activo en el puerto 3000.' };
    }
}

async function initMovieView() {
    if (!requireAuth()) return;

    setupLogoutHandlers();
    setupAdminNav('.nav-actions');

    const movieId = getMovieIdFromQuery();
    if (!movieId) {
        showError('El identificador de película no es válido.');
        return;
    }

    const movieFromApi = await fetchMovieFromApi(movieId);
    if (movieFromApi.status === 200) {
        renderMovie(movieFromApi.data);
        return;
    }

    if (movieFromApi.status === 401) {
        clearSession();
        redirectToLogin();
        return;
    }

    if (movieFromApi.status === 403) {
        showError(movieFromApi.message || 'Esta película es exclusiva para usuarios Premium.');
        return;
    }

    if (movieFromApi.status === 404) {
        showError(movieFromApi.message);
        return;
    }

    showError(movieFromApi.message || 'No se pudo cargar la película.');
}

window.addEventListener('DOMContentLoaded', initMovieView);
