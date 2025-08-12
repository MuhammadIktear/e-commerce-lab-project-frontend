const API_BASE_URL = 'https://e-commerce-lab-project.onrender.com/api/';
let cart = JSON.parse(localStorage.getItem('cart')) || [];

const mediaBaseUrl = 'https://e-commerce-lab-project.onrender.com/';

function isLoggedIn() {
    return !!localStorage.getItem('authToken');
}

async function updateCartBadge() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        document.getElementById('cartBadge').textContent = 0;
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}cart/`, {
            headers: { 'Authorization': `Token ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            const totalItems = data.items ? data.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
            document.getElementById('cartBadge').textContent = totalItems;
        } else {
            document.getElementById('cartBadge').textContent = 0;
        }
    } catch (error) {
        console.error('Error fetching cart:', error);
        document.getElementById('cartBadge').textContent = 0;
    }
}


async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}products/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

async function fetchProduct(id) {
    try {
        const response = await fetch(`${API_BASE_URL}products/${id}/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

async function fetchRelatedProducts(id) {
    try {
        const response = await fetch(`${API_BASE_URL}products/${id}/related/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching related products:', error);
        return [];
    }
}

async function renderProducts() {
    const clothingGrid = document.getElementById('clothingGrid');
    const accessoriesGrid = document.getElementById('accessoriesGrid');
    const allProductsGrid = document.getElementById('allProductsGrid');
    if (!clothingGrid && !accessoriesGrid && !allProductsGrid) return;

    const products = await fetchProducts();

    if (clothingGrid) {
        clothingGrid.innerHTML = products
            .filter(p => p.category === 'clothing')
            .map(p => `
                <div class="product-card">
                    <a href="details.html?id=${p.id}">
                        <img src="${mediaBaseUrl}${p.image}" alt="${p.name}">
                        <h3>${p.name}</h3>
                        <p>BDT ${p.price}</p>
                    </a>
                </div>
            `).join('');
    }
    if (accessoriesGrid) {
        accessoriesGrid.innerHTML = products
            .filter(p => p.category === 'accessories')
            .map(p => `
                <div class="product-card">
                    <a href="details.html?id=${p.id}">
                        <img src="${mediaBaseUrl}${p.image}" alt="${p.name}">
                        <h3>${p.name}</h3>
                        <p>BDT ${p.price}</p>
                    </a>
                </div>
            `).join('');
    }
    if (allProductsGrid) {
        allProductsGrid.innerHTML = products
            .map(p => `
                <div class="product-card">
                    <a href="details.html?id=${p.id}">
                        <img src="${mediaBaseUrl}${p.image}" alt="${p.name}">
                        <h3>${p.name}</h3>
                        <p>BDT ${p.price}</p>
                    </a>
                </div>
            `).join('');
    }
}

async function renderProductDetails() {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));
    const product = await fetchProduct(productId);
    const container = document.getElementById('productDetails');
    if (!product || !container) return;

    container.innerHTML = `
        <div class="product-image">
            <img src="${mediaBaseUrl}${product.image}" alt="${product.name}">
        </div>
        <div class="product-info">
            <h2>${product.name}</h2>
            <p class="price">BDT ${product.price}</p>
            <p class="description">${product.description}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
            <p><a href="reviews.html?id=${product.id}">View Reviews</a></p>
        </div>
    `;
}

async function renderRelatedProducts() {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));
    const related = await fetchRelatedProducts(productId);
    const container = document.getElementById('relatedProducts');
    if (!container) return;

    container.innerHTML = `
        <h2>Related Products</h2>
        <div class="product-grid">
            ${related.map(p => `
                <div class="product-card">
                    <a href="details.html?id=${p.id}">
                        <img src="${mediaBaseUrl}${p.image}" alt="${p.name}"></img>
                        <h3>${p.name}</h3>
                        <p>BDT ${p.price}</p>
                    </a>
                </div>
            `).join('')}
        </div>
    `;
}

async function fetchReviews(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}products/${productId}/reviews/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return [];
    }
}

