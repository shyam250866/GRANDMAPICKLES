// State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];
let user = JSON.parse(localStorage.getItem('user')) || null;

// DOM Elements
const cartSidebar = document.querySelector('.cart-sidebar');
const cartItemsContainer = document.querySelector('.cart-items');
const cartTotalEl = document.querySelector('.cart-total-amount');
const cartCountEl = document.querySelector('.cart-count');
const productsGrid = document.querySelector('.products-grid');
const authLinks = document.getElementById('auth-links');

// Init
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    updateCartUI();
    fetchProducts();

    // Event Listeners
    document.querySelector('.cart-icon').addEventListener('click', toggleCart);
    document.querySelector('.close-cart').addEventListener('click', toggleCart);
});

// Auth UI
function updateAuthUI() {
    if (user) {
        authLinks.innerHTML = `
            <li><a href="/profile.html" class="nav__link">Hi, ${user.name}</a></li>
            <li><a href="#" class="nav__link" onclick="logout()">Logout</a></li>
        `;
    } else {
        authLinks.innerHTML = `
            <li><a href="/login.html" class="nav__link">Login</a></li>
            <li><a href="/register.html" class="nav__link">Register</a></li>
        `;
    }
}

function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
}

// Products
async function fetchProducts() {
    if (!productsGrid) return;

    try {
        const res = await fetch('/api/products');
        products = await res.json();
        renderProducts(products);
    } catch (err) {
        console.error('Error fetching products:', err);
    }
}

function renderProducts(items) {
    productsGrid.innerHTML = items.map(product => {
        const hasVariants = product.variants && product.variants.length > 0;
        const displayPrice = hasVariants ? product.variants[0].price : product.price;
        const variantSelect = hasVariants ? `
            <select class="variant-select" onchange="updateProductPrice(this, ${product.id})" style="margin-bottom: 10px; padding: 5px; width: 100%;">
                ${product.variants.map((v, i) => `<option value="${i}">${v.weight}</option>`).join('')}
            </select>
        ` : '';

        return `
        <div class="product-card" data-id="${product.id}">
            <img src="${product.images[0] || 'https://via.placeholder.com/300'}" alt="${product.title}" class="product-card__image">
            <div class="product-card__content">
                <h3 class="product-card__title">${product.title}</h3>
                <div class="product-card__price">₹${displayPrice}</div>
                ${variantSelect}
                <p class="product-card__desc">${product.description}</p>
                <div class="product-card__actions">
                    <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    `}).join('');
}

function updateProductPrice(select, productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.variants) return;

    const variantIndex = select.value;
    const variant = product.variants[variantIndex];
    const card = select.closest('.product-card');
    const priceEl = card.querySelector('.product-card__price');

    if (variant && priceEl) {
        priceEl.textContent = `₹${variant.price}`;
    }
}

// Cart Logic
// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    let price = product.price;
    let weight = null;

    // Check for selected variant
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (card) {
        const select = card.querySelector('.variant-select');
        if (select && product.variants) {
            const variantIndex = select.value;
            const variant = product.variants[variantIndex];
            if (variant) {
                price = variant.price;
                weight = variant.weight;
            }
        }
    }

    // Create unique ID for cart item (product + weight)
    const cartId = weight ? `${productId}-${weight}` : `${productId}`;
    const existingItem = cart.find(item => item.cartId === cartId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            cartId, // Unique ID for cart operations
            price,
            selectedWeight: weight,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    toggleCart(true); // Open cart
    showToast('Item added to cart');
}

function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    saveCart();
    updateCartUI();
}

function updateQuantity(cartId, change) {
    const item = cart.find(item => item.cartId === cartId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(cartId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `₹${total.toFixed(2)}`;

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.images[0] || 'https://via.placeholder.com/60'}" alt="${item.title}">
            <div>
                <h4>${item.title}</h4>
                ${item.selectedWeight ? `<div style="font-size: 0.85rem; color: #666;">${item.selectedWeight}</div>` : ''}
                <div>₹${item.price} x ${item.quantity}</div>
                <div style="margin-top: 5px;">
                    <button onclick="updateQuantity('${item.cartId}', -1)">-</button>
                    <span style="margin: 0 5px;">${item.quantity}</span>
                    <button onclick="updateQuantity('${item.cartId}', 1)">+</button>
                    <button onclick="removeFromCart('${item.cartId}')" style="margin-left: 10px; color: red;">&times;</button>
                </div>
            </div>
        </div>
    `).join('');
}

function toggleCart(forceOpen = null) {
    if (forceOpen === true) {
        cartSidebar.classList.add('open');
    } else if (forceOpen === false) {
        cartSidebar.classList.remove('open');
    } else {
        cartSidebar.classList.toggle('open');
    }
}

// Utilities
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast show';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Checkout
async function proceedToCheckout() {
    if (cart.length === 0) return alert('Cart is empty');
    if (!user) {
        alert('Please login to checkout');
        window.location.href = '/login.html';
        return;
    }
    window.location.href = '/checkout.html';
}
// Slider Logic
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
let sliderInterval;

function showSlide(n) {
    if (!slides.length) return;

    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    currentSlide = (n + slides.length) % slides.length;

    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
}

function changeSlide(n) {
    showSlide(currentSlide + n);
    resetTimer();
}

function goToSlide(n) {
    showSlide(n);
    resetTimer();
}

function resetTimer() {
    clearInterval(sliderInterval);
    sliderInterval = setInterval(() => changeSlide(1), 5000);
}

// Init Slider
if (slides.length > 0) {
    showSlide(0);
    resetTimer();
}
