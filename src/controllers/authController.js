import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as Users from "../models/usersModel.js";
import * as Suppliers from "../models/suppliersModel.js";
import * as Admins from "../models/adminModel.js";

export const ROLE = { USER: "USER", SUPPLIER: "SUPPLIER", ADMIN: "ADMIN" };

function signToken(payload) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Register User
export async function registerUser(req, res, next) {
  try {
    const { name, email, password, phone, state, city } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, message: "Email and password required" });
    const existing = await Users.findByEmail(email);
    if (existing)
      return res
        .status(409)
        .json({ success: false, message: "Email already in use" });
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
    res.status(201).json({
      success: true,
      user: { id: user.user_Id, name, email, role: ROLE.USER },
    });
  } catch (err) {
    next(err);
  }
}

// Register Supplier
export async function registerSupplier(req, res, next) {
  try {
    const { supplier_name, email, password, phone, state, city } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, message: "Email and password required" });
    const existing = await Suppliers.findByEmail(email);
    if (existing)
      return res
        .status(409)
        .json({ success: false, message: "Email already in use" });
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
    res.status(201).json({
      success: true,
      supplier: {
        id: supplier.supplier_Id,
        supplier_name,
        email,
        role: ROLE.SUPPLIER,
      },
    });
  } catch (err) {
    next(err);
  }
}

// Login (User or Supplier)
export async function login(req, res, next) {
  try {
    const { email, password, role } = req.body; // role: 'USER' | 'SUPPLIER'
    if (!email || !password || !role)
      return res.status(400).json({
        success: false,
        message: "Email, password, and role required",
      });
    if (role === ROLE.USER) {
      const entity = await Users.findByEmail(email);
      if (!entity)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      const match = await bcrypt.compare(password, entity.password);
      if (!match)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      const token = signToken({ id: entity.user_Id, role: ROLE.USER });
      return res.json({ success: true, token, role: ROLE.USER });
    }
    if (role === ROLE.SUPPLIER) {
      const entity = await Suppliers.findByEmail(email);
      if (!entity)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      const match = await bcrypt.compare(password, entity.password);
      if (!match)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      const token = signToken({ id: entity.supplier_Id, role: ROLE.SUPPLIER });
      return res.json({ success: true, token, role: ROLE.SUPPLIER });
    }
    if (role === ROLE.ADMIN) {
      const entity = await Admins.findByEmail(email);
      if (!entity)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });

      // Prefer bcrypt comparison (hashed passwords). If it fails, fall back to
      // plain-text comparison to support legacy records seeded without hashing.
      let isPasswordValid = false;
      try {
        isPasswordValid = await bcrypt.compare(password, entity.password);
      } catch (_) {
        // ignore compare errors and try plaintext
      }
      if (!isPasswordValid) {
        isPasswordValid = password === entity.password;
      }
      if (!isPasswordValid)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });

      const token = signToken({ id: entity.admin_Id, role: ROLE.ADMIN });
      return res.json({ success: true, token, role: ROLE.ADMIN });
    }
    return res.status(400).json({ success: false, message: "Unknown role" });
  } catch (err) {
    next(err);
  }
}
