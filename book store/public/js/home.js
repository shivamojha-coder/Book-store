// Home page functionality

async function loadNewArrivals() {
    const response = await apiCall('/books/new-arrivals/list');
    if (response.success) {
        displayBooks(response.books, 'newArrivals');
    }
}

async function loadBestSellers() {
    const response = await apiCall('/books/bestsellers/list');
    if (response.success) {
        displayBooks(response.books.slice(0, 8), 'bestSellers');
    }
}

async function loadFeaturedBooks() {
    const response = await apiCall('/books/featured/list');
    if (response.success) {
        displayBooks(response.books, 'featuredBooks');
    }
}

function displayBooks(books, containerId) {
    const container = document.getElementById(containerId);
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
                <button class="add-to-cart" onclick="event.stopPropagation(); addToCart('${book._id}')" ${book.stock === 0 ? 'disabled' : ''}>
                    ${book.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        </div>
    `).join('');
}

// Hero background slider with preloading to prevent blank flashes
function initHeroSlider() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const heroImages = [
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1471109880861-75cec67f8b68?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1600&q=80'
    ];

    const preloadImages = (sources) => Promise.all(sources.map(src => new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(src);
        img.onerror = () => resolve(null);
        img.src = src;
    })));

    preloadImages(heroImages).then(loaded => {
        const available = loaded.filter(Boolean);
        if (!available.length) return;

        let current = 0;
        const setImage = (index) => {
            hero.style.backgroundImage = `url('${available[index]}')`;
            hero.style.backgroundSize = 'cover';
            hero.style.backgroundPosition = 'center';
            hero.style.backgroundRepeat = 'no-repeat';
        };

        setImage(current);
        setInterval(() => {
            current = (current + 1) % available.length;
            hero.classList.add('hero-fade');
            setTimeout(() => hero.classList.remove('hero-fade'), 700);
            setImage(current);
        }, 5500);
    });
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

// Load all sections
document.addEventListener('DOMContentLoaded', () => {
    loadNewArrivals();
    loadBestSellers();
    loadFeaturedBooks();
    initHeroSlider();
});


