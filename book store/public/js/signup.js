// Signup page functionality

document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const gender = document.getElementById('gender').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    const response = await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
            name,
            email,
            gender,
            password
        })
    });
    
    if (response.success) {
        showMessage('Signup successful! Redirecting to login...', 'success');
        setTimeout(() => {
            window.location.href = '/login';
        }, 2000);
    } else {
        showMessage(response.message || 'Signup failed', 'error');
    }
});

function showMessage(message, type) {
    const container = document.getElementById('signupMessage');
    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// Check if already logged in
document.addEventListener('DOMContentLoaded', () => {
    if (getToken() && getUser()) {
        window.location.href = '/';
    }
});

