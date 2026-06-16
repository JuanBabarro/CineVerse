var API_URL = 'http://localhost:3000';
var AUTH_API_BASE = API_URL + '/api/autenticacion';
var MOVIES_API_BASE = API_URL + '/PelisHD';
var USERS_API_BASE = API_URL + '/api/usuarios';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

function getUserRole() {
    return localStorage.getItem('userRole') || sessionStorage.getItem('userRole') || '';
}

function getUserId() {
    return localStorage.getItem('userId') || sessionStorage.getItem('userId') || '';
}

function getAuthHeaders() {
    var token = getToken();
    return token ? { Authorization: 'Bearer ' + token } : {};
}

function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('rememberMe');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userId');
}

function saveSession(data, rememberMe) {
    var storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('token', data.tokenAcceso);
    storage.setItem('userRole', data.usuario?.rol || 'user');
    storage.setItem('userName', data.usuario?.nombreUsuario || '');
    storage.setItem('userId', String(data.usuario?.id || ''));

    if (!rememberMe) {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
    }
}

function escapeHtml(text) {
    if (text == null) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function handleUnauthorized(response) {
    if (response && response.status === 401) {
        clearSession();
        window.location.href = './auth-login.html';
        return true;
    }
    return false;
}

function requireAuth(redirectTo) {
    if (!getToken()) {
        window.location.href = redirectTo || './auth-login.html';
        return false;
    }
    return true;
}

function requireAdmin(redirectTo) {
    if (!requireAuth()) return false;
    if (getUserRole() !== 'admin') {
        window.location.href = redirectTo || './home.html';
        return false;
    }
    return true;
}

function isPremiumUser(role) {
    return role === 'premium' || role === 'admin';
}

function canAccessPremiumMovie(pelicula, role) {
    if (!pelicula || !pelicula.esPremium) return true;
    return isPremiumUser(role);
}

function setupLogoutHandlers() {
    document.querySelectorAll('a[href="auth-login.html"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            clearSession();
            window.location.href = './auth-login.html';
        });
    });
}

function createAdminNavLink(href, className, iconClass, label) {
    var link = document.createElement('a');
    link.href = href;
    link.className = className;
    var icon = document.createElement('i');
    icon.className = iconClass;
    link.appendChild(icon);
    link.appendChild(document.createTextNode(' ' + label));
    return link;
}

function setupAdminNav(containerSelector) {
    if (getUserRole() !== 'admin') return;

    var container = document.querySelector(containerSelector || '.nav-actions, .movies-actions');
    if (!container) return;

    var logoutBtn = container.querySelector('a[href="auth-login.html"]');

    if (!container.querySelector('.btn-add-movie')) {
        var addMovieLink = createAdminNavLink(
            './add-movie.html',
            'btn btn-outline btn-add-movie',
            'fas fa-plus-circle',
            'Agregar Película'
        );
        if (logoutBtn) container.insertBefore(addMovieLink, logoutBtn);
        else container.appendChild(addMovieLink);
    }

    if (!container.querySelector('.btn-admin')) {
        var adminLink = createAdminNavLink(
            './admin-users.html',
            'btn btn-outline btn-admin',
            'fas fa-users-cog',
            'Administrar Usuarios'
        );
        if (logoutBtn) container.insertBefore(adminLink, logoutBtn);
        else container.appendChild(adminLink);
    }
}

async function parseApiResponse(response) {
    var text = await response.text();
    if (!text) return {};
    try {
        return JSON.parse(text);
    } catch (e) {
        return { mensaje: String(text).slice(0, 200) };
    }
}

async function apiFetchForm(url, formData) {
    var response = await fetch(url, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData
    });
    if (handleUnauthorized(response)) {
        return { response: response, data: {} };
    }
    var data = await parseApiResponse(response);
    return { response: response, data: data };
}

async function apiFetch(url, options) {
    var response = await fetch(url, Object.assign({}, options || {}, {
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders(), (options && options.headers) || {})
    }));
    if (handleUnauthorized(response)) {
        return { response: response, data: {} };
    }
    var data = await parseApiResponse(response);
    return { response: response, data: data };
}
