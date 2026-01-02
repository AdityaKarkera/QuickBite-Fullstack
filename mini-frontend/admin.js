const API_URL = 'http://localhost:8000';

// Auth & Tabs
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const tabs = document.querySelectorAll('.tab');
const sections = document.querySelectorAll('.section');

function checkAdminAuth() {
  const token = localStorage.getItem('token');
  if (token) {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    loadRestaurants();
    loadOrders();
  } else {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
  }
}

document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;

  const formData = new FormData();
  formData.append('username', email);
  formData.append('password', password);

  try {
    const res = await fetch(`${API_URL}/auth/token`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Login failed');
    const data = await res.json();
    localStorage.setItem('token', data.access_token);
    checkAdminAuth();
  } catch (err) {
    alert('Login failed');
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('token');
  checkAdminAuth();
});

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).classList.add('active');
  });
});

// ===================== RESTAURANTS =====================

async function loadRestaurants() {
  const res = await fetch(`${API_URL}/restaurants`);
  const data = await res.json();

  // store list globally so editRestaurant can find by id
  window.restaurants = data;

  const list = document.getElementById('restaurantList');
  const select = document.getElementById('menuRestaurantSelect');

  list.innerHTML = `<table>
      <thead><tr><th>ID</th><th>Name</th><th>Location</th><th>Actions</th></tr></thead>
      <tbody>${data.map(r => `
          <tr>
              <td>${r.id}</td>
              <td>${r.name}</td>
              <td>${r.location || ''}</td>
              <td>
                  <button class="btn-sm" onclick="editRestaurant(${r.id})">Edit</button>
                  <button class="btn-sm" onclick="deleteRestaurant(${r.id})">Delete</button>
              </td>
          </tr>`).join('')}
      </tbody></table>`;

  select.innerHTML = `<option value="">Select Restaurant</option>` +
    data.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

window.showAddRestaurantModal = () => {
  document.getElementById('restaurantForm').reset();
  document.getElementById('restId').value = '';
  document.getElementById('restaurantModal').classList.add('open');
};

document.getElementById('restaurantForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('restId').value;
  const data = {
    name: document.getElementById('restName').value,
    description: document.getElementById('restDesc').value,
    location: document.getElementById('restLoc').value,
    image_url: document.getElementById('restImg').value
  };

  const token = localStorage.getItem('token');
  const method = id ? 'PUT' : 'POST';
  const url = id ? `${API_URL}/restaurants/${id}` : `${API_URL}/restaurants`;

  await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });

  document.getElementById('restaurantModal').classList.remove('open');
  loadRestaurants();
});

// NEW: edit & delete handlers

function editRestaurant(id) {
  const restaurant = (window.restaurants || []).find(r => r.id === id);
  if (!restaurant) {
    alert('Restaurant not found');
    return;
  }

  document.getElementById('restId').value = restaurant.id;
  document.getElementById('restName').value = restaurant.name || '';
  document.getElementById('restDesc').value = restaurant.description || '';
  document.getElementById('restLoc').value = restaurant.location || '';
  document.getElementById('restImg').value = restaurant.image_url || '';

  document.getElementById('restaurantModal').classList.add('open');
}

async function deleteRestaurant(id) {
  if (!confirm('Delete this restaurant?')) return;

  const token = localStorage.getItem('token');
  if (!token) {
    alert('Not logged in as admin');
    return;
  }

  const res = await fetch(`${API_URL}/restaurants/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    alert('Failed to delete: ' + (err.detail || res.statusText));
    return;
  }

  loadRestaurants();
}

// ===================== MENU =====================

window.loadMenuForRestaurant = async () => {
  const restId = document.getElementById('menuRestaurantSelect').value;
  if (!restId) return;
  const res = await fetch(`${API_URL}/restaurants/${restId}/menu`);
  const data = await res.json();
  const list = document.getElementById('menuList');

  list.innerHTML = `<table>
      <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Actions</th></tr></thead>
      <tbody>${data.map(m => `
          <tr>
              <td>${m.id}</td>
              <td>${m.name}</td>
              <td>${m.price}</td>
              <td>
                  <button class="btn-sm" onclick="deleteMenuItem(${m.id})">Delete</button>
              </td>
          </tr>`).join('')}
      </tbody></table>`;
};

window.showAddMenuItemModal = () => {
  if (!document.getElementById('menuRestaurantSelect').value) {
    alert('Select a restaurant first');
    return;
  }
  document.getElementById('menuItemForm').reset();
  document.getElementById('menuItemModal').classList.add('open');
};

document.getElementById('menuItemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const restId = document.getElementById('menuRestaurantSelect').value;
  const data = {
    name: document.getElementById('menuName').value,
    description: document.getElementById('menuDesc').value,
    price: parseFloat(document.getElementById('menuPrice').value),
    image_url: document.getElementById('menuImg').value,
    restaurant_id: parseInt(restId)
  };

  const token = localStorage.getItem('token');
  await fetch(`${API_URL}/restaurants/${restId}/menu`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });

  document.getElementById('menuItemModal').classList.remove('open');
  loadMenuForRestaurant();
});

// ===================== ORDERS =====================

window.loadOrders = async () => {
  const token = localStorage.getItem('token');
  try {
    const res = await fetch(`${API_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch orders');
    const data = await res.json();
    const list = document.getElementById('ordersList');

    list.innerHTML = `<table>
        <thead><tr><th>ID</th><th>User</th><th>Restaurant</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${data.map(o => `
            <tr>
                <td>${o.id}</td>
                <td>${o.user_id}</td>
                <td>${o.restaurant_id}</td>
                <td>₹${o.total_amount}</td>
                <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                <td>
                    <select onchange="updateStatus(${o.id}, this.value)">
                        <option value="">Update Status</option>
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="delivering">Delivering</option>
                        <option value="delivered">Delivered</option>
                    </select>
                </td>
            </tr>`).join('')}
        </tbody></table>`;
  } catch (err) {
    console.error(err);
  }
};

window.updateStatus = async (id, status) => {
  if (!status) return;
  const token = localStorage.getItem('token');
  await fetch(`${API_URL}/orders/${id}/status?status=${status}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  loadOrders();
};

// Close modals
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.modal').classList.remove('open');
  });
});

checkAdminAuth();
