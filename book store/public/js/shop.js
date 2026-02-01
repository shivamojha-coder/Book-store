// Shop page functionality

let currentFilters = {
    category: '',
    author: '',
    minPrice: '',
    maxPrice: '',
    sort: '',
    search: ''
};

async function loadBooks() {
    const queryParams = new URLSearchParams();
    if (currentFilters.category) queryParams.append('category', currentFilters.category);
    if (currentFilters.author) queryParams.append('author', currentFilters.author);
    if (currentFilters.minPrice) queryParams.append('minPrice', currentFilters.minPrice);
    if (currentFilters.maxPrice) queryParams.append('maxPrice', currentFilters.maxPrice);
    if (currentFilters.sort) queryParams.append('sort', currentFilters.sort);
    if (currentFilters.search) queryParams.append('search', currentFilters.search);

    const response = await apiCall(`/books?${queryParams.toString()}`);
    if (response.success) {
        displayBooks(response.books);
    } else {
        document.getElementById('booksGrid').innerHTML = '<p style="text-align: center; grid-column: 1/-1;">Error loading books.</p>';
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksGrid');
    if (!container) return;

    if (books.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">No books found matching your criteria.</p>';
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

function applyFilters() {
    // Get selected category from radio buttons
    const categoryRadio = document.querySelector('input[name="category"]:checked');
    currentFilters.category = categoryRadio ? categoryRadio.value : '';
    
    syncPriceFilter();
    currentFilters.sort = document.getElementById('sortFilter').value;
    
    loadBooks();
}

function handlePriceChange(shouldLoad = false) {
    syncPriceFilter();
    if (shouldLoad) {
        schedulePriceLoad();
    }
}

let priceDebounce;
function schedulePriceLoad() {
    if (priceDebounce) clearTimeout(priceDebounce);
    priceDebounce = setTimeout(() => {
        loadBooks();
    }, 200);
}

function syncPriceFilter() {
    const slider = document.getElementById('priceRange');
    const valueEl = document.getElementById('priceRangeValue');
    const bubbleEl = document.getElementById('priceRangeBubble');
    if (!slider || !valueEl) return;

    const maxSliderValue = Number(slider.max);
    const currentValue = Number(slider.value);
    const isUnlimited = currentValue >= maxSliderValue;

    currentFilters.minPrice = ''; // min price not used with slider
    currentFilters.maxPrice = isUnlimited ? '' : currentValue;
    const label = isUnlimited ? 'Any price' : `Up to ₹${currentValue.toLocaleString('en-IN')}`;
    valueEl.textContent = label;
    if (bubbleEl) bubbleEl.textContent = isUnlimited ? 'Any' : `₹${currentValue.toLocaleString('en-IN')}`;

    const progress = isUnlimited ? 100 : Math.max(0, Math.min(100, Math.round((currentValue / maxSliderValue) * 100)));
    slider.style.setProperty('--range-progress', `${progress}%`);
}

// Search functionality
document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = e.target.value;
        currentFilters.search = query;
        loadBooks();
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set initial filter values from URL
    const params = new URLSearchParams(window.location.search);
    currentFilters.search = params.get('search') || '';
    currentFilters.category = params.get('category') || '';
    currentFilters.maxPrice = params.get('maxPrice') || '';

    if (currentFilters.category) {
        const radio = document.querySelector(`input[name="category"][value="${currentFilters.category}"]`);
        if (radio) radio.checked = true;
    }
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput && currentFilters.search) {
        searchInput.value = currentFilters.search;
    }
    
    // Initialize price slider from URL (if present) and sync display
    const slider = document.getElementById('priceRange');
    if (slider) {
        const maxSliderValue = Number(slider.max);
        if (currentFilters.maxPrice) {
            slider.value = Math.min(Number(currentFilters.maxPrice), maxSliderValue);
        } else {
            slider.value = maxSliderValue;
        }
        syncPriceFilter();
    }
    
    loadBooks();
});


