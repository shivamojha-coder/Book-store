// Cart page functionality

let cartBooks = [];

async function loadCart() {
    try {
        // First, aggressively clear invalid cart items
        clearInvalidCartItems();
        
        // Force update cart count to ensure badge is correct
        if (typeof updateCartCount === 'function') {
            updateCartCount();
        }
        
        const cart = getCart();
        console.log('[Cart Debug] Cart data from localStorage:', cart);
        console.log('[Cart Debug] Cart count:', cart.length);
        
        // Calculate actual valid count
        const validCartCount = cart.reduce((sum, item) => {
            if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
                return sum + item.quantity;
            }
            return sum;
        }, 0);
        
        console.log('[Cart Debug] Valid cart count:', validCartCount);
        
        // Show loading state
        const cartItemsElement = document.getElementById('cartItems');
        if (!cartItemsElement) {
            console.error('[Cart Debug] cartItems element not found!');
            return;
        }
        
        // If cart is empty or has no valid items, show empty message
        if (cart.length === 0 || validCartCount === 0) {
            // Clear any invalid data
            localStorage.removeItem('cart');
            updateCartCount();
            
            cartItemsElement.innerHTML = `
                <div style="text-align: center; padding: 4rem;">
                    <h2>Your cart is empty</h2>
                    <p style="margin: 1rem 0;">Add some books to your cart to continue shopping.</p>
                    <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
            const summaryEl = document.getElementById('cartSummary');
            if (summaryEl) {
                summaryEl.style.display = 'none';
            }
            return;
        }

        // Show loading
        cartItemsElement.innerHTML = `
            <div style="text-align: center; padding: 4rem;">
                <div class="spinner"></div>
                <p style="margin-top: 1rem;">Loading your cart items...</p>
            </div>
        `;

        // Fetch book details for all items in cart
        const bookIds = cart.map(item => item.bookId);
        console.log('[Cart Debug] Book IDs to fetch:', bookIds);
        
        const bookPromises = bookIds.map(async (bookId) => {
            try {
                console.log('[Cart Debug] Fetching book:', bookId);
                const response = await apiCall(`/books/${bookId}`);
                console.log('[Cart Debug] Response for', bookId, ':', response);
                
                if (!response) {
                    console.error('[Cart Debug] No response for book:', bookId);
                    return null;
                }
                
                if (!response.success) {
                    console.error('[Cart Debug] API call failed for book:', bookId, response.message);
                    return null;
                }
                
                if (!response.book) {
                    console.error('[Cart Debug] No book data in response for:', bookId);
                    return null;
                }
                
                return response.book;
            } catch (error) {
                console.error('[Cart Debug] Error fetching book', bookId, ':', error);
                return null;
            }
        });
        
        const books = await Promise.all(bookPromises);
        console.log('[Cart Debug] All books fetched:', books);

        cartBooks = books.filter(book => book !== null);
        console.log('[Cart Debug] Filtered cart books:', cartBooks.length, 'items');
        
        if (cartBooks.length === 0) {
            // Clear invalid cart data
            localStorage.removeItem('cart');
            updateCartCount();
            
            cartItemsElement.innerHTML = `
                <div style="text-align: center; padding: 4rem;">
                    <h2>Your cart is empty</h2>
                    <p style="margin: 1rem 0;">The items in your cart may have been removed or are no longer available.</p>
                    <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
            const summaryEl = document.getElementById('cartSummary');
            if (summaryEl) {
                summaryEl.style.display = 'none';
            }
            return;
        }
        
        console.log('[Cart Debug] Calling displayCart()');
        displayCart();
    } catch (error) {
        console.error('[Cart Debug] Error in loadCart:', error);
        const cartItemsElement = document.getElementById('cartItems');
        if (cartItemsElement) {
            cartItemsElement.innerHTML = `
                <div style="text-align: center; padding: 4rem;">
                    <h2>Error Loading Cart</h2>
                    <p style="margin: 1rem 0; color: red;">${error.message}</p>
                    <p>Please check the browser console for more details.</p>
                    <button class="btn btn-secondary" onclick="location.reload()" style="margin-right: 1rem;">Reload Page</button>
                    <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
        }
    }
}

function displayCart() {
    console.log('[Cart Debug] displayCart() called');
    const cart = getCart();
    const container = document.getElementById('cartItems');
    
    if (!container) {
        console.error('[Cart Debug] cartItems container not found!');
        return;
    }
    
    console.log('[Cart Debug] cartBooks length:', cartBooks.length);
    console.log('[Cart Debug] cartBooks:', cartBooks);
    
    if (cartBooks.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 4rem;">
                <h2>Your cart is empty</h2>
                <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        document.getElementById('cartSummary').style.display = 'none';
        return;
    }

    const cartHTML = cartBooks.map(book => {
        const cartItem = cart.find(item => item.bookId === book._id);
        const quantity = cartItem ? cartItem.quantity : 1;
        const discountedPrice = getDiscountedPrice(book.price, book.discount);
        const itemTotal = discountedPrice * quantity;

        return `
            <div class="cart-item">
                <img src="${book.image}" alt="${book.title}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/100x150?text=Book'">
                <div class="cart-item-details">
                    <h3>${book.title}</h3>
                    <p style="color: var(--text-light);">by ${book.author}</p>
                    <p style="font-size: 1.25rem; font-weight: 600; color: var(--primary-color); margin-top: 0.5rem;">
                        ${formatPrice(discountedPrice)}
                    </p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity('${book._id}', ${quantity - 1})">-</button>
                        <span style="font-weight: 600; min-width: 30px; text-align: center;">${quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${book._id}', ${quantity + 1})">+</button>
                        <button class="btn btn-secondary" onclick="removeItem('${book._id}')" style="margin-left: 1rem; padding: 0.5rem 1rem;">
                            Remove
                        </button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color);">
                        ${formatPrice(itemTotal)}
                    </p>
                </div>
            </div>
        `;
    }).join('');

    console.log('[Cart Debug] Setting cart HTML, length:', cartHTML.length);
    container.innerHTML = cartHTML;

    updateSummary();
    document.getElementById('cartSummary').style.display = 'block';
    console.log('[Cart Debug] displayCart() complete');
}

function updateQuantity(bookId, newQuantity) {
    if (newQuantity <= 0) {
        removeItem(bookId);
    } else {
        updateCartQuantity(bookId, newQuantity);
        loadCart();
    }
}

function removeItem(bookId) {
    removeFromCart(bookId);
    loadCart();
}

function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        localStorage.removeItem('cart');
        // Force hide all cart badges
        const badges = document.querySelectorAll('.cart-count');
        badges.forEach(badge => {
            badge.textContent = '0';
            badge.style.display = 'none';
            badge.style.visibility = 'hidden';
            badge.classList.remove('show');
        });
        if (typeof updateCartCount === 'function') {
            updateCartCount();
        }
        loadCart();
    }
}

function updateSummary() {
    const cart = getCart();
    let subtotal = 0;

    cartBooks.forEach(book => {
        const cartItem = cart.find(item => item.bookId === book._id);
        if (cartItem) {
            const discountedPrice = getDiscountedPrice(book.price, book.discount);
            subtotal += discountedPrice * cartItem.quantity;
        }
    });

    const deliveryFee = subtotal > 500 ? 0 : 50;
    const total = subtotal + deliveryFee;

    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    document.getElementById('deliveryFee').textContent = formatPrice(deliveryFee);
    document.getElementById('total').textContent = formatPrice(total);
}

document.addEventListener('DOMContentLoaded', () => {
    // Clear invalid cart items first
    clearInvalidCartItems();
    
    // Force update cart count
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
    
    // Also force hide badge if count is 0
    setTimeout(() => {
        const cart = getCart();
        const count = cart.reduce((sum, item) => {
            if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
                return sum + item.quantity;
            }
            return sum;
        }, 0);
        
        const badges = document.querySelectorAll('.cart-count');
        badges.forEach(badge => {
            if (count === 0) {
                badge.style.display = 'none';
                badge.style.visibility = 'hidden';
                badge.textContent = '0';
            }
        });
        
        if (typeof updateCartCount === 'function') {
            updateCartCount();
        }
    }, 100);
    
    loadCart();
});


