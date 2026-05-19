const { getPool } = require('../config/db');

// @desc    Get all products (with search and stock filters)
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res) => {
  const { search, inStock } = req.query;

  try {
    const db = getPool();
    let query = 'SELECT * FROM products';
    let queryParams = [];

    let conditions = [];

    // Search filter (searches name or description)
    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    // Stock filter (if true, shows only products in stock)
    if (inStock === 'true') {
      conditions.push('stock_quantity > 0');
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const [products] = await db.query(query, queryParams);
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('getProducts error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    const [products] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    
    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, product: products[0] });
  } catch (error) {
    console.error('getProductById error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching product' });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  const { name, description, price, stock_quantity } = req.body;
  
  if (!name || !price || stock_quantity === undefined) {
    return res.status(400).json({ success: false, message: 'Please provide product name, price, and stock quantity' });
  }

  // Handle uploaded image path
  let imageUrl = '/uploads/default-product.png'; // default fallback
  if (req.file) {
    imageUrl = `/uploads/${req.file.filename}`;
  }

  try {
    const db = getPool();
    const [result] = await db.query(
      'INSERT INTO products (name, description, price, stock_quantity, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description || '', parseFloat(price), parseInt(stock_quantity), imageUrl]
    );

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: {
        id: result.insertId,
        name,
        description,
        price: parseFloat(price),
        stock_quantity: parseInt(stock_quantity),
        image_url: imageUrl
      }
    });
  } catch (error) {
    console.error('createProduct error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating product' });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock_quantity } = req.body;

  try {
    const db = getPool();
    
    // Check if product exists
    const [products] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const currentProduct = products[0];

    // Determine values to update
    const updatedName = name || currentProduct.name;
    const updatedDescription = description !== undefined ? description : currentProduct.description;
    const updatedPrice = price !== undefined ? parseFloat(price) : currentProduct.price;
    const updatedStock = stock_quantity !== undefined ? parseInt(stock_quantity) : currentProduct.stock_quantity;
    
    let updatedImageUrl = currentProduct.image_url;
    if (req.file) {
      updatedImageUrl = `/uploads/${req.file.filename}`;
    }

    await db.query(
      'UPDATE products SET name = ?, description = ?, price = ?, stock_quantity = ?, image_url = ? WHERE id = ?',
      [updatedName, updatedDescription, updatedPrice, updatedStock, updatedImageUrl, id]
    );

    return res.json({
      success: true,
      message: 'Product updated successfully',
      product: {
        id: parseInt(id),
        name: updatedName,
        description: updatedDescription,
        price: updatedPrice,
        stock_quantity: updatedStock,
        image_url: updatedImageUrl
      }
    });
  } catch (error) {
    console.error('updateProduct error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating product' });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    
    // Check if product exists
    const [products] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await db.query('DELETE FROM products WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('deleteProduct error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
