// Quick fix script - run this in browser console to clear cart
// Or add this to fix cart on page load

(function() {
    console.log('🔧 Fixing cart count...');
    
    // Clear invalid cart data
    try {
        const cartStr = localStorage.getItem('cart');
        if (cartStr) {
            const cart = JSON.parse(cartStr);
            if (!Array.isArray(cart) || cart.length === 0) {
                localStorage.removeItem('cart');
                console.log('✅ Cleared empty/invalid cart');
            } else {
                const validCart = cart.filter(item => {
                    return item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0;
                });
                if (validCart.length === 0) {
                    localStorage.removeItem('cart');
                    console.log('✅ Cleared cart (no valid items)');
                } else if (validCart.length !== cart.length) {
                    localStorage.setItem('cart', JSON.stringify(validCart));
                    console.log(`✅ Removed ${cart.length - validCart.length} invalid items`);
                }
            }
        }
    } catch (error) {
        console.error('Error fixing cart:', error);
        localStorage.removeItem('cart');
    }
    
    // Force hide all cart count badges
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const count = cart.reduce((sum, item) => {
            if (item && item.bookId && typeof item.quantity === 'number' && item.quantity > 0) {
                return sum + item.quantity;
            }
            return sum;
        }, 0);
        
        if (count > 0) {
            el.textContent = count;
            el.style.display = 'flex';
            el.style.visibility = 'visible';
        } else {
            el.textContent = '0';
            el.style.display = 'none';
            el.style.visibility = 'hidden';
        }
    });
    
    console.log('✅ Cart count fixed!');
})();

