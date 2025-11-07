import { pool } from '../configs/dbConfig.js';

export async function createOrder(user_id, status = 'PENDING') {
  const [result] = await pool.execute(
    'INSERT INTO orders (user_id, orderDate, status) VALUES (?, NOW(), ?)',
    [user_id, status]
  );
  return { orderId: result.insertId, user_id, status };
}

export async function addOrderDetail(orderId, detail) {
  const sql = `INSERT INTO orderdetails (orderId, sparePart_id, status, quantity, price)
               VALUES (?, ?, ?, ?, ?)`;
  const params = [orderId, detail.sparePart_id, detail.status || 'PENDING', detail.quantity, detail.price];
  const [result] = await pool.execute(sql, params);
  return { orderDetailsID: result.insertId, orderId, ...detail };
}

export async function getOrderById(orderId) {
  const [orders] = await pool.execute('SELECT * FROM orders WHERE orderId = ?', [orderId]);
  const order = orders[0];
  if (!order) return null;
  const [details] = await pool.execute('SELECT * FROM orderdetails WHERE orderId = ?', [orderId]);
  order.details = details;
  return order;
}

export async function getOrdersByUser(user_id) {
  const [orders] = await pool.execute('SELECT * FROM orders WHERE user_Id = ?', [user_id]);
  
  // Get details for each order
  for (let order of orders) {
    const [details] = await pool.execute('SELECT * FROM orderdetails WHERE orderId = ?', [order.orderId]);
    order.details = details;
  }
  
  return orders;
}

export async function updateOrderDetailQuantity(orderDetailsID, quantity) {
  const [result] = await pool.execute(
    'UPDATE orderdetails SET quantity = ? WHERE orderDetailsID = ?', 
    [quantity, orderDetailsID]
  );
  if (result.affectedRows === 0) {
    throw new Error('Order detail not found');
  }
  return result;
}

export async function deleteOrder(orderId, user_id) {
  await pool.execute('DELETE FROM orderdetails WHERE orderId = ?', [orderId]);
  await pool.execute('DELETE FROM orders WHERE orderId = ? AND user_id = ?', [orderId, user_id]);
}

export async function partiallyFulfill(orderDetailsID, fulfilledQty) {
  const [rows] = await pool.execute('SELECT quantity FROM orderdetails WHERE orderDetailsID = ?', [orderDetailsID]);
  if (!rows[0]) return null;
  const remaining = Math.max(0, rows[0].quantity - fulfilledQty);
  await pool.execute('UPDATE orderdetails SET quantity = ?, status = ? WHERE orderDetailsID = ?', [remaining, remaining === 0 ? 'FULFILLED' : 'PARTIAL', orderDetailsID]);
  return { orderDetailsID, remaining };
}




