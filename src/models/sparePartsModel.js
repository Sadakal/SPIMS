import { pool } from '../configs/dbConfig.js';
import * as Inventory from './inventoryManagementModel.js';

export async function createSparePart(sp) {
  const sql = `INSERT INTO spareparts (supplier_id, sparePartName, sparePartType, quantityInStock, category, modelType, brand, price, description, partImage)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [sp.supplier_id, sp.sparePartName, sp.sparePartType, sp.quantityInStock, sp.category, sp.modelType, sp.brand, sp.price, sp.description, sp.partImage];
  const [result] = await pool.execute(sql, params);
  return { sparePart_Id: result.insertId, ...sp };
}

export async function getAllSpareParts() {
  const [rows] = await pool.execute('SELECT * FROM spareparts');
  return rows;
}

export async function findById(sparePart_Id) {
  const [rows] = await pool.execute('SELECT * FROM spareparts WHERE sparePart_Id = ?', [sparePart_Id]);
  return rows[0] || null;
}

export async function updateSparePart(sparePart_Id, data) {
  const fields = [];
  const values = [];
  Object.entries(data).forEach(([k, v]) => {
    fields.push(`${k} = ?`);
    values.push(v);
  });
  if (fields.length === 0) return await findById(sparePart_Id);
  const sql = `UPDATE spareparts SET ${fields.join(', ')} WHERE sparePart_Id = ?`;
  values.push(sparePart_Id);
  await pool.execute(sql, values);
  return findById(sparePart_Id);
}

export async function deleteSparePart(sparePart_Id) {
  await pool.execute('DELETE FROM spareparts WHERE sparePart_Id = ?', [sparePart_Id]);
}

export async function decreaseStock(sparePart_Id, amount) {
  await pool.execute('UPDATE spareparts SET quantityInStock = quantityInStock - ? WHERE sparePart_Id = ? AND quantityInStock >= ?', [amount, sparePart_Id, amount]);
  const [rows] = await pool.execute('SELECT quantityInStock FROM spareparts WHERE sparePart_Id = ?', [sparePart_Id]);
  const remainingStock = rows[0]?.quantityInStock ?? null;
  if (remainingStock !== null) {
    await Inventory.logTransaction({ sparePart_id: sparePart_Id, remainingStock, transactionType: 'DECREASE' });
  }
}




