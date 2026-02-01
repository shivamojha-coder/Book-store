// Book details page functionality

let currentBook = null;

async function loadBookDetails() {
    const bookId = window.location.pathname.split('/').pop();
    const response = await apiCall(`/books/${bookId}`);
    
    if (response.success) {
        currentBook = response.book;
        displayBookDetails(response.book);
        loadRelatedBooks(response.book.category, bookId);
    } else {
        document.getElementById('bookDetails').innerHTML = '<p>Book not found.</p>';
    }
}

function displayBookDetails(book) {
    const container = document.getElementById('bookDetails');
    const discountedPrice = getDiscountedPrice(book.price, book.discount);
    
    container.innerHTML = `
        <div>
            <img src="${book.image}" alt="${book.title}" style="width: 100%; border-radius: 15px; box-shadow: var(--shadow-lg);" onerror="this.src='https://via.placeholder.com/400x600?text=Book+Cover'">
        </div>
        <div>
            <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">${book.title}</h1>
            <p style="font-size: 1.25rem; color: var(--text-light); margin-bottom: 2rem;">by ${book.author}</p>
            
            <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow); margin-bottom: 2rem;">
                <div class="book-price" style="margin-bottom: 1.5rem;">
                    <span class="price-current" style="font-size: 2rem;">${formatPrice(discountedPrice)}</span>
                    ${book.discount > 0 ? `<span class="price-original" style="font-size: 1.25rem;">${formatPrice(book.price)}</span>` : ''}
                    ${book.discount > 0 ? `<span class="discount-badge">${book.discount}% OFF</span>` : ''}
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <p class="book-category">
                        <strong>Category:</strong>
                        <a class="category-badge" href="/shop?category=${encodeURIComponent(book.category)}">${book.category}</a>
                    </p>
                    ${book.genre ? `<p><strong>Genre:</strong> ${book.genre}</p>` : ''}
                    ${book.language ? `<p><strong>Language:</strong> ${book.language}</p>` : ''}
                    ${book.pages ? `<p><strong>Pages:</strong> ${book.pages}</p>` : ''}
                    ${book.publishedYear ? `<p><strong>Published:</strong> ${book.publishedYear}</p>` : ''}
                    ${book.publisher ? `<p><strong>Publisher:</strong> ${book.publisher}</p>` : ''}
                    <p><strong>Stock:</strong> ${book.stock > 0 ? `${book.stock} available` : 'Out of Stock'}</p>
                </div>
                
                <button class="add-to-cart" onclick="addToCart('${book._id}')" ${book.stock === 0 ? 'disabled' : ''}>
                    ${book.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
            
            <div style="background: white; padding: 2rem; border-radius: 15px; box-shadow: var(--shadow);">
                <h2 style="margin-bottom: 1rem;">Description</h2>
                <p style="line-height: 1.8; color: var(--text-light);">${book.description}</p>
            </div>
        </div>
    `;
}

async function loadRelatedBooks(category, excludeId) {
    const response = await apiCall(`/books?category=${category}`);
    if (response.success) {
        const relatedBooks = response.books.filter(book => book._id !== excludeId).slice(0, 4);
        displayRelatedBooks(relatedBooks);
    }
}

function displayRelatedBooks(books) {
    const container = document.getElementById('relatedBooks');
    if (!container) return;

    if (books.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">No related books found.</p>';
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
                </div>
                <button class="add-to-cart" onclick="event.stopPropagation(); addToCart('${book._id}')">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    loadBookDetails();
});


