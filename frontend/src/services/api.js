const API_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Authentication
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  register: async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    return res.json();
  },

  signup: async (userData) => {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return res.json();
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  getUsers: async () => {
    const res = await fetch(`${API_URL}/auth/users`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  // Products
  getProducts: async (search = '', inStock = false) => {
    let url = `${API_URL}/products?search=${encodeURIComponent(search)}`;
    if (inStock) url += `&inStock=true`;
    
    const res = await fetch(url, {
      headers: getHeaders(),
    });
    return res.json();
  },

  getProductById: async (id) => {
    const res = await fetch(`${API_URL}/products/${id}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  createProduct: async (formData) => {
    // Note: Since we are uploading a file (multipart/form-data), 
    // we don't set Content-Type header manually (the browser does it automatically)
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return res.json();
  },

  updateProduct: async (id, formData) => {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'PUT',
      headers,
      body: formData,
    });
    return res.json();
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Customers
  getCustomers: async (search = '') => {
    const res = await fetch(`${API_URL}/customers?search=${encodeURIComponent(search)}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  getCustomerById: async (id) => {
    const res = await fetch(`${API_URL}/customers/${id}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  createCustomer: async (customerData) => {
    const res = await fetch(`${API_URL}/customers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(customerData),
    });
    return res.json();
  },

  updateCustomer: async (id, customerData) => {
    const res = await fetch(`${API_URL}/customers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(customerData),
    });
    return res.json();
  },

  deleteCustomer: async (id) => {
    const res = await fetch(`${API_URL}/customers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Orders
  getOrders: async () => {
    const res = await fetch(`${API_URL}/orders`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  getOrderById: async (id) => {
    const res = await fetch(`${API_URL}/orders/${id}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  createOrder: async (orderData) => {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData),
    });
    return res.json();
  },

  updateOrderStatus: async (id, status) => {
    const res = await fetch(`${API_URL}/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  // Deliveries
  getDeliveries: async (status = '') => {
    let url = `${API_URL}/deliveries`;
    if (status) url += `?status=${status}`;
    
    const res = await fetch(url, {
      headers: getHeaders(),
    });
    return res.json();
  },

  getDeliveryById: async (id) => {
    const res = await fetch(`${API_URL}/deliveries/${id}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  updateDelivery: async (id, deliveryData) => {
    const res = await fetch(`${API_URL}/deliveries/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(deliveryData),
    });
    return res.json();
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    const res = await fetch(`${API_URL}/dashboard/stats`, {
      headers: getHeaders(),
    });
    return res.json();
  }
};
