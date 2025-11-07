import * as Users from '../models/usersModel.js';
import * as SpareParts from '../models/sparePartsModel.js';
import * as Orders from '../models/ordersModel.js';

export async function getAllProducts(req, res, next) {
  try {
    const parts = await SpareParts.getAllSpareParts();
    res.json({ success: true, data: parts });
  } catch (err) {
         console.log("error products", err);
     next(err); }
}

export async function createOrder(req, res, next) {
  try {
    const userId = req.user.id;
    const { items } = req.body; // items: [{ sparePart_id, quantity, price }]
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ success: false, message: 'Items required' });
    const order = await Orders.createOrder(userId);
    for (const item of items) {
      await Orders.addOrderDetail(order.orderId, { sparePart_id: item.sparePart_id, quantity: item.quantity, price: item.price, status: 'PENDING' });
    }
    const full = await Orders.getOrderById(order.orderId);
    res.status(201).json({ success: true, data: full });
  } catch (err) { next(err); }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Orders.getOrdersByUser(req.user.id);
    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
}

export async function updateOrderQuantity(req, res, next) {
  try {
    const { orderDetailsID } = req.params;
    const { quantity } = req.body;
    
    if (!orderDetailsID) {
      return res.status(400).json({ success: false, message: 'orderDetailsID is required' });
    }
    
    if (!quantity || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Valid quantity is required' });
    }
    
    const orderDetailsIdNum = parseInt(orderDetailsID, 10);
    if (isNaN(orderDetailsIdNum)) {
      return res.status(400).json({ success: false, message: 'Invalid orderDetailsID' });
    }
    
    await Orders.updateOrderDetailQuantity(orderDetailsIdNum, quantity);
    res.json({ success: true, message: 'Quantity updated' });
  } catch (err) { 
    console.error('Error updating order detail quantity:', err);
    next(err); 
  }
}

export async function deleteMyOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    await Orders.deleteOrder(orderId, req.user.id);
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) { next(err); }
}

export async function deleteMyAccount(req, res, next) {
  try {
    await Users.softDeleteUser(req.user.id);
    res.json({ success: true, message: 'Account deactivated' });
  } catch (err) { next(err); }
}




