import bcrypt from "bcrypt";
import * as Admin from "../models/adminModel.js";
import * as Users from "../models/usersModel.js";
import * as Suppliers from "../models/suppliersModel.js";
import * as SpareParts from "../models/sparePartsModel.js";
import * as Orders from "../models/ordersModel.js";
import * as Requests from "../models/requestsModel.js";
import * as Inventory from "../models/inventoryManagementModel.js";

// Admin account management
export async function createAdmin(req, res, next) {
  try {
    const { admin_name, email, password, phone } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, message: "Email and password required" });
    const existing = await Admin.findByEmail(email);
    if (existing)
      return res
        .status(409)
        .json({ success: false, message: "Email already in use" });
    const hashed = await bcrypt.hash(password, 10);
    const created = await Admin.createAdmin({
      role_id: 3,
      admin_name,
      email,
      password: hashed,
      phone,
    });
    res
      .status(201)
      .json({
        success: true,
        data: { admin_Id: created.admin_Id, admin_name, email },
      });
  } catch (err) {
    next(err);
  }
}

export async function listAdmins(req, res, next) {
  try {
    const data = await Admin.getAllAdmins();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateAdmin(req, res, next) {
  try {
    const { admin_Id } = req.params;
    const payload = { ...req.body };
    if (payload.password)
      payload.password = await bcrypt.hash(payload.password, 10);
    const updated = await Admin.updateAdmin(admin_Id, payload);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdmin(req, res, next) {
  try {
    const { admin_Id } = req.params;
    await Admin.softDeleteAdmin(admin_Id);
    res.json({ success: true, message: "Admin deactivated" });
  } catch (err) {
    next(err);
  }
}

// Users management
export async function listUsers(req, res, next) {
  try {
    const data = await Users.getAllUsers();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, phone, state, city } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await Users.createUser({
      role_id: 1,
      name,
      email,
      password: hashed,
      phone,
      state,
      city,
    });
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { user_Id } = req.params;
    const payload = { ...req.body };
    if (payload.password)
      payload.password = await bcrypt.hash(payload.password, 10);
    const updated = await Users.updateUser(user_Id, payload);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const { user_Id } = req.params;
    await Users.softDeleteUser(user_Id);
    res.json({ success: true, message: "User deactivated" });
  } catch (err) {
    next(err);
  }
}

// Suppliers management
export async function listSuppliers(req, res, next) {
  try {
    const data = await Suppliers.getAllSuppliers();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createSupplier(req, res, next) {
  try {
    const { supplier_name, email, password, phone, state, city } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const supplier = await Suppliers.createSupplier({
      supplier_name,
      email,
      password: hashed,
      role_id: 2,
      phone,
      state,
      city,
    });
    res.status(201).json({ success: true, data: supplier });
  } catch (err) {
    next(err);
  }
}

export async function updateSupplier(req, res, next) {
  try {
    const { supplier_Id } = req.params;
    const id = parseInt(supplier_Id, 10);
    if (isNaN(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid supplier ID" });
    }
    const payload = { ...req.body };
    if (payload.password)
      payload.password = await bcrypt.hash(payload.password, 10);
    const updated = await Suppliers.updateSupplier(id, payload);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteSupplier(req, res, next) {
  try {
    const { supplier_Id } = req.params;
    await Suppliers.softDeleteSupplier(supplier_Id);
    res.json({ success: true, message: "Supplier deactivated" });
  } catch (err) {
    next(err);
  }
}

// Spare parts management
export async function listSpareParts(req, res, next) {
  try {
    const data = await SpareParts.getAllSpareParts();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createSparePart(req, res, next) {
  try {
    const created = await SpareParts.createSparePart(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateSparePart(req, res, next) {
  try {
    const { sparePart_Id } = req.params;
    const updated = await SpareParts.updateSparePart(sparePart_Id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteSparePart(req, res, next) {
  try {
    const { sparePart_Id } = req.params;
    await SpareParts.deleteSparePart(sparePart_Id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    next(err);
  }
}

export async function adjustStock(req, res, next) {
  try {
    const { sparePart_id, newStock, orderDetailsID } = req.body;
    if (typeof newStock !== "number")
      return res
        .status(400)
        .json({ success: false, message: "newStock must be a number" });
    const updated = await SpareParts.updateSparePart(sparePart_id, {
      quantityInStock: newStock,
    });
    await Inventory.logTransaction({
      orderDetailsID: orderDetailsID || null,
      sparePart_id,
      remainingStock: newStock,
      transactionType: "MANUAL_ADJUST",
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

// Requests to Suppliers
export async function sendRequest(req, res, next) {
  try {
    const admin_id = req.user.id;
    const payload = { ...req.body, admin_id };
    const created = await Requests.createRequest(payload);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function listRequests(req, res, next) {
  try {
    const data = await Requests.listRequests();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateRequest(req, res, next) {
  try {
    const { request_id } = req.params;
    const updated = await Requests.updateRequest(request_id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

// Orders oversight
export async function listOrders(req, res, next) {
  try {
    const [rows] = await (
      await import("../configs/dbConfig.js")
    ).pool.execute("SELECT * FROM orders ORDER BY orderDate DESC");
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req, res, next) {
  try {
    const data = await Orders.getOrderById(req.params.orderId);
    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function approveOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    await (
      await import("../configs/dbConfig.js")
    ).pool.execute("UPDATE orders SET status = ? WHERE orderId = ?", [
      "APPROVED",
      orderId,
    ]);
    res.json({ success: true, message: "Order approved" });
  } catch (err) {
    next(err);
  }
}

export async function rejectOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    await (
      await import("../configs/dbConfig.js")
    ).pool.execute("UPDATE orders SET status = ? WHERE orderId = ?", [
      "REJECTED",
      orderId,
    ]);
    res.json({ success: true, message: "Order rejected" });
  } catch (err) {
    next(err);
  }
}
