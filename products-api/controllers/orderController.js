const orders = require('../data/orders');
const products = require('../data/products');

// ─── Place Order ──────────────────────────────────────────────────────
const placeOrder = (req, res, next) => {
  try {
    const { items } = req.body;

    // Validate each product exists and has enough stock
    const resolvedItems = [];
    for (const item of items) {
      const product = products.find(p => p.id === item.productId);
      if (!product) {
        const error = new Error(`Product with id ${item.productId} not found.`);
        error.statusCode = 404;
        return next(error);
      }
      if (product.stock < item.quantity) {
        const error = new Error(`Not enough stock for "${product.name}". Available: ${product.stock}`);
        error.statusCode = 400;
        return next(error);
      }
      resolvedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: parseFloat((product.price * item.quantity).toFixed(2)),
      });
      // Deduct stock
      product.stock -= item.quantity;
    }

    const total = resolvedItems.reduce((sum, i) => sum + i.subtotal, 0);

    const newOrder = {
      id: Date.now().toString(),
      userId: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      items: resolvedItems,
      total: parseFloat(total.toFixed(2)),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    orders.push(newOrder);
    res.status(201).json({ message: 'Order placed successfully.', order: newOrder });

  } catch (err) { next(err); }
};

// ─── Get My Orders ────────────────────────────────────────────────────
const getMyOrders = (req, res, next) => {
  try {
    const myOrders = orders.filter(o => o.userId === req.user.id);
    res.json(myOrders);
  } catch (err) { next(err); }
};

// ─── Get All Orders (admin) ───────────────────────────────────────────
const getAllOrders = (req, res, next) => {
  try {
    res.json(orders);
  } catch (err) { next(err); }
};

// ─── Update Order Status (admin) ──────────────────────────────────────
const updateOrderStatus = (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      const error = new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
      error.statusCode = 400;
      return next(error);
    }
    const order = orders.find(o => o.id === req.params.id);
    if (!order) {
      const error = new Error('Order not found.'); error.statusCode = 404; return next(error);
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();
    res.json({ message: 'Order status updated.', order });
  } catch (err) { next(err); }
};

module.exports = { placeOrder, getMyOrders, getAllOrders, updateOrderStatus };