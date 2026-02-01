// Track order page functionality

const statusSteps = ['Placed', 'Shipped', 'Out for Delivery', 'Delivered'];

async function trackByOrderId() {
    const orderId = document.getElementById('orderIdInput').value.trim();
    if (!orderId) {
        showNotification('Please enter an Order ID', 'error');
        return;
    }

    const response = await apiCall(`/orders/track/${orderId}`);
    if (response.success) {
        displayOrderDetails(response.order);
    } else {
        document.getElementById('orderDetails').innerHTML = `
            <div class="alert alert-error">Order not found. Please check your Order ID.</div>
        `;
    }
}

async function trackByMobile() {
    const mobile = document.getElementById('mobileInput').value.trim();
    if (!mobile) {
        showNotification('Please enter a mobile number', 'error');
        return;
    }

    const response = await apiCall('/orders/track-by-mobile', {
        method: 'POST',
        body: JSON.stringify({ mobile })
    });

    if (response.success && response.orders.length > 0) {
        displayOrdersList(response.orders);
    } else {
        document.getElementById('orderDetails').innerHTML = `
            <div class="alert alert-error">No orders found for this mobile number.</div>
        `;
    }
}

function displayOrderDetails(order) {
    const currentStatusIndex = statusSteps.indexOf(order.status);
    
    const container = document.getElementById('orderDetails');
    container.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow-lg);">
            <h2 style="margin-bottom: 1.5rem;">Order Details</h2>
            
            <div style="margin-bottom: 2rem;">
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                <p><strong>Status:</strong> <span style="color: var(--primary-color); font-weight: 600;">${order.status}</span></p>
                <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
            </div>

            <div class="order-status">
                ${statusSteps.map((step, index) => {
                    let stepClass = '';
                    if (index < currentStatusIndex) stepClass = 'completed';
                    else if (index === currentStatusIndex) stepClass = 'active';
                    
                    return `
                        <div class="status-step ${stepClass}">
                            <div class="status-icon">${index < currentStatusIndex ? '✓' : index + 1}</div>
                            <p>${step}</p>
                        </div>
                    `;
                }).join('')}
            </div>

            <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border-color);">
                <h3 style="margin-bottom: 1rem;">Items</h3>
                ${order.items.map(item => `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color);">
                        <div>
                            <p style="font-weight: 600;">${item.book?.title || 'Book'}</p>
                            <p style="color: var(--text-light);">Qty: ${item.quantity}</p>
                        </div>
                        <p style="font-weight: 600;">${formatPrice(item.price * item.quantity)}</p>
                    </div>
                `).join('')}
            </div>

            <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border-color);">
                <h3 style="margin-bottom: 1rem;">Shipping Address</h3>
                <p>${order.shippingAddress.name}</p>
                <p>${order.shippingAddress.address}</p>
                <p>${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
                <p>Mobile: ${order.shippingAddress.mobile}</p>
            </div>

            <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border-color);">
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${formatPrice(order.subtotal)}</span>
                </div>
                <div class="summary-row">
                    <span>Delivery Fee</span>
                    <span>${formatPrice(order.deliveryFee)}</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span>${formatPrice(order.total)}</span>
                </div>
            </div>
        </div>
    `;
}

function displayOrdersList(orders) {
    const container = document.getElementById('orderDetails');
    container.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow-lg);">
            <h2 style="margin-bottom: 1.5rem;">Your Orders</h2>
            ${orders.map(order => `
                <div style="border: 1px solid var(--border-color); border-radius: 10px; padding: 1.5rem; margin-bottom: 1rem; cursor: pointer;" onclick="viewOrder('${order.orderId}')">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <p style="font-weight: 600; margin-bottom: 0.5rem;">Order ID: ${order.orderId}</p>
                            <p style="color: var(--text-light); font-size: 0.9rem;">${new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div style="text-align: right;">
                            <p style="font-weight: 600; color: var(--primary-color); margin-bottom: 0.5rem;">${formatPrice(order.total)}</p>
                            <p style="color: var(--text-light); font-size: 0.9rem;">${order.status}</p>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function viewOrder(orderId) {
    document.getElementById('orderIdInput').value = orderId;
    trackByOrderId();
}

// Auto-track if orderId in URL
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');
    if (orderId) {
        document.getElementById('orderIdInput').value = orderId;
        trackByOrderId();
    }
});


