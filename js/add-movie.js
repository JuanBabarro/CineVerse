const addMovieForm = document.getElementById('addMovieForm');
const statusMessage = document.getElementById('statusMessage');
const imageInput = document.getElementById('imagen');
const imagePreview = document.getElementById('imagePreview');
const submitBtn = document.getElementById('submitBtn');

function showStatus(message, type) {
    if (!statusMessage) return;
    statusMessage.textContent = message;
    statusMessage.className = 'status-message show ' + type;
}

function previewImage(file) {
    if (!file || !imagePreview) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        imagePreview.classList.add('has-image');
        imagePreview.innerHTML = '';
        const img = document.createElement('img');
        img.src = e.target.result;
        img.alt = 'Vista previa de portada';
        imagePreview.appendChild(img);
    };
    reader.readAsDataURL(file);
}

function validateMovieForm() {
    const titulo = document.getElementById('titulo').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const genero = document.getElementById('genero').value;
    const director = document.getElementById('director').value.trim();
    const anio = Number(document.getElementById('anio').value);
    const duracion = document.getElementById('duracion').value.trim();
    const calificacion = Number(document.getElementById('calificacion').value);
    const trailerUrl = document.getElementById('trailerUrl').value.trim();
    const imagen = imageInput?.files?.[0];

    if (!titulo || !descripcion || !genero || !director || !duracion) {
        return 'Completa todos los campos obligatorios.';
    }
    if (!anio || anio < 1888 || anio > 2100) {
        return 'Ingresa un año válido.';
    }
    if (Number.isNaN(calificacion) || calificacion < 0 || calificacion > 10) {
        return 'La calificación debe estar entre 0 y 10.';
    }
    if (trailerUrl && !/^https?:\/\/.+/i.test(trailerUrl)) {
        return 'La URL del tráiler debe comenzar con http:// o https://';
    }
    if (!imagen) {
        return 'Debes seleccionar una imagen de portada.';
    }
    return null;
}

imageInput?.addEventListener('change', function () {
    const file = imageInput.files && imageInput.files[0];
    if (file) previewImage(file);
});

addMovieForm?.addEventListener('submit', async function (e) {
    e.preventDefault();

    const validationError = validateMovieForm();
    if (validationError) {
        showStatus(validationError, 'error');
        return;
    }

    const imagen = imageInput.files[0];
    const formData = new FormData();
    formData.append('titulo', document.getElementById('titulo').value.trim());
    formData.append('descripcion', document.getElementById('descripcion').value.trim());
    formData.append('genero', document.getElementById('genero').value);
    formData.append('director', document.getElementById('director').value.trim());
    formData.append('anio', document.getElementById('anio').value);
    formData.append('duracion', document.getElementById('duracion').value.trim());
    formData.append('calificacion', document.getElementById('calificacion').value);
    formData.append('esPremium', document.getElementById('esPremium').value);
    formData.append('trailerUrl', document.getElementById('trailerUrl').value.trim());
    formData.append('imagen', imagen);

    submitBtn.disabled = true;
    submitBtn.textContent = 'Guardando...';

    try {
        const result = await apiFetchForm(MOVIES_API_BASE, formData);

        if (!result.response.ok) {
            const msg = result.data.mensaje || result.data.errores?.[0]?.msg || 'Error al crear la película';
            throw new Error(msg);
        }

        showStatus(result.data.mensaje || 'Película creada correctamente', 'success');

        setTimeout(function () {
            window.location.href = './home.html';
        }, 1200);
    } catch (error) {
        showStatus(error.message, 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Película';
    }
});

document.addEventListener('DOMContentLoaded', function () {
    if (!requireAdmin()) return;
    setupLogoutHandlers();
    setupAdminNav('.nav-actions');
});
