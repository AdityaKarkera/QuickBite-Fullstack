// QuickBite - Clean UI Implementation

const API_URL = 'http://localhost:8000';

// Cart state
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentRestaurant = null;

// Set current year
document.getElementById('year').textContent = new Date().getFullYear();

// Auth State Management
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('cart');
    cart = [];
    updateUIState();
    updateCartUI();
    window.location.reload();
}

function updateUIState() {
    const signupBtn = document.getElementById('signupBtn');
    if (!signupBtn) return;

    if (isLoggedIn()) {
        signupBtn.textContent = 'Logout';
        signupBtn.onclick = logout;
    } else {
        signupBtn.textContent = 'Sign in';
        signupBtn.onclick = () => location.href = 'signup.html';
    }
}

// Initialize
updateUIState();

// Fetch and Render Restaurants
async function fetchRestaurants() {
    try {
        const response = await fetch(`${API_URL}/restaurants`);
        const restaurants = await response.json();
        renderRestaurants(restaurants);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('restaurantList').innerHTML = `
            <div class="loading">Failed to load restaurants. Please try again.</div>
        `;
    }
}

function renderRestaurants(restaurants) {
    const container = document.getElementById('restaurantList');
    if (!container) return;

    if (restaurants.length === 0) {
        container.innerHTML = '<div class="loading">No restaurants available</div>';
        return;
    }

    container.innerHTML = restaurants.map(r => `
        <div class="restaurant-card" onclick="viewMenu(${r.id})">
            <img src="${r.image_url || 'logoo.jpeg'}" alt="${r.name}" />
            <div class="card-body">
                <h3>${r.name}</h3>
                <p class="muted">${r.description || ''}</p>
                <div class="restaurant-info">
                    <span>⭐ ${r.rating || 'New'}</span>
                    <span>📍 ${r.location || 'Bengaluru'}</span>
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); viewMenu(${r.id})">View Menu</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Menu Modal
window.viewMenu = async (restaurantId) => {
    try {
        const [restaurantRes, menuRes] = await Promise.all([
            fetch(`${API_URL}/restaurants/${restaurantId}`),
            fetch(`${API_URL}/restaurants/${restaurantId}/menu`)
        ]);

        const restaurant = await restaurantRes.json();
        const menuItems = await menuRes.json();

        currentRestaurant = restaurant;
        showMenuModal(restaurant, menuItems);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load menu');
    }
};

function showMenuModal(restaurant, menuItems) {
    let modal = document.getElementById('menuModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'menuModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h2 class="modal-title">${restaurant.name}</h2>
                <button class="modal-close" onclick="closeMenuModal()">×</button>
            </div>
            <div class="modal-content">
                <p class="muted" style="margin-bottom: 24px;">${restaurant.description || ''}</p>
                ${menuItems.length === 0 ? '<p>No menu items available</p>' : menuItems.map(item => `
                    <div class="menu-item">
                        <div class="menu-item-info">
                            <h4>${item.name} ${item.is_vegetarian ? '🌱' : ''}</h4>
                            ${item.description ? `<p>${item.description}</p>` : ''}
                            <div class="menu-item-price">₹${item.price}</div>
                        </div>
                        <div class="menu-item-actions">
                            <button class="btn btn-primary btn-sm" onclick="addToCart(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price})">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    modal.classList.add('open');
    modal.onclick = (e) => {
        if (e.target === modal) closeMenuModal();
    };
}

window.closeMenuModal = () => {
    const modal = document.getElementById('menuModal');
    if (modal) modal.classList.remove('open');
};

// Cart Management
window.addToCart = (itemId, itemName, price) => {
    if (!isLoggedIn()) {
        alert('Please login to add items to cart');
        window.location.href = 'signup.html';
        return;
    }

    const existingItem = cart.find(i => i.menu_item_id === itemId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            menu_item_id: itemId,
            name: itemName,
            price: price,
            quantity: 1,
            restaurant_id: currentRestaurant.id
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();

    // Show notification
    const notification = document.createElement('div');
    notification.style.cssText = 'position: fixed; top: 90px; right: 20px; background: var(--primary); color: white; padding: 16px 24px; border-radius: var(--radius); z-index: 10000; box-shadow: var(--shadow-lg); animation: slideIn 0.3s ease;';
    notification.textContent = `Added ${itemName} to cart!`;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 2000);
};

function updateCartUI() {
    let cartBtn = document.getElementById('cartBtn');
    const headerActions = document.querySelector('.header-actions');

    if (!cartBtn && headerActions) {
        cartBtn = document.createElement('button');
        cartBtn.id = 'cartBtn';
        cartBtn.className = 'btn btn-sm';
        cartBtn.onclick = showCart;
        headerActions.insertBefore(cartBtn, headerActions.firstChild);
    }

    if (cartBtn) {
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBtn.textContent = `🛒 ${itemCount}`;
        cartBtn.style.display = itemCount > 0 ? 'inline-flex' : 'none';
    }
}

function showCart() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    let modal = document.getElementById('cartModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'cartModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h2 class="modal-title">Your Cart</h2>
                <button class="modal-close" onclick="closeCart()">×</button>
            </div>
            <div class="modal-content">
                ${cart.map((item, index) => `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <strong>${item.name}</strong>
                            <p>₹${item.price} × ${item.quantity}</p>
                        </div>
                        <div class="cart-controls">
                            <button class="btn btn-sm" onclick="updateQuantity(${index}, -1)">−</button>
                            <span>${item.quantity}</span>
                            <button class="btn btn-sm" onclick="updateQuantity(${index}, 1)">+</button>
                            <button class="btn btn-sm" onclick="removeFromCart(${index})">✕</button>
                        </div>
                    </div>
                `).join('')}
                <div class="cart-total">
                    <h3>Total: ₹${total}</h3>
                    <button class="btn btn-primary btn-lg" onclick="checkout()" style="width: 100%; margin-top: 16px;">
                        Checkout
                    </button>
                </div>
            </div>
        </div>
    `;

    modal.classList.add('open');
    modal.onclick = (e) => {
        if (e.target === modal) closeCart();
    };
}

window.closeCart = () => {
    const modal = document.getElementById('cartModal');
    if (modal) modal.classList.remove('open');
};

window.updateQuantity = (index, change) => {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    showCart();
};

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    if (cart.length === 0) {
        closeCart();
    } else {
        showCart();
    }
};

// Checkout
window.checkout = async () => {
    if (!isLoggedIn()) {
        alert('Please login to checkout');
        window.location.href = 'signup.html';
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                restaurant_id: cart[0].restaurant_id,
                items: cart.map(item => ({
                    menu_item_id: item.menu_item_id,
                    quantity: item.quantity
                }))
            })
        });

        if (!response.ok) throw new Error('Order failed');

        const order = await response.json();

        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
        closeCart();

        alert(`Order placed successfully!\nOrder ID: #${order.id}\nTotal: ₹${order.total_amount}`);
        window.location.href = 'my-orders.html';
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to place order. Please try again.');
    }
};

// Load data
if (document.getElementById('restaurantList')) {
    fetchRestaurants();
}
updateCartUI();

// Close modals on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeMenuModal();
        closeCart();
    }
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
