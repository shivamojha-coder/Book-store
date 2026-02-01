// Common JavaScript functions

const API_BASE = 'http://localhost:3000/api';

// IMMEDIATE FIX: Clear invalid cart data as soon as script loads
(function() {
    try {
        const cartStr = localStorage.getItem('cart');
        if (cartStr) {
            const cart = JSON.parse(cartStr);
            if (!Array.isArray(cart)) {
                localStorage.removeItem('cart');
            } else {
                const validCart = cart.filter(item => {
                    return item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0;
                });
                if (validCart.length === 0) {
                    localStorage.removeItem('cart');
                } else if (validCart.length !== cart.length) {
                    localStorage.setItem('cart', JSON.stringify(validCart));
                }
            }
        }
    } catch (e) {
        localStorage.removeItem('cart');
    }
})();

// Get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Set token in localStorage
function setToken(token) {
    localStorage.setItem('token', token);
}

// Remove token from localStorage
function removeToken() {
    localStorage.removeItem('token');
}

// Get user from localStorage
function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Set user in localStorage
function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

// Get cart from localStorage
function getCart() {
    const cartStr = localStorage.getItem('cart');
    if (!cartStr || cartStr === 'null' || cartStr === 'undefined') {
        return [];
    }
    try {
        const cart = JSON.parse(cartStr);
        // Validate cart data - ensure it's an array
        if (!Array.isArray(cart)) {
            console.warn('Invalid cart data format, resetting...');
            localStorage.removeItem('cart');
            return [];
        }
        // Filter out any invalid items
        const validCart = cart.filter(item => {
            if (!item || typeof item !== 'object') return false;
            if (!item.bookId || typeof item.bookId !== 'string') return false;
            if (typeof item.quantity !== 'number' || item.quantity <= 0) return false;
            return true;
        });
        
        // If filtered cart is different, save it back
        if (validCart.length !== cart.length) {
            if (validCart.length === 0) {
                localStorage.removeItem('cart');
            } else {
                localStorage.setItem('cart', JSON.stringify(validCart));
            }
        }
        
        return validCart;
    } catch (error) {
        console.error('Error parsing cart:', error);
        localStorage.removeItem('cart');
        return [];
    }
}

// Set cart in localStorage
function setCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Add to cart
function addToCart(bookId, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.bookId === bookId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ bookId, quantity });
    }
    
    setCart(cart);
    updateCartCount();
    showNotification('Book added to cart!');
}

// Remove from cart
function removeFromCart(bookId) {
    const cart = getCart().filter(item => item.bookId !== bookId);
    setCart(cart);
    updateCartCount();
    showNotification('Book removed from cart!');
}

// Update cart quantity
function updateCartQuantity(bookId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.bookId === bookId);
    
    if (item) {
        if (quantity <= 0) {
            removeFromCart(bookId);
        } else {
            item.quantity = quantity;
            setCart(cart);
            updateCartCount();
        }
    }
}

// Get cart count
function getCartCount() {
    const cart = getCart();
    if (!Array.isArray(cart) || cart.length === 0) {
        return 0;
    }
    return cart.reduce((sum, item) => {
        if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
            return sum + item.quantity;
        }
        return sum;
    }, 0);
}

// Update cart count in UI
function updateCartCount() {
    // First ensure cart is clean
    const cart = getCart();
    
    // Calculate actual count
    const cartCount = cart.reduce((sum, item) => {
        if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
            return sum + item.quantity;
        }
        return sum;
    }, 0);
    
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        if (cartCount > 0) {
            el.textContent = cartCount;
            el.classList.add('show');
            el.style.display = 'flex';
            el.style.visibility = 'visible';
        } else {
            el.textContent = '0';
            el.classList.remove('show');
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            // Force hide with inline style
            el.setAttribute('style', 'display: none !important; visibility: hidden !important;');
        }
    });
    
    // Debug log
    if (cartCount > 0) {
        console.log('✅ Cart count:', cartCount, 'Items:', cart);
    } else {
        console.log('✅ Cart is empty - badge hidden');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '10000';
    notification.style.minWidth = '300px';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Format price
function formatPrice(price) {
    return `₹${price.toFixed(2)}`;
}

// Calculate discounted price
function getDiscountedPrice(price, discount) {
    return price - (price * discount / 100);
}

// API call helper
async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: error.message };
    }
}

