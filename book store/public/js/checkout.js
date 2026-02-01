// Checkout page functionality

let orderData = {
    items: [],
    subtotal: 0,
    deliveryFee: 50,
    total: 0
};

async function loadOrderSummary() {
    const cart = getCart();
    if (cart.length === 0) {
        window.location.href = '/cart';
        return;
    }

    const bookIds = cart.map(item => item.bookId);
    const books = await Promise.all(
        bookIds.map(async (bookId) => {
            const response = await apiCall(`/books/${bookId}`);
            return response.success ? response.book : null;
        })
    );

    const validBooks = books.filter(book => book !== null);
    orderData.items = cart.map(cartItem => {
        const book = validBooks.find(b => b._id === cartItem.bookId);
        if (book) {
            const discountedPrice = getDiscountedPrice(book.price, book.discount);
            return {
                bookId: book._id,
                title: book.title,
                quantity: cartItem.quantity,
                price: discountedPrice,
                total: discountedPrice * cartItem.quantity
            };
        }
        return null;
    }).filter(item => item !== null);

    orderData.subtotal = orderData.items.reduce((sum, item) => sum + item.total, 0);
    orderData.deliveryFee = orderData.subtotal > 500 ? 0 : 50;
    orderData.total = orderData.subtotal + orderData.deliveryFee;

    displayOrderSummary();
}

function displayOrderSummary() {
    const container = document.getElementById('orderSummary');
    
    container.innerHTML = `
        ${orderData.items.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color);">
                <div>
                    <p style="font-weight: 600;">${item.title}</p>
                    <p style="color: var(--text-light); font-size: 0.9rem;">Qty: ${item.quantity}</p>
                </div>
                <p style="font-weight: 600;">${formatPrice(item.total)}</p>
            </div>
        `).join('')}
        <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(orderData.subtotal)}</span>
        </div>
        <div class="summary-row">
            <span>Delivery Fee</span>
            <span>${formatPrice(orderData.deliveryFee)}</span>
        </div>
        <div class="summary-row total">
            <span>Total</span>
            <span>${formatPrice(orderData.total)}</span>
        </div>
    `;
}

document.getElementById('checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!checkAuth()) {
        showNotification('Please login to continue', 'error');
        return;
    }

    const shippingAddress = {
        name: document.getElementById('name').value,
        mobile: document.getElementById('mobile').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        pincode: document.getElementById('pincode').value
    };

    const orderPayload = {
        items: orderData.items.map(item => ({
            bookId: item.bookId,
            quantity: item.quantity
        })),
        shippingAddress
    };

    const response = await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
    });

    if (response.success) {
        localStorage.setItem('currentOrder', JSON.stringify(response.order));
        window.location.href = `/payment?orderId=${response.order.orderId}`;
    } else {
        showNotification(response.message || 'Failed to create order', 'error');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    loadOrderSummary();
});