async function fetchFeaturedReviews() {
    try {
        const response = await fetch(`${API_BASE_URL}reviews/featured/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching featured reviews:', error);
        return [];
    }
}

async function renderProductReviews() {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));
    const reviews = await fetchReviews(productId);
    const container = document.getElementById('productReviews');
    if (!container) return;

    container.innerHTML = `
        <h2>Reviews</h2>
        <div class="reviews-list">
            ${reviews.length > 0 ? reviews.map(r => `
                <div class="review-card">
                    <h4>${r.user}</h4>
                    <p class="rating">Rating: ${r.rating}/5</p>
                    <p class="comment">${r.comment}</p>
                    <p class="timestamp">Posted on: ${new Date(r.created_at).toLocaleDateString()}</p>
                </div>
            `).join('') : '<p>No reviews yet.</p>'}
        </div>
        <div class="review-form">
            <h3>Submit a Review</h3>
            <form id="reviewForm">
                <label for="rating">Rating:</label>
                <select id="rating" name="rating" required>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                </select>
                <label for="comment">Comment:</label>
                <textarea id="comment" name="comment" required></textarea>
                <button type="submit">Submit Review</button>
            </form>
        </div>
    `;

    document.getElementById('reviewForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rating = document.getElementById('rating').value;
        const comment = document.getElementById('comment').value;
        const token = localStorage.getItem('authToken');
        try {
            const response = await fetch(`${API_BASE_URL}reviews/submit/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({ product_id: productId, rating, comment })
            });
            if (response.ok) {
                alert('Review submitted!');
                await renderProductReviews();
            } else {
                alert('Error submitting review');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    });
}

async function renderHomeReviews() {
    const container = document.getElementById('homeReviews');
    if (!container) return;

    const reviews = await fetchFeaturedReviews();
    container.innerHTML = reviews.length > 0 ? reviews.map(r => `
        <div class="review-card">
            <h4>${r.user}</h4>
            <p class="rating">Rating: ${r.rating}/5</p>
            <p class="comment">${r.comment}</p>
            <p class="timestamp">Posted on: ${new Date(r.created_at).toLocaleDateString()}</p>
            <p><a href="reviews.html?id=${r.product_id}">View Product</a></p>
        </div>
    `).join('') : '<p>No featured reviews available.</p>';
}

async function fetchCart() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}cart/`, {
            headers: { 'Authorization': `Token ${token}` }
        });
        return await response.json();
    } catch (error) {
        console.error('Error fetching cart:', error);
        return { items: [] };
    }
}

async function renderCart() {
    const container = document.getElementById('cartItems');
    const totalItems = document.getElementById('totalItems');
    const totalContainer = document.getElementById('cartTotal');
    if (!container || !totalItems || !totalContainer) return;

    const cartData = await fetchCart();
    cart = cartData.items || [];
    totalItems.textContent = `Total Items: ${cart.length}`;

    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        totalContainer.innerHTML = '';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${mediaBaseUrl}${item.product.image}" alt="${item.product.name}">
            <h3>${item.product.name}</h3>
            <p>BDT ${item.product.price}</p>
            <div class="quantity-controls">
                <button onclick="decreaseQuantity(${item.id})">-</button>
                <span>Quantity: ${item.quantity}</span>
                <button onclick="increaseQuantity(${item.id})">+</button>
            </div>
            <button onclick="removeFromCart(${item.id})">Remove</button>
        </div>
    `).join('');

    totalContainer.innerHTML = `
        <h3>Total: BDT ${cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toFixed(2)}</h3>
        <button onclick="placeOrder()">Place Order</button>
    `;
}

async function addToCart(productId) {
    if (!isLoggedIn()) {
        alert('Please sign in to add items to your cart.');
        window.location.href = '/signin.html';
        return;
    }

    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}cart/add/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${token}`
            },
            body: JSON.stringify({ product_id: productId, quantity: 1 })
        });
        if (response.ok) {
            alert('Product added to cart!');
            updateCartBadge();
            renderCart();
        } else {
            alert('Error adding to cart');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
    }
}

async function removeFromCart(itemId) {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}cart/remove/${itemId}/`, {
            method: 'DELETE',
            headers: { 'Authorization': `Token ${token}` }
        });
        if (response.ok) {
            cart = cart.filter(item => item.id !== itemId);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartBadge();
            renderCart();
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
    }
}

async function increaseQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (item) {
        const token = localStorage.getItem('authToken');
        try {
            const response = await fetch(`${API_BASE_URL}cart/update/${itemId}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({ quantity: item.quantity + 1 })
            });
            if (response.ok) {
                renderCart();
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    }
}

async function decreaseQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (item && item.quantity > 1) {
        const token = localStorage.getItem('authToken');
        try {
            const response = await fetch(`${API_BASE_URL}cart/update/${itemId}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({ quantity: item.quantity - 1 })
            });
            if (response.ok) {
                renderCart();
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    }
}

