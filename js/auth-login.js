const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const correo = document.getElementById('loginEmail').value.trim();
    const contrasenia = document.getElementById('loginPassword').value.trim();
    const rememberMe = document.getElementById('rememberMe')?.checked;

    if (!correo || !contrasenia) {
        alert('Por favor completa todos los campos');
        return;
    }

    if (!isValidEmail(correo)) {
        alert('Por favor ingresa un correo válido');
        return;
    }

    try {
        const response = await fetch(`${AUTH_API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombreUsuario: correo, correo, contrasenia })
        });

        const data = await parseApiResponse(response);

        if (!response.ok) {
            throw new Error(data.mensaje || data.errores?.[0]?.msg || 'Error al iniciar sesión');
        }

        saveSession(data, rememberMe);
        if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
        } else {
            localStorage.removeItem('rememberMe');
        }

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
