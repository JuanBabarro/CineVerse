const movieModal = document.querySelector('.movie-modal');
const modalBackdrop = document.querySelector('.modal-backdrop');
const modalClose = document.querySelector('.modal-close');
const modalPoster = document.querySelector('.modal-poster');
const modalTitle = document.querySelector('.modal-title');
const modalDescription = document.querySelector('.modal-description');
const modalRating = document.querySelector('.modal-rating');
const modalYear = document.querySelector('.modal-year');
const modalGenre = document.getElementById('modalGenre');
const modalClassification = document.getElementById('modalClassification');
const modalDuration = document.getElementById('modalDuration');
const modalDirector = document.getElementById('modalDirector');
const btnView = document.querySelector('.btn-view');

const premiumModal = document.getElementById('premiumModal');
const premiumModalBackdrop = document.querySelector('.premium-modal-backdrop');
const premiumModalCloseButtons = document.querySelectorAll('.premium-modal-close');
const premiumModalMessage = document.getElementById('premiumModalMessage');

let peliculaModalActual = null;

function formatClassification(esPremium) {
    return esPremium ? 'Premium' : 'Estándar';
}

function openMovieModal(pelicula) {
    if (!movieModal || !pelicula) return;

    peliculaModalActual = pelicula;
    modalTitle.textContent = pelicula.titulo;
    modalDescription.textContent = pelicula.descripcion || 'Descripción no disponible.';
    modalRating.textContent = pelicula.calificacion ?? '0.0';
    modalYear.textContent = pelicula.anio ?? '';
    if (modalDuration) modalDuration.textContent = pelicula.duracion || 'Duración N/D';
    if (modalDirector) modalDirector.textContent = pelicula.director ? 'Dir: ' + pelicula.director : 'Director N/D';
    if (modalGenre) modalGenre.textContent = pelicula.genero || 'Género';
    if (modalClassification) {
        modalClassification.textContent = formatClassification(pelicula.esPremium);
        modalClassification.className = 'modal-classification ' + (pelicula.esPremium ? 'premium' : 'standard');
    }

    const imagen = pelicula.imagen || 'prodigy.avif';
    modalPoster.innerHTML = '';
    const img = document.createElement('img');
    img.src = '../images/' + encodeURI(imagen);
    img.alt = pelicula.titulo || 'Portada';
    modalPoster.appendChild(img);

    movieModal.classList.add('open');
    movieModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    if (!movieModal) return;
    movieModal.classList.remove('open');
    movieModal.setAttribute('aria-hidden', 'true');
    peliculaModalActual = null;
}

function openPremiumBlockedModal(pelicula) {
    if (!premiumModal) {
        alert('Esta película es exclusiva para usuarios Premium. Mejora tu suscripción para verla.');
        return;
    }

    if (premiumModalMessage) {
        premiumModalMessage.textContent = `"${pelicula.titulo}" es contenido Premium. Necesitas una suscripción Premium para ver el tráiler y los detalles completos.`;
    }

    premiumModal.classList.add('open');
    premiumModal.setAttribute('aria-hidden', 'false');
}

function closePremiumModal() {
    if (!premiumModal) return;
    premiumModal.classList.remove('open');
    premiumModal.setAttribute('aria-hidden', 'true');
}

btnView?.addEventListener('click', () => {
    if (!peliculaModalActual?.id) return;

    const role = getUserRole();
    if (!canAccessPremiumMovie(peliculaModalActual, role)) {
        closeModal();
        openPremiumBlockedModal(peliculaModalActual);
        return;
    }

    window.location.href = `./movie-view.html?id=${peliculaModalActual.id}`;
});

modalClose?.addEventListener('click', closeModal);
modalBackdrop?.addEventListener('click', closeModal);
premiumModalCloseButtons.forEach(function (btn) {
    btn.addEventListener('click', closePremiumModal);
});
premiumModalBackdrop?.addEventListener('click', closePremiumModal);

window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeModal();
        closePremiumModal();
    }
});

window.openMovieModal = openMovieModal;