async function placeOrder() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}orders/place/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${token}`
            }
        });
        if (response.ok) {
            alert('Order placed successfully!');
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartBadge();
            renderCart();
        } else {
            alert('Error placing order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
    }
}

async function fetchProfile() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}profile/`, {
            headers: { 'Authorization': `Token ${token}` }
        });
        return await response.json();
    } catch (error) {
        console.error('Error fetching profile:', error);
        return null;
    }
}

// Render user profile
async function renderProfile() {
    const container = document.getElementById('profileDetails');
    if (!container) return;

    const profile = await fetchProfile();
    if (!profile) return;

    container.innerHTML = `
        <h2>Profile</h2>
        <div class="profile-info">
            <p><strong>Name:</strong> ${profile.name}</p>
            <p><strong>Email:</strong> ${profile.email}</p>
            <p><strong>Address:</strong> ${profile.address}</p>
            <button onclick="editProfile()">Edit Profile</button>
        </div>
    `;
}

// Edit user profile
async function editProfile() {
    const name = prompt('Enter new name:');
    const address = prompt('Enter new address:');
    if (name && address) {
        const token = localStorage.getItem('authToken');
        try {
            const response = await fetch(`${API_BASE_URL}profile/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({ name, address })
            });
            if (response.ok) {
                alert('Profile updated!');
                renderProfile();
            }
        } catch (error) {
            console.error('Error updating profile:', error);
        }
    }
}


  const profileLink = document.querySelector('a[aria-label="User profile"]');

  profileLink?.addEventListener('click', (e) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      e.preventDefault(); 
      alert('Please sign in to view your profile.');
      window.location.href = '/signin.html'; 
    }
  });


// Handle Sign Up form submission
async function handleSignUp() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const username = email;
        try {
            const response = await fetch(`${API_BASE_URL}auth/signup/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    profile: {
                        name,
                        address: '123 Central Avenue, Dhaka, Bangladesh'
                    }
                })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('authToken', data.token);
                alert('Sign Up successful!');
                window.location.href = '/signin.html';
            } else {
                const errorData = await response.json();
                console.error(errorData);
                alert('Sign Up failed: ' + JSON.stringify(errorData));
            }
        } catch (error) {
            console.error('Error signing up:', error);
            alert('Something went wrong. Please try again.');
        }
    });
}

// Handle Sign In form submission
async function handleSignIn() {
    const form = document.getElementById('signinForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_BASE_URL}auth/signin/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: email, password: password })
            });
            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('authToken', data.token);
                alert('Sign In successful!');
                window.location.href = '/index.html';
            } else {
                alert('Invalid credentials');
            }
        } catch (error) {
            console.error('Error signing in:', error);
        }
    });
}

async function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    searchInput.addEventListener('input', async () => {
        const query = searchInput.value.toLowerCase();
        const clothingGrid = document.getElementById('clothingGrid');
        const accessoriesGrid = document.getElementById('accessoriesGrid');
        const allProductsGrid = document.getElementById('allProductsGrid');

        const products = await fetchProducts();
        const filtered = products.filter(p => p.name.toLowerCase().includes(query));

        if (clothingGrid && accessoriesGrid) {
            clothingGrid.innerHTML = filtered
                .filter(p => p.category === 'clothing')
                .map(p => `
                    <div class="product-card">
                        <a href="details.html?id=${p.id}">
                            <img src="${mediaBaseUrl}${p.image}" alt="${p.name}"></img>
                            <h3>${p.name}</h3>
                            <p>BDT ${p.price}</p>
                        </a>
                    </div>
                `).join('');

            accessoriesGrid.innerHTML = filtered
                .filter(p => p.category === 'accessories')
                .map(p => `
                    <div class="product-card">
                        <a href="details.html?id=${p.id}">
                            <img src="${mediaBaseUrl}${p.image}" alt="${p.name}"></img>
                            <h3>${p.name}</h3>
                            <p>BDT ${p.price}</p>
                        </a>
                    </div>
                `).join('');
        }

        if (allProductsGrid) {
            allProductsGrid.innerHTML = filtered
                .map(p => `
                    <div class="product-card">
                        <a href="details.html?id=${p.id}">
                            <img src="${mediaBaseUrl}${p.image}" alt="${p.name}"></img>
                            <h3>${p.name}</h3>
                            <p>BDT ${p.price}</p>
                        </a>
                    </div>
                `).join('');
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    updateCartBadge();
    await renderProducts();
    await renderProductDetails();
    await renderRelatedProducts();
    await renderProductReviews();
    await renderHomeReviews();
    await renderCart();
    await renderProfile();
    handleSignUp();
    handleSignIn();
    searchProducts();
});