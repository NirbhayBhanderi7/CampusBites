document.addEventListener('DOMContentLoaded', function () {
    const form = document.querySelector('.login-form');
    const errorMessage = document.getElementById('admin-login-error');
    if (!form) return;

    const adminCredentials = {
        email: 'admin@campusbites.com',
        password: 'admin123'
    };

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        const email = document.getElementById('admin-username').value.trim().toLowerCase();
        const password = document.getElementById('admin-password').value;
        errorMessage.hidden = true;

        if (!form.reportValidity()) return;
        if (password.length < 8) {
            errorMessage.textContent = 'Password must contain at least 8 characters.';
            errorMessage.hidden = false;
            return;
        }

        if (email === adminCredentials.email && password === adminCredentials.password) {
            sessionStorage.setItem('campusBites.adminLoggedIn', 'true');
            window.location.href = 'admin-dashboard.html';
        } else {
            errorMessage.textContent = 'Incorrect admin email or password.';
            errorMessage.hidden = false;
        }
    });
});
