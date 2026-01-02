const API_URL = 'http://localhost:8000';

// Set current year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Track if user is in register mode
let isRegisterMode = false;

const authForm = document.querySelector('.auth-form');
const heading = document.querySelector('.auth-card h1');
const subtitle = document.querySelector('.auth-card p');
const submitBtn = authForm.querySelector('button[type="submit"]');
const toggleLink = document.querySelector('.auth-link');

// Toggle between login and register
function toggleMode() {
    isRegisterMode = !isRegisterMode;

    if (isRegisterMode) {
        heading.textContent = 'Create Account 🎉';
        subtitle.textContent = 'Join QuickBite to start ordering delicious food';
        submitBtn.textContent = 'Create Account';
        toggleLink.textContent = 'Sign in';

        // Add name field if not exists
        if (!authForm.querySelector('input[name="name"]')) {
            const nameLabel = document.createElement('label');
            nameLabel.innerHTML = 'Full Name<input type="text" name="name" placeholder="John Doe" required>';
            authForm.insertBefore(nameLabel, authForm.firstElementChild);
        }
    } else {
        heading.textContent = 'Welcome back 👋';
        subtitle.textContent = 'Sign in to track orders and reorder faster';
        submitBtn.textContent = 'Sign in';
        toggleLink.textContent = 'Create account';

        // Remove name field
        const nameField = authForm.querySelector('input[name="name"]');
        if (nameField) {
            nameField.parentElement.remove();
        }
    }
}

// Attach toggle event
toggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    toggleMode();
});

// Form submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = authForm.querySelector('input[name="email"]').value;
    const password = authForm.querySelector('input[name="password"]').value;

    if (isRegisterMode) {
        // Register
        const name = authForm.querySelector('input[name="name"]').value;

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Registration failed');
            }

            alert('✅ Account created successfully! Please sign in.');
            toggleMode();
            authForm.reset();
        } catch (error) {
            console.error('Error:', error);
            alert('❌ ' + (error.message || 'Registration failed'));
        }
    } else {
        // Login
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        try {
            const response = await fetch(`${API_URL}/auth/token`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Invalid email or password');
            }

            const data = await response.json();
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('userEmail', email);

            // Show success and redirect
            alert('✅ Logged in successfully!');
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Login failed. Please check your credentials.');
        }
    }
});
