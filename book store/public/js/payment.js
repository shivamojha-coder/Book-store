// Payment page functionality

let currentOrder = null;
const RAZORPAY_KEY_ID = 'rzp_test_your_key_id'; // Replace with your Razorpay key

async function loadPayment() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    if (!orderId) {
        const orderStr = localStorage.getItem('currentOrder');
        if (orderStr) {
            currentOrder = JSON.parse(orderStr);
        } else {
            document.getElementById('paymentContainer').innerHTML = `
                <div class="alert alert-error">No order found. Please start a new order.</div>
                <a href="/shop" class="btn btn-primary">Go to Shop</a>
            `;
            return;
        }
    } else {
        // Fetch order details
        const response = await apiCall(`/orders/track/${orderId}`);
        if (response.success) {
            currentOrder = response.order;
        } else {
            document.getElementById('paymentContainer').innerHTML = `
                <div class="alert alert-error">Order not found.</div>
                <a href="/shop" class="btn btn-primary">Go to Shop</a>
            `;
            return;
        }
    }

    displayPaymentOptions();
}

function displayPaymentOptions() {
    const container = document.getElementById('paymentContainer');
    
    container.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow-lg);">
            <h1 style="margin-bottom: 1rem;">Complete Your Payment</h1>
            <div style="margin-bottom: 2rem;">
                <p><strong>Order ID:</strong> ${currentOrder.orderId}</p>
                <p><strong>Total Amount:</strong> <span style="font-size: 1.5rem; color: var(--primary-color); font-weight: 700;">${formatPrice(currentOrder.total)}</span></p>
            </div>

            <div style="margin-bottom: 2rem;">
                <h3 style="margin-bottom: 1rem;">Payment Methods</h3>
                <button class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;" onclick="initiateRazorpayPayment()">
                    Pay with Razorpay
                </button>
                <p style="text-align: center; color: var(--text-light); font-size: 0.9rem;">
                    You will be redirected to Razorpay secure payment gateway
                </p>
            </div>

            <div style="border-top: 1px solid var(--border-color); padding-top: 1rem;">
                <p style="color: var(--text-light); font-size: 0.9rem;">
                    <strong>Note:</strong> This is a test payment. Use Razorpay test credentials.
                </p>
            </div>
        </div>
    `;
}

async function initiateRazorpayPayment() {
    if (!currentOrder) {
        showNotification('Order not found', 'error');
        return;
    }

    // Create Razorpay order
    const response = await apiCall('/payment/create-order', {
        method: 'POST',
        body: JSON.stringify({
            amount: currentOrder.total,
            orderId: currentOrder.orderId
        })
    });

    if (!response.success) {
        showNotification('Failed to initialize payment', 'error');
        return;
    }

    const razorpayOrder = response.order;

    const options = {
        key: RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'BookStore',
        description: `Order ${currentOrder.orderId}`,
        order_id: razorpayOrder.id,
        handler: async function(response) {
            // Verify payment
            const verifyResponse = await apiCall('/payment/verify-payment', {
                method: 'POST',
                body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                })
            });

            if (verifyResponse.success) {
                // Update order payment status
                await apiCall(`/orders/${currentOrder.orderId}/payment`, {
                    method: 'PATCH',
                    body: JSON.stringify({
                        razorpayOrderId: response.razorpay_order_id,
                        razorpayPaymentId: response.razorpay_payment_id,
                        paymentStatus: 'completed'
                    })
                });

                // Clear cart
                setCart([]);
                localStorage.removeItem('currentOrder');

                // Show success
                document.getElementById('paymentContainer').innerHTML = `
                    <div style="background: white; padding: 3rem; border-radius: 15px; box-shadow: var(--shadow-lg); text-align: center;">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
                        <h1 style="color: var(--success-color); margin-bottom: 1rem;">Payment Successful!</h1>
                        <p style="margin-bottom: 2rem;">Your order has been placed successfully.</p>
                        <p style="margin-bottom: 1rem;"><strong>Order ID:</strong> ${currentOrder.orderId}</p>
                        <p style="margin-bottom: 2rem;"><strong>Payment ID:</strong> ${response.razorpay_payment_id}</p>
                        <a href="/track-order?orderId=${currentOrder.orderId}" class="btn btn-primary">Track Order</a>
                        <a href="/" class="btn btn-secondary" style="margin-left: 1rem;">Continue Shopping</a>
                    </div>
                `;
            } else {
                showNotification('Payment verification failed', 'error');
            }
        },
        prefill: {
            name: currentOrder.shippingAddress?.name || '',
            email: currentOrder.shippingAddress?.email || '',
            contact: currentOrder.shippingAddress?.mobile || ''
        },
        theme: {
            color: '#6366f1'
        },
        modal: {
            ondismiss: function() {
                console.log('Payment cancelled');
            }
        }
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
}

document.addEventListener('DOMContentLoaded', () => {
    loadPayment();
});


