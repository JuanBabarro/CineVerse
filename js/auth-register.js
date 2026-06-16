const registerForm = document.getElementById('registerForm');

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombreUsuario = document.getElementById('registerName').value.trim();
    const correo = document.getElementById('registerEmail').value.trim();
    const contrasenia = document.getElementById('registerPassword').value.trim();
    const confirmar = document.getElementById('registerConfirmPassword').value.trim();
    const acepta = document.getElementById('acceptTerms').checked;

    if (!nombreUsuario || !correo || !contrasenia || !confirmar) {
        alert('Por favor completa todos los campos');
        return;
    }

    if (!isValidEmail(correo)) {
        alert('Por favor ingresa un correo válido');
        return;
    }

    if (contrasenia.length < 8) {
        alert('La contraseña debe tener al menos 8 caracteres');
        return;
    }

    if (!acepta) {
        alert('Debes aceptar los términos.');
        return;
    }

    if (contrasenia !== confirmar) {
        alert('Las contraseñas no coinciden.');
        return;
    }

    try {
        const response = await fetch(`${AUTH_API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombreUsuario, correo, contrasenia })
        });

        const data = await parseApiResponse(response);

        if (!response.ok) {
            throw new Error(data.mensaje || data.errores?.[0]?.msg || 'Error al registrarse');
        }

        saveSession(data, false);
        window.location.href = './home.html';
    } catch (error) {
        alert(error.message);
    }
});

document.addEventListener('DOMContentLoaded', function () {
    if (getToken()) {
        window.location.href = './home.html';
    }
});
