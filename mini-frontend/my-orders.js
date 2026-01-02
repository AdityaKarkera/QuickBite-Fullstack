const API_URL = 'http://localhost:8000';

// Set current year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Check if logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to view your orders');
        window.location.href = 'signup.html';
        return false;
    }
    return true;
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('cart');
    window.location.href = 'index.html';
});

// Fetch orders
async function fetchOrders() {
    if (!checkAuth()) return;

    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/orders/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch orders');
        }

        const orders = await response.json();
        renderOrders(orders);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('ordersContent').innerHTML = `
            <div class="empty-state">
                <h2>Failed to load orders</h2>
                <p>Please try again later</p>
            </div>
        `;
    }
}

function renderOrders(orders) {
    const container = document.getElementById('ordersContent');

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h2>No orders yet 🍽️</h2>
                <p class="muted">Start ordering from your favorite restaurants!</p>
                <button class="btn primary" onclick="location.href='index.html'">Browse Restaurants</button>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">Order #${order.id}</div>
                    <div class="muted" style="font-size: 0.9em; margin-top: 5px;">
                        ${new Date(order.created_at).toLocaleString()}
                    </div>
                </div>
                <div class="order-status status-${order.status}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </div>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <strong>Item ${item.menu_item_id}</strong> × ${item.quantity}
                        <span style="float: right; color: #666;">₹${item.price * item.quantity}</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="order-total">
                Total: ₹${order.total_amount}
            </div>
            
            ${order.status !== 'delivered' ? `
                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #666;">Estimated delivery: 30-40 mins</span>
                        <button class="btn tiny" onclick="refreshOrders()">Refresh Status</button>
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
}

window.refreshOrders = () => {
    fetchOrders();
};

// Load orders on page load
fetchOrders();

// Auto-refresh every 30 seconds
setInterval(fetchOrders, 30000);
