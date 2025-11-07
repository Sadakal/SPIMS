import * as Suppliers from "../models/suppliersModel.js";
import * as SpareParts from "../models/sparePartsModel.js";
import * as Orders from "../models/ordersModel.js";
import * as Requests from "../models/requestsModel.js";

export async function getMyProfile(req, res, next) {
  try {
    const supplier_Id = req.user.id;
    if (!supplier_Id) {
      return res
        .status(400)
        .json({ success: false, message: "Supplier ID not found in token" });
    }
    const profile = await Suppliers.findById(supplier_Id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "Supplier profile not found" });
    }
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateProfile(req, res, next) {
  try {
    const supplier_Id = req.user.id;
    const exists = await Suppliers.findById(supplier_Id);
    if (!exists)
      return res
        .status(404)
        .json({ success: false, message: "Supplier not found" });
    const updated = await Suppliers.updateSupplier(supplier_Id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function softDeleteProfile(req, res, next) {
  try {
    await Suppliers.softDeleteSupplier(req.user.id);
    res.json({ success: true, message: "Profile deactivated" });
  } catch (err) {
    next(err);
  }
}

export async function approveSparePart(req, res, next) {
  // accept admin request
  try {
    const supplier_id = req.user.id;
    const part = { ...req.body, supplier_id };
    const created = await SpareParts.createSparePart(part);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function rejectRequest(req, res, next) {
  // reject due to out of stock
  try {
    const { request_id } = req.body;
    if (!request_id)
      return res
        .status(400)
        .json({ success: false, message: "request_id is required" });
    await Requests.updateRequest(request_id, { status: "REJECTED" });
    res.json({
      success: true,
      message: "Request rejected due to stock constraints",
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyRequests(req, res, next) {
  try {
    const supplier_id = req.user.id;
    if (!supplier_id) {
      return res
        .status(400)
        .json({ success: false, message: "Supplier ID not found in token" });
    }
    const requests = await Requests.getRequestsBySupplier(supplier_id);
    res.json({ success: true, data: requests || [] });
  } catch (err) {
    next(err);
  }
}

export async function partialFulfillment(req, res, next) {
  try {
    const { orderDetailsID } = req.params;
    const { fulfilledQty, sparePart_id } = req.body;
    if (!fulfilledQty || !sparePart_id)
      return res.status(400).json({
        success: false,
        message: "fulfilledQty and sparePart_id required",
      });
    await SpareParts.decreaseStock(sparePart_id, fulfilledQty);
    const result = await Orders.partiallyFulfill(orderDetailsID, fulfilledQty);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
