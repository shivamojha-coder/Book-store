// Admin panel functionality

let editingBookId = null;

function showBooks() {
    document.getElementById('booksSection').style.display = 'block';
    document.getElementById('ordersSection').style.display = 'none';
    loadBooks();
}

function showOrders() {
    document.getElementById('booksSection').style.display = 'none';
    document.getElementById('ordersSection').style.display = 'block';
    loadOrders();
}

async function loadBooks() {
    const response = await apiCall('/admin/books');
    if (response.success) {
        displayBooks(response.books);
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksList');
    container.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow);">
            <h2 style="margin-bottom: 1.5rem;">All Books (${books.length})</h2>
            <div style="display: grid; gap: 1rem;">
                ${books.map(book => `
                    <div style="border: 1px solid var(--border-color); border-radius: 10px; padding: 1.5rem; display: flex; gap: 1.5rem; align-items: start;">
                        <img src="${book.image}" alt="${book.title}" style="width: 100px; height: 150px; object-fit: cover; border-radius: 10px;" onerror="this.src='https://via.placeholder.com/100x150?text=Book'">
                        <div style="flex: 1;">
                            <h3 style="margin-bottom: 0.5rem;">${book.title}</h3>
                            <p style="color: var(--text-light); margin-bottom: 0.5rem;">by ${book.author}</p>
                            <p style="margin-bottom: 0.5rem;"><strong>Category:</strong> ${book.category} | <strong>Price:</strong> ₹${book.price} | <strong>Stock:</strong> ${book.stock}</p>
                            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                                <button class="btn btn-secondary" onclick="editBook('${book._id}')">Edit</button>
                                <button class="btn btn-secondary" onclick="deleteBook('${book._id}')" style="background: var(--error-color); color: white;">Delete</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function editBook(bookId) {
    const response = await apiCall(`/books/${bookId}`);
    if (response.success) {
        const book = response.book;
        editingBookId = bookId;
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookDescription').value = book.description;
        document.getElementById('bookCategory').value = book.category;
        document.getElementById('bookGenre').value = book.genre || '';
        document.getElementById('bookLanguage').value = book.language || 'English';
        document.getElementById('bookPrice').value = book.price;
        document.getElementById('bookDiscount').value = book.discount || 0;
        document.getElementById('bookStock').value = book.stock;
        document.getElementById('bookPages').value = book.pages || '';
        document.getElementById('bookPublishedYear').value = book.publishedYear || '';
        document.getElementById('bookPublisher').value = book.publisher || '';
        document.getElementById('bookImage').value = book.image || '';
        
        document.getElementById('addBookForm').querySelector('button[type="submit"]').textContent = 'Update Book';
        document.getElementById('addBookForm').scrollIntoView({ behavior: 'smooth' });
    }
}

async function deleteBook(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    const response = await apiCall(`/admin/books/${bookId}`, {
        method: 'DELETE'
    });
    
    if (response.success) {
        showNotification('Book deleted successfully', 'success');
        loadBooks();
    } else {
        showNotification('Failed to delete book', 'error');
    }
}

document.getElementById('addBookForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const bookData = {
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        description: document.getElementById('bookDescription').value,
        category: document.getElementById('bookCategory').value,
        genre: document.getElementById('bookGenre').value,
        language: document.getElementById('bookLanguage').value,
        price: parseFloat(document.getElementById('bookPrice').value),
        discount: parseInt(document.getElementById('bookDiscount').value) || 0,
        stock: parseInt(document.getElementById('bookStock').value),
        pages: document.getElementById('bookPages').value ? parseInt(document.getElementById('bookPages').value) : undefined,
        publishedYear: document.getElementById('bookPublishedYear').value ? parseInt(document.getElementById('bookPublishedYear').value) : undefined,
        publisher: document.getElementById('bookPublisher').value || undefined,
        image: document.getElementById('bookImage').value || undefined
    };

    let response;
    if (editingBookId) {
        response = await apiCall(`/admin/books/${editingBookId}`, {
            method: 'PUT',
            body: JSON.stringify(bookData)
        });
    } else {
        response = await apiCall('/admin/books', {
            method: 'POST',
            body: JSON.stringify(bookData)
        });
    }

    if (response.success) {
        showNotification(editingBookId ? 'Book updated successfully' : 'Book added successfully', 'success');
        e.target.reset();
        editingBookId = null;
        document.getElementById('addBookForm').querySelector('button[type="submit"]').textContent = 'Add Book';
        loadBooks();
    } else {
        showNotification('Failed to save book', 'error');
    }
});

async function loadOrders() {
    const response = await apiCall('/admin/orders');
    if (response.success) {
        displayOrders(response.orders);
    }
}

function displayOrders(orders) {
    const container = document.getElementById('ordersList');
    container.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow);">
            <h2 style="margin-bottom: 1.5rem;">All Orders (${orders.length})</h2>
            <div style="display: grid; gap: 1rem;">
                ${orders.map(order => `
                    <div style="border: 1px solid var(--border-color); border-radius: 10px; padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                            <div>
                                <p style="font-weight: 600; margin-bottom: 0.5rem;">Order ID: ${order.orderId}</p>
                                <p style="color: var(--text-light); font-size: 0.9rem;">${new Date(order.createdAt).toLocaleString()}</p>
                            </div>
                            <div style="text-align: right;">
                                <p style="font-weight: 600; color: var(--primary-color); margin-bottom: 0.5rem;">${formatPrice(order.total)}</p>
                                <select onchange="updateOrderStatus('${order.orderId}', this.value)" style="padding: 0.5rem; border-radius: 5px;">
                                    <option value="Placed" ${order.status === 'Placed' ? 'selected' : ''}>Placed</option>
                                    <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                                    <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </div>
                        </div>
                        <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                            <p><strong>Customer:</strong> ${order.shippingAddress.name} (${order.shippingAddress.mobile})</p>
                            <p><strong>Items:</strong> ${order.items.length} item(s)</p>
                            <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function updateOrderStatus(orderId, status) {
    const response = await apiCall(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
    });

    if (response.success) {
        showNotification('Order status updated', 'success');
    } else {
        showNotification('Failed to update order status', 'error');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showBooks();
});


