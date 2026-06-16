const usersTableBody = document.getElementById('usersTableBody');
const statusMessage = document.getElementById('statusMessage');

function showStatus(message, type) {
    if (!statusMessage) return;
    statusMessage.textContent = message;
    statusMessage.className = 'status-message show ' + type;
    setTimeout(function () {
        statusMessage.classList.remove('show');
    }, 4000);
}

function createBadge(text, className) {
    var span = document.createElement('span');
    span.className = 'badge ' + className;
    span.textContent = text;
    return span;
}

function createActionButton(label, className, dataset) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.textContent = label;
    Object.keys(dataset).forEach(function (key) {
        btn.dataset[key] = dataset[key];
    });
    return btn;
}

function renderUsers(usuarios) {
    usersTableBody.innerHTML = '';

    if (!usuarios.length) {
        var emptyRow = document.createElement('tr');
        var emptyCell = document.createElement('td');
        emptyCell.colSpan = 6;
        emptyCell.className = 'table-empty';
        emptyCell.textContent = 'No hay usuarios registrados.';
        emptyRow.appendChild(emptyCell);
        usersTableBody.appendChild(emptyRow);
        return;
    }

    var currentUserId = getUserId();

    usuarios.forEach(function (usuario) {
        var row = document.createElement('tr');
        var isAdmin = usuario.rol === 'admin';
        var isPremium = usuario.rol === 'premium';

        [usuario.id, usuario.nombreUsuario, usuario.correo].forEach(function (value) {
            var td = document.createElement('td');
            td.textContent = value;
            row.appendChild(td);
        });

        var rolTd = document.createElement('td');
        if (isAdmin) rolTd.appendChild(createBadge('Administrador', 'badge-admin'));
        else if (isPremium) rolTd.appendChild(createBadge('Premium', 'badge-premium'));
        else rolTd.appendChild(createBadge('Usuario', 'badge-user'));
        row.appendChild(rolTd);

        var premiumTd = document.createElement('td');
        if (isAdmin) premiumTd.appendChild(createBadge('Admin', 'badge-admin'));
        else if (isPremium || usuario.esPremium) premiumTd.appendChild(createBadge('Sí', 'badge-yes'));
        else premiumTd.appendChild(createBadge('No', 'badge-no'));
        row.appendChild(premiumTd);

        var actionsTd = document.createElement('td');
        var actionsCell = document.createElement('div');
        actionsCell.className = 'actions-cell';

        if (isAdmin) {
            actionsCell.appendChild(createBadge('Protegido', 'badge-admin'));
        } else {
            if (isPremium) {
                actionsCell.appendChild(createActionButton('Quitar Premium', 'btn btn-outline btn-remove-premium', { id: usuario.id }));
            } else {
                actionsCell.appendChild(createActionButton('Hacer Premium', 'btn btn-gold btn-make-premium', { id: usuario.id }));
            }
            if (String(usuario.id) !== String(currentUserId)) {
                actionsCell.appendChild(createActionButton('Eliminar', 'btn btn-danger btn-delete-user', {
                    id: usuario.id,
                    name: usuario.nombreUsuario
                }));
            }
        }

        actionsTd.appendChild(actionsCell);
        row.appendChild(actionsTd);
        usersTableBody.appendChild(row);
    });

    bindActionButtons();
}

function bindActionButtons() {
    document.querySelectorAll('.btn-make-premium').forEach(function (btn) {
        btn.addEventListener('click', function () {
            cambiarRol(btn.dataset.id, 'premium');
        });
    });

    document.querySelectorAll('.btn-remove-premium').forEach(function (btn) {
        btn.addEventListener('click', function () {
            cambiarRol(btn.dataset.id, 'user');
        });
    });

    document.querySelectorAll('.btn-delete-user').forEach(function (btn) {
        btn.addEventListener('click', function () {
            eliminarUsuario(btn.dataset.id, btn.dataset.name);
        });
    });
}

async function cargarUsuarios() {
    try {
        var result = await apiFetch(USERS_API_BASE);

        if (handleUnauthorized(result.response)) return;

        if (result.response.status === 403) {
            window.location.href = './home.html';
            return;
        }

        if (!result.response.ok) {
            throw new Error(result.data.mensaje || 'Error al cargar usuarios');
        }

        renderUsers(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
        usersTableBody.innerHTML = '';
        var row = document.createElement('tr');
        var cell = document.createElement('td');
        cell.colSpan = 6;
        cell.className = 'table-error';
        cell.textContent = error.message;
        row.appendChild(cell);
        usersTableBody.appendChild(row);
    }
}

async function cambiarRol(id, rol) {
    try {
        var result = await apiFetch(USERS_API_BASE + '/' + id + '/rol', {
            method: 'PATCH',
            body: JSON.stringify({ rol: rol })
        });

        if (!result.response.ok) {
            throw new Error(result.data.mensaje || 'No se pudo actualizar el rol');
        }

        showStatus(result.data.mensaje || 'Rol actualizado', 'success');
        cargarUsuarios();
    } catch (error) {
        showStatus(error.message, 'error');
    }
}

async function eliminarUsuario(id, nombre) {
    if (!confirm('¿Eliminar al usuario "' + nombre + '"? Esta acción no se puede deshacer.')) {
        return;
    }

    try {
        var result = await apiFetch(USERS_API_BASE + '/' + id, {
            method: 'DELETE'
        });

        if (!result.response.ok) {
            throw new Error(result.data.mensaje || 'No se pudo eliminar el usuario');
        }

        showStatus(result.data.mensaje || 'Usuario eliminado', 'success');
        cargarUsuarios();
    } catch (error) {
        showStatus(error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', function () {
    if (!requireAdmin()) return;
    setupLogoutHandlers();
    setupAdminNav('.nav-actions');
    cargarUsuarios();
});
