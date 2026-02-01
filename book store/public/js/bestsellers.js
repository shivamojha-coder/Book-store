// Bestsellers page functionality

async function loadBestsellers() {
    const response = await apiCall('/books/bestsellers/list');
    if (response.success) {
        displayBooks(response.books);
    } else {
        document.getElementById('bestsellersGrid').innerHTML = '<p style="text-align: center; grid-column: 1/-1;">Error loading books.</p>';
    }
}

function displayBooks(books) {
    const container = document.getElementById('bestsellersGrid');
    if (!container) return;

    if (books.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">No books found.</p>';
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="book-card" onclick="window.location.href='/book/${book._id}'">
            <img src="${book.image}" alt="${book.title}" class="book-image" onerror="this.src='https://via.placeholder.com/300x400?text=Book+Cover'">
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">by ${book.author}</p>
                <p class="book-category"><a class="category-badge" href="/shop?category=${encodeURIComponent(book.category)}" onclick="event.stopPropagation();">${book.category}</a></p>
                <div class="book-price">
                    <span class="price-current">${formatPrice(getDiscountedPrice(book.price, book.discount))}</span>
                    ${book.discount > 0 ? `<span class="price-original">${formatPrice(book.price)}</span>` : ''}
                    ${book.discount > 0 ? `<span class="discount-badge">${book.discount}% OFF</span>` : ''}
                </div>
                <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 0.5rem;">
                    ${book.salesCount || 0} copies sold
                </p>
                <button class="add-to-cart" onclick="event.stopPropagation(); addToCart('${book._id}')" ${book.stock === 0 ? 'disabled' : ''}>
                    ${book.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        </div>
    `).join('');
}

// Search functionality
document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = e.target.value;
        if (query.trim()) {
            window.location.href = `/shop?search=${encodeURIComponent(query)}`;
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    loadBestsellers();
});


