// Login page functionality

let loginIdentifier = '';

// Password-based login
async function loginWithPassword() {
    const email = document.getElementById('emailInputPassword').value;
    const password = document.getElementById('passwordInput').value;
    
    if (!email || !password) {
        showMessage('Please enter both email and password', 'error');
        return;
    }

    const response = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });

    if (response.success) {
        setToken(response.token);
        setUser(response.user);
        showMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            const redirectUrl = new URLSearchParams(window.location.search).get('redirect') || '/';
            window.location.href = redirectUrl;
        }, 1000);
    } else {
        showMessage(response.message || 'Login failed', 'error');
    }
}

// Switch between login modes
function switchToOTPLogin() {
    document.getElementById('passwordLogin').style.display = 'none';
    document.getElementById('emailLogin').style.display = 'block';
}

function switchToPasswordLogin() {
    document.getElementById('emailLogin').style.display = 'none';
    document.getElementById('otpVerification').style.display = 'none';
    document.getElementById('passwordLogin').style.display = 'block';
}

async function sendEmailOTP() {
    const email = document.getElementById('emailInput').value;
    if (!email) {
        showMessage('Please enter your email', 'error');
        return;
    }

    loginIdentifier = email;
    const response = await apiCall('/auth/send-email-otp', {
        method: 'POST',
        body: JSON.stringify({ email })
    });

    if (response.success) {
        document.getElementById('emailLogin').style.display = 'none';
        document.getElementById('otpVerification').style.display = 'block';
        showMessage('OTP sent to your email! Please check your inbox.', 'success');
    } else {
        showMessage(response.message || 'Failed to send OTP', 'error');
    }
}

async function verifyOTP() {
    const otp = document.getElementById('otpInput').value;
    if (!otp || otp.length !== 6) {
        showMessage('Please enter a valid 6-digit OTP', 'error');
        return;
    }

    const response = await apiCall('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: loginIdentifier, otp })
    });

    if (response.success) {
        setToken(response.token);
        setUser(response.user);
        showMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            const redirectUrl = new URLSearchParams(window.location.search).get('redirect') || '/';
            window.location.href = redirectUrl;
        }, 1000);
    } else {
        showMessage(response.message || 'Invalid OTP', 'error');
    }
}

function showMessage(message, type) {
    const container = document.getElementById('loginMessage');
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


