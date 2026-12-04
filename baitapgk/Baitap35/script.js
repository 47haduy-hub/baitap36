const form = document.getElementById('register-form');
const nameEl = document.getElementById('name');
const emailEl = document.getElementById('email');
const passEl = document.getElementById('password');
const termsEl = document.getElementById('terms');
const successEl = document.getElementById('success');
const STORAGE_KEY = 'users';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASS_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function setError(input, id, message) {
  document.getElementById(id).textContent = message;
  if (input.type !== 'checkbox') input.classList.toggle('invalid', !!message);
  return !message;
}

function validate() {
  const name = nameEl.value.trim();
  const email = emailEl.value.trim();
  const pass = passEl.value;
  const ok = [
    setError(nameEl, 'name-error', name.length >= 2 ? '' : 'Vui lòng nhập tên (ít nhất 2 ký tự).'),
    setError(emailEl, 'email-error', EMAIL_RE.test(email) ? '' : 'Email không hợp lệ.'),
    setError(passEl, 'password-error', PASS_RE.test(pass) ? '' : 'Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.'),
    setError(termsEl, 'terms-error', termsEl.checked ? '' : 'Bạn phải đồng ý với điều khoản.')
  ];
  return ok.every(Boolean);
}

// Băm mật khẩu SHA-256 + salt ngẫu nhiên: không lưu mật khẩu gốc
async function hashPassword(password) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes, b => b.toString(16).padStart(2, '0')).join('');
  const data = new TextEncoder().encode(salt + password);
  const buf = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  return { salt, hash };
}

function loadUsers() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();          // chặn trình duyệt tải lại trang
  successEl.textContent = '';
  if (!validate()) return;

  const email = emailEl.value.trim().toLowerCase();
  const users = loadUsers();
  if (users.some(u => u.email === email)) {
    setError(emailEl, 'email-error', 'Email này đã được đăng ký.');
    return;
  }

  const user = { name: nameEl.value.trim(), email, createdAt: new Date().toISOString() };
  try {
    Object.assign(user, await hashPassword(passEl.value));
    users.push(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    successEl.textContent = 'Đăng ký thành công!';
    form.reset();
  } catch (err) {
    successEl.textContent = '';
    setError(emailEl, 'email-error', 'Không thể lưu dữ liệu. Hãy thử lại.');
  }
});

// Kiểm tra ngay khi rời khỏi ô nhập để người dùng sửa sớm
[nameEl, emailEl, passEl].forEach(el => el.addEventListener('blur', () => { if (el.value) validate(); }));
termsEl.addEventListener('change', () => { if (termsEl.checked) setError(termsEl, 'terms-error', ''); });
