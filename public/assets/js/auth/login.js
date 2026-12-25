// Frontend preview only. Never authenticate or store credentials here.
const form = document.getElementById('login');
const password = document.getElementById('pass');
const toggle = document.getElementById('toggle');
const notice = document.getElementById('notice');
form.addEventListener('submit', (event) => {
    event.preventDefault();
    notice.textContent = 'Preview desain: autentikasi belum diaktifkan.';
});
toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Sembunyi' : 'Lihat';
    toggle.setAttribute('aria-pressed', String(show));
});
for (const id of ['forgot', 'help']) {
    document.getElementById(id).addEventListener('click', (event) => {
        event.preventDefault();
        notice.textContent = 'Silakan hubungi Administrator pondok untuk bantuan akun.';
    });
}
form.querySelector('.submit').disabled = false;
