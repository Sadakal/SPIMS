import * as Orders from '../models/ordersModel.js';

export async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const order = await Orders.createOrder(userId);
    res.status(201).json({ success: true, data: order });
  } catch (err) { next(err); }
}

export async function addDetail(req, res, next) {
  try {
    const { orderId } = req.params;
    const detail = await Orders.addOrderDetail(orderId, req.body);
    res.status(201).json({ success: true, data: detail });
  } catch (err) { next(err); }
}

export async function myOrders(req, res, next) {
  try {
    const data = await Orders.getOrdersByUser(req.user.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getById(req, res, next) {
  try {
    const order = await Orders.getOrderById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
}

export async function updateQuantity(req, res, next) {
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

export async function remove(req, res, next) {
  try {
    await Orders.deleteOrder(req.params.orderId, req.user.id);
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) { next(err); }
}