// Check authentication
function checkAuth() {
    const token = getToken();
    const user = getUser();
    
    if (!token || !user) {
        window.location.href = '/login';
        return false;
    }
    return true;
}

// Clear cart completely
function clearCart() {
    localStorage.removeItem('cart');
    updateCartCount();
}

// Logout
function logout() {
    removeToken();
    localStorage.removeItem('user');
    setCart([]);
    updateCartCount();
    window.location.href = '/';
}

// Clear invalid cart items
function clearInvalidCartItems() {
    try {
        const cartStr = localStorage.getItem('cart');
        if (!cartStr) {
            return;
        }
        
        const cart = JSON.parse(cartStr);
        if (!Array.isArray(cart)) {
            console.log('Invalid cart format, clearing...');
            localStorage.removeItem('cart');
            return;
        }
        
        const validCart = cart.filter(item => {
            // Check if item has required properties
            if (!item || typeof item !== 'object') {
                return false;
            }
            if (!item.bookId || typeof item.bookId !== 'string') {
                return false;
            }
            if (typeof item.quantity !== 'number' || item.quantity <= 0) {
                return false;
            }
            return true;
        });
        
        if (validCart.length !== cart.length) {
            console.log(`Clearing ${cart.length - validCart.length} invalid cart items`);
            if (validCart.length === 0) {
                localStorage.removeItem('cart');
            } else {
                setCart(validCart);
            }
        }
    } catch (error) {
        console.error('Error clearing invalid cart items:', error);
        localStorage.removeItem('cart');
    }
}

// Function to force fix cart count display
function forceFixCartCount() {
    const cart = getCart();
    const actualCount = cart.reduce((sum, item) => {
        if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
            return sum + item.quantity;
        }
        return sum;
    }, 0);
    
    const badges = document.querySelectorAll('.cart-count');
    badges.forEach(badge => {
        if (actualCount > 0) {
            badge.textContent = actualCount;
            badge.style.display = 'flex';
            badge.style.visibility = 'visible';
            badge.classList.add('show');
        } else {
            badge.textContent = '0';
            badge.style.display = 'none';
            badge.style.visibility = 'hidden';
            badge.classList.remove('show');
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Clear any invalid cart items first
    clearInvalidCartItems();
    
    // Force fix cart count multiple times to ensure it works
    forceFixCartCount();
    updateCartCount();
    
    // Also update after delays to ensure DOM is ready
    setTimeout(() => {
        forceFixCartCount();
        updateCartCount();
    }, 100);
    
    setTimeout(() => {
        forceFixCartCount();
        updateCartCount();
    }, 500);
    
    // Update login/logout button
    const user = getUser();
    const authButtons = document.querySelectorAll('.auth-buttons');
    authButtons.forEach(container => {
        if (user) {
            container.innerHTML = `
                <span style="margin-right: 1rem;">Hello, ${user.name || 'User'}</span>
                <button class="btn btn-secondary" onclick="logout()">Logout</button>
            `;
        } else {
            container.innerHTML = `
                <a href="/signup" class="btn btn-secondary" style="margin-right: 0.5rem;">Sign Up</a>
                <a href="/login" class="btn btn-primary">Login</a>
            `;
        }
    });
});

// Run immediately when script loads (before DOM ready)
if (document.readyState === 'loading') {
    // DOM is still loading
    clearInvalidCartItems();
} else {
    // DOM is already loaded
    clearInvalidCartItems();
    setTimeout(forceFixCartCount, 50);
}

// Also update cart count when page becomes visible (in case of tab switching)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        clearInvalidCartItems();
        forceFixCartCount();
        updateCartCount();
    }
});

// Run fix on window load as well
window.addEventListener('load', () => {
    clearInvalidCartItems();
    forceFixCartCount();
    updateCartCount();
});


