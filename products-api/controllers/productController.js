const products = require('../data/products');

const getAllProducts = (req, res, next) => {
  try {
    res.json(products);
  } catch (err) { next(err); }
};

const getProductById = (req, res, next) => {
  try {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
      const error = new Error('Product not found.'); error.statusCode = 404; return next(error);
    }
    res.json(product);
  } catch (err) { next(err); }
};

const createProduct = (req, res, next) => {
  try {
    const { name, price, description, category, stock } = req.body;
    const newProduct = {
      id: Date.now().toString(),
      name, price: parseFloat(price),
      description: description || '',
      category: category || 'General',
      stock: parseInt(stock) || 0,
      createdBy: req.user.id,
      createdAt: new Date().toISOString(),
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
  } catch (err) { next(err); }
};

const updateProduct = (req, res, next) => {
  try {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      const error = new Error('Product not found.'); error.statusCode = 404; return next(error);
    }
    const { name, price, description, category, stock } = req.body;
    products[index] = {
      ...products[index], name,
      price: parseFloat(price),
      description: description || '',
      category: category || 'General',
      stock: parseInt(stock) || 0,
      updatedAt: new Date().toISOString(),
    };
    res.json(products[index]);
  } catch (err) { next(err); }
};

const patchProduct = (req, res, next) => {
  try {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      const error = new Error('Product not found.'); error.statusCode = 404; return next(error);
    }
    products[index] = { ...products[index], ...req.body, updatedAt: new Date().toISOString() };
    res.json(products[index]);
  } catch (err) { next(err); }
};

const deleteProduct = (req, res, next) => {
  try {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      const error = new Error('Product not found.'); error.statusCode = 404; return next(error);
    }
    products.splice(index, 1);
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) { next(err); }
};

const getStats = (req, res, next) => {
  try {
    const total = products.length;
    const totalValue = products.reduce((sum, p) => sum + Number(p.price), 0);
    const avgPrice = total > 0 ? (totalValue / total).toFixed(2) : 0;
    const categories = [...new Set(products.map(p => p.category))];
    res.json({ totalProducts: total, totalValue: totalValue.toFixed(2), averagePrice: avgPrice, categories: categories.length });
  } catch (err) { next(err); }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, patchProduct, deleteProduct, getStats };