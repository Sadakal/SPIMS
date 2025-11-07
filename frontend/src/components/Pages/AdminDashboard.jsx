import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Modal,
  Form,
  Alert,
  Badge,
  Spinner,
  InputGroup,
  ButtonGroup,
} from "react-bootstrap";
import api from "../../utils/api";

export function AdminDashboard() {
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [section, setSection] = useState("users"); // users | suppliers | parts | orders | requests

  // Users state
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Create/Edit modal state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // null => create mode
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    state: "",
    city: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = useCallback((type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 4000);
  }, []);

  // Auth guard: only ADMIN
  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      if (!token || !userStr) {
        navigate("/login");
        return;
      }
      const user = JSON.parse(userStr);
      if (user.role !== "ADMIN") {
        navigate("/login");
        return;
      }
    } catch {
      navigate("/login");
      return;
    } finally {
      setAuthChecked(true);
    }
  }, [navigate]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/users");
      if (res.data.success) setUsers(res.data.data || []);
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authChecked) return;
    if (section === "users") loadUsers();
    if (section === "suppliers") loadSuppliers();
    if (section === "parts") loadParts();
    if (section === "orders") loadOrders();
    if (section === "requests") loadRequests();
  }, [authChecked, section, loadUsers, loadSuppliers, loadParts, loadOrders, loadRequests]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        String(u.user_Id || "").includes(q) ||
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        String(u.isActive ?? "")
          .toLowerCase()
          .includes(q)
    );
  }, [users, search]);

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      state: "",
      city: "",
    });
    setErrors({});
  };

  const openCreateUser = () => {
    setEditingUser(null);
    resetForm();
    setShowUserModal(true);
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || "",
      email: u.email || "",
      password: "",
      phone: u.phone || "",
      state: u.state || "",
      city: u.city || "",
    });
    setErrors({});
    setShowUserModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^[0-9]{7,15}$/;

    if (!formData.name?.trim()) newErrors.name = "Name is required";
    if (!formData.email?.trim()) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Enter a valid email";

    if (!editingUser) {
      // Creating user requires password
      if (!formData.password) newErrors.password = "Password is required";
      else if (formData.password.length < 6)
        newErrors.password = "Min 6 characters";
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = "Min 6 characters";
    }

    if (formData.phone && !phoneRegex.test(formData.phone))
      newErrors.phone = "Enter a valid phone";

    return newErrors;
  };

  const saveUser = async () => {
    const v = validateForm();
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      if (editingUser) {
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        const res = await api.put(
          `/admin/users/${editingUser.user_Id}`,
          payload
        );
        if (res.data.success) {
          showToast("success", "User updated");
          setShowUserModal(false);
          await loadUsers();
        }
      } else {
        const res = await api.post("/admin/users", formData);
        if (res.data.success) {
          showToast("success", "User created");
          setShowUserModal(false);
          await loadUsers();
        }
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (u) => {
    setDeletingUser(u);
    setShowDeleteModal(true);
  };

  const deleteUser = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/admin/users/${deletingUser.user_Id}`);
      if (res.data.success) {
        showToast("success", "User deactivated");
        setShowDeleteModal(false);
        setDeletingUser(null);
        await loadUsers();
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // Suppliers state & CRUD
  const [suppliers, setSuppliers] = useState([]);
  const [supplierModal, setSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierData, setSupplierData] = useState({
    supplier_name: "",
    email: "",
    password: "",
    phone: "",
    state: "",
    city: "",
  });
  const [supplierErrors, setSupplierErrors] = useState({});
  const [supplierSaving, setSupplierSaving] = useState(false);
  const [supplierDeleteModal, setSupplierDeleteModal] = useState(false);
  const [deletingSupplier, setDeletingSupplier] = useState(null);

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/suppliers");
      if (res.data.success) setSuppliers(res.data.data || []);
    } catch (e) {
      showToast(
        "danger",
        e.response?.data?.message || "Failed to load suppliers"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const openCreateSupplier = () => {
    setEditingSupplier(null);
    setSupplierData({
      supplier_name: "",
      email: "",
      password: "",
      phone: "",
      state: "",
      city: "",
    });
    setSupplierErrors({});
    setSupplierModal(true);
  };

  const openEditSupplier = (s) => {
    setEditingSupplier(s);
    setSupplierData({
      supplier_name: s.supplier_name || "",
      email: s.email || "",
      password: "",
      phone: s.phone || "",
      state: s.state || "",
      city: s.city || "",
    });
    setSupplierErrors({});
    setSupplierModal(true);
  };

  const validateSupplier = () => {
    const v = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^[0-9]{7,15}$/;
    if (!supplierData.supplier_name?.trim())
      v.supplier_name = "Name is required";
    if (!supplierData.email?.trim()) v.email = "Email is required";
    else if (!emailRegex.test(supplierData.email))
      v.email = "Enter a valid email";
    if (!editingSupplier && !supplierData.password)
      v.password = "Password is required";
    if (supplierData.password && supplierData.password.length < 6)
      v.password = "Min 6 characters";
    if (supplierData.phone && !phoneRegex.test(supplierData.phone))
      v.phone = "Enter a valid phone";
    return v;
  };

  const saveSupplier = async () => {
    const v = validateSupplier();
    setSupplierErrors(v);
    if (Object.keys(v).length) return;
    setSupplierSaving(true);
    try {
      if (editingSupplier) {
        const payload = { ...supplierData };
        if (!payload.password) delete payload.password;
        const res = await api.put(
          `/admin/suppliers/${editingSupplier.supplier_Id}`,
          payload
        );
        if (res.data.success) {
          showToast("success", "Supplier updated");
          setSupplierModal(false);
          await loadSuppliers();
        }
      } else {
        const res = await api.post("/admin/suppliers", supplierData);
        if (res.data.success) {
          showToast("success", "Supplier created");
          setSupplierModal(false);
          await loadSuppliers();
        }
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Save failed");
    } finally {
      setSupplierSaving(false);
    }
  };

  const confirmDeleteSupplier = (s) => {
    setDeletingSupplier(s);
    setSupplierDeleteModal(true);
  };

  const deleteSupplier = async () => {
    if (!deletingSupplier) return;
    setDeleting(true);
    try {
      const res = await api.delete(
        `/admin/suppliers/${deletingSupplier.supplier_Id}`
      );
      if (res.data.success) {
        showToast("success", "Supplier deactivated");
        setSupplierDeleteModal(false);
        setDeletingSupplier(null);
        await loadSuppliers();
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // Spare parts (inventory)
  const [parts, setParts] = useState([]);
  const [partsModal, setPartsModal] = useState(false);
  const [editingPart, setEditingPart] = useState(null);
  const [partData, setPartData] = useState({
    sparePartName: "",
    description: "",
    price: "",
    quantityInStock: "",
  });
  const [partErrors, setPartErrors] = useState({});
  const [partSaving, setPartSaving] = useState(false);
  const [partDeleteModal, setPartDeleteModal] = useState(false);
  const [deletingPart, setDeletingPart] = useState(null);

  const loadParts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/spareparts");
      if (res.data.success) setParts(res.data.data || []);
    } catch (e) {
      showToast(
        "danger",
        e.response?.data?.message || "Failed to load spare parts"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const openCreatePart = () => {
    setEditingPart(null);
    setPartData({
      sparePartName: "",
      description: "",
      price: "",
      quantityInStock: "",
    });
    setPartErrors({});
    setPartsModal(true);
  };

  const openEditPart = (p) => {
    setEditingPart(p);
    setPartData({
      sparePartName: p.sparePartName || "",
      description: p.description || "",
      price: p.price ?? "",
      quantityInStock: p.quantityInStock ?? "",
    });
    setPartErrors({});
    setPartsModal(true);
  };

  const validatePart = () => {
    const v = {};
    if (!partData.sparePartName?.trim()) v.sparePartName = "Part name is required";
    if (partData.price === "" || isNaN(Number(partData.price)))
      v.price = "Enter a valid number";
    if (
      partData.quantityInStock === "" ||
      isNaN(Number(partData.quantityInStock))
    )
      v.quantityInStock = "Enter a valid number";
    return v;
  };

  const savePart = async () => {
    const v = validatePart();
    setPartErrors(v);
    if (Object.keys(v).length) return;
    setPartSaving(true);
    try {
      const payload = {
        ...partData,
        price: Number(partData.price),
        quantityInStock: Number(partData.quantityInStock),
      };
      if (editingPart) {
        const res = await api.put(
          `/admin/spareparts/${editingPart.sparePart_Id}`,
          payload
        );
        if (res.data.success) {
          showToast("success", "Spare part updated");
          setPartsModal(false);
          await loadParts();
        }
      } else {
        const res = await api.post("/admin/spareparts", payload);
        if (res.data.success) {
          showToast("success", "Spare part created");
          setPartsModal(false);
          await loadParts();
        }
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Save failed");
    } finally {
      setPartSaving(false);
    }
  };

  const confirmDeletePart = (p) => {
    setDeletingPart(p);
    setPartDeleteModal(true);
  };

  const deletePart = async () => {
    if (!deletingPart) return;
    setDeleting(true);
    try {
      const res = await api.delete(
        `/admin/spareparts/${deletingPart.sparePart_Id}`
      );
      if (res.data.success) {
        showToast("success", "Spare part deleted");
        setPartDeleteModal(false);
        setDeletingPart(null);
        await loadParts();
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // Orders
  const [orders, setOrders] = useState([]);
  const [ordersLoadingId, setOrdersLoadingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/orders");
      if (res.data.success) setOrders(res.data.data || []);
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const takeOrderAction = async (orderId, action) => {
    setOrdersLoadingId(orderId);
    try {
      const url =
        action === "approve"
          ? `/admin/orders/${orderId}/approve`
          : `/admin/orders/${orderId}/reject`;
      const res = await api.post(url, {});
      if (res.data.success) {
        showToast(
          "success",
          action === "approve" ? "Order approved" : "Order rejected"
        );
        await loadOrders();
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Action failed");
    } finally {
      setOrdersLoadingId(null);
    }
  };

  // Requests to suppliers
  const [requests, setRequests] = useState([]);
  const [requestModal, setRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({
    sparePart_id: "",
    supplier_id: "",
    requested_quantity: "",
    remarks: "",
    expected_delivery_date: "",
  });
  const [requestErrors, setRequestErrors] = useState({});
  const [requestSaving, setRequestSaving] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/requests");
      if (res.data.success) setRequests(res.data.data || []);
    } catch (e) {
      showToast(
        "danger",
        e.response?.data?.message || "Failed to load requests"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const validateRequest = () => {
    const v = {};
    if (!requestData.sparePart_id) v.sparePart_id = "Select spare part";
    if (!requestData.supplier_id) v.supplier_id = "Select supplier";
    if (
      requestData.requested_quantity === "" ||
      isNaN(Number(requestData.requested_quantity))
    )
      v.requested_quantity = "Enter quantity";
    return v;
  };

  const sendRequest = async () => {
    const v = validateRequest();
    setRequestErrors(v);
    if (Object.keys(v).length) return;
    setRequestSaving(true);
    try {
      const payload = {
        ...requestData,
        requested_quantity: Number(requestData.requested_quantity),
      };
      const res = await api.post("/admin/requests", payload);
      if (res.data.success) {
        showToast("success", "Request sent to supplier");
        setRequestModal(false);
        setRequestData({
          sparePart_id: "",
          supplier_id: "",
          requested_quantity: "",
          remarks: "",
          expected_delivery_date: "",
        });
        await loadRequests();
      }
    } catch (e) {
      showToast("danger", e.response?.data?.message || "Send failed");
    } finally {
      setRequestSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!authChecked) {
    return (
      <Container className="mt-5 d-flex justify-content-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {message.text && (
        <Alert
          variant={message.type}
          dismissible
          onClose={() => setMessage({ type: "", text: "" })}
        >
          {message.text}
        </Alert>
      )}

      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Admin Dashboard</h4>
              <div>
                <Button variant="light" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
                <p className="mb-0">
                  Use the tabs to manage Users, Suppliers, Spare Parts, Orders
                  and Requests.
                </p>
                <ButtonGroup>
                  <Button
                    variant={
                      section === "users" ? "primary" : "outline-primary"
                    }
                    onClick={() => setSection("users")}
                  >
                    Users
                  </Button>
                  <Button
                    variant={
                      section === "suppliers" ? "primary" : "outline-primary"
                    }
                    onClick={() => setSection("suppliers")}
                  >
                    Suppliers
                  </Button>
                  <Button
                    variant={
                      section === "parts" ? "primary" : "outline-primary"
                    }
                    onClick={() => setSection("parts")}
                  >
                    Spare Parts
                  </Button>
                  <Button
                    variant={
                      section === "orders" ? "primary" : "outline-primary"
                    }
                    onClick={() => setSection("orders")}
                  >
                    Orders
                  </Button>
                  <Button
                    variant={
                      section === "requests" ? "primary" : "outline-primary"
                    }
                    onClick={() => setSection("requests")}
                  >
                    Requests
                  </Button>
                </ButtonGroup>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {section === "users" && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Users</h5>
                  <Badge bg="secondary">{users.length}</Badge>
                </div>
                <div className="d-flex gap-2">
                  <InputGroup>
                    <Form.Control
                      placeholder="Search by id, name, email, phone, status"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </InputGroup>
                  <Button variant="primary" onClick={openCreateUser}>
                    Create User
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center text-muted">
                            No users found
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr key={u.user_Id}>
                            <td>{u.user_Id}</td>
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td>{u.phone || "-"}</td>
                            <td>{u.city || "-"}</td>
                            <td>{u.state || "-"}</td>
                            <td>
                              <Badge bg={u.isActive ? "success" : "danger"}>
                                {u.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                            <td className="d-flex gap-2">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => openEditUser(u)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => confirmDelete(u)}
                                disabled={!u.isActive}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {section === "suppliers" && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Suppliers</h5>
                  <Badge bg="secondary">{suppliers.length}</Badge>
                </div>
                <Button variant="primary" onClick={openCreateSupplier}>
                  Create Supplier
                </Button>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center text-muted">
                            No suppliers
                          </td>
                        </tr>
                      ) : (
                        suppliers.map((s) => (
                          <tr key={s.supplier_Id}>
                            <td>{s.supplier_Id}</td>
                            <td>{s.supplier_name}</td>
                            <td>{s.email}</td>
                            <td>{s.phone || "-"}</td>
                            <td>{s.city || "-"}</td>
                            <td>{s.state || "-"}</td>
                            <td>
                              <Badge bg={s.isActive ? "success" : "danger"}>
                                {s.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                            <td className="d-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => openEditSupplier(s)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                disabled={!s.isActive}
                                onClick={() => confirmDeleteSupplier(s)}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {section === "parts" && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Spare Parts</h5>
                  <Badge bg="secondary">{parts.length}</Badge>
                </div>
                <Button variant="primary" onClick={openCreatePart}>
                  Create Spare Part
                </Button>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>In Stock</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center text-muted">
                            No spare parts
                          </td>
                        </tr>
                      ) : (
                        parts.map((p) => (
                          <tr key={p.sparePart_Id}>
                            <td>{p.sparePart_Id}</td>
                            <td>{p.sparePartName}</td>
                            <td>{p.description || "-"}</td>
                            <td>{p.price}</td>
                            <td>{p.quantityInStock}</td>
                            <td className="d-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => openEditPart(p)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => confirmDeletePart(p)}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {section === "orders" && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Orders</h5>
                  <Badge bg="secondary">{orders.length}</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Total</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center text-muted">
                            No orders
                          </td>
                        </tr>
                      ) : (
                        orders.map((o) => (
                          <tr key={o.orderId}>
                            <td>{o.orderId}</td>
                            <td>{o.user_Id || "-"}</td>
                            <td>{new Date(o.orderDate).toLocaleString()}</td>
                            <td>
                              <Badge
                                bg={
                                  o.status === "APPROVED"
                                    ? "success"
                                    : o.status === "REJECTED"
                                    ? "danger"
                                    : "secondary"
                                }
                              >
                                {o.status}
                              </Badge>
                            </td>
                            <td>{o.totalAmount}</td>
                            <td className="d-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline-success"
                                disabled={
                                  o.status !== "PENDING" ||
                                  ordersLoadingId === o.orderId
                                }
                                onClick={() =>
                                  takeOrderAction(o.orderId, "approve")
                                }
                              >
                                {ordersLoadingId === o.orderId
                                  ? "..."
                                  : "Approve"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                disabled={
                                  o.status !== "PENDING" ||
                                  ordersLoadingId === o.orderId
                                }
                                onClick={() =>
                                  takeOrderAction(o.orderId, "reject")
                                }
                              >
                                {ordersLoadingId === o.orderId
                                  ? "..."
                                  : "Reject"}
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {section === "requests" && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Requests to Suppliers</h5>
                  <Badge bg="secondary">{requests.length}</Badge>
                </div>
                <Button variant="primary" onClick={() => setRequestModal(true)}>
                  New Request
                </Button>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Spare Part</th>
                        <th>Supplier</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Requested</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center text-muted">
                            No requests
                          </td>
                        </tr>
                      ) : (
                        requests.map((r) => (
                          <tr key={r.request_id}>
                            <td>{r.request_id}</td>
                            <td>{r.sparePart_id}</td>
                            <td>{r.supplier_id}</td>
                            <td>{r.requested_quantity}</td>
                            <td>
                              <Badge
                                bg={
                                  r.status === "PENDING"
                                    ? "secondary"
                                    : r.status === "ACCEPTED"
                                    ? "success"
                                    : "danger"
                                }
                              >
                                {r.status}
                              </Badge>
                            </td>
                            <td>
                              {new Date(r.request_date).toLocaleString?.() ||
                                r.request_date}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Create/Edit User Modal */}
      <Modal show={showUserModal} onHide={() => setShowUserModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingUser ? "Edit User" : "Create User"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="name"
                type="text"
                value={formData.name}
                placeholder="Enter full name"
                onChange={handleFormChange}
                isInvalid={!!errors.name}
              />
              <Form.Control.Feedback type="invalid">
                {errors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                value={formData.email}
                placeholder="Enter email"
                onChange={handleFormChange}
                isInvalid={!!errors.email}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Password{" "}
                {editingUser ? (
                  <span className="text-muted">(leave blank to keep)</span>
                ) : (
                  <span className="text-danger">*</span>
                )}
              </Form.Label>
              <Form.Control
                name="password"
                type="password"
                value={formData.password}
                placeholder={
                  editingUser
                    ? "Leave blank to keep current password"
                    : "Enter password (min 6)"
                }
                onChange={handleFormChange}
                isInvalid={!!errors.password}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                name="phone"
                type="text"
                value={formData.phone}
                placeholder="Optional phone (digits only)"
                onChange={handleFormChange}
                isInvalid={!!errors.phone}
              />
              <Form.Control.Feedback type="invalid">
                {errors.phone}
              </Form.Control.Feedback>
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    name="state"
                    type="text"
                    value={formData.state}
                    placeholder="State"
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    name="city"
                    type="text"
                    value={formData.city}
                    placeholder="City"
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowUserModal(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={saveUser} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Deactivate User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to deactivate this user? This sets isActive = 0.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteModal(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={deleteUser} disabled={deleting}>
            {deleting ? "Deactivating..." : "Deactivate"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Supplier Create/Edit Modal */}
      <Modal show={supplierModal} onHide={() => setSupplierModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingSupplier ? "Edit Supplier" : "Create Supplier"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="supplier_name"
                type="text"
                value={supplierData.supplier_name}
                onChange={(e) => {
                  const { name, value } = e.target;
                  setSupplierData((prev) => ({ ...prev, [name]: value }));
                  if (supplierErrors[name])
                    setSupplierErrors((prev) => ({ ...prev, [name]: "" }));
                }}
                isInvalid={!!supplierErrors.supplier_name}
              />
              <Form.Control.Feedback type="invalid">
                {supplierErrors.supplier_name}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                value={supplierData.email}
                onChange={(e) => {
                  const { name, value } = e.target;
                  setSupplierData((prev) => ({ ...prev, [name]: value }));
                  if (supplierErrors[name])
                    setSupplierErrors((prev) => ({ ...prev, [name]: "" }));
                }}
                isInvalid={!!supplierErrors.email}
              />
              <Form.Control.Feedback type="invalid">
                {supplierErrors.email}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>
                Password{" "}
                {editingSupplier ? (
                  <span className="text-muted">(optional to change)</span>
                ) : (
                  <span className="text-danger">*</span>
                )}
              </Form.Label>
              <Form.Control
                name="password"
                type="password"
                value={supplierData.password}
                onChange={(e) => {
                  const { name, value } = e.target;
                  setSupplierData((prev) => ({ ...prev, [name]: value }));
                  if (supplierErrors[name])
                    setSupplierErrors((prev) => ({ ...prev, [name]: "" }));
                }}
                isInvalid={!!supplierErrors.password}
              />
              <Form.Control.Feedback type="invalid">
                {supplierErrors.password}
              </Form.Control.Feedback>
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    name="phone"
                    value={supplierData.phone}
                    onChange={(e) =>
                      setSupplierData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    isInvalid={!!supplierErrors.phone}
                  />
                  <Form.Control.Feedback type="invalid">
                    {supplierErrors.phone}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    name="city"
                    value={supplierData.city}
                    onChange={(e) =>
                      setSupplierData((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>State</Form.Label>
              <Form.Control
                name="state"
                value={supplierData.state}
                onChange={(e) =>
                  setSupplierData((prev) => ({
                    ...prev,
                    state: e.target.value,
                  }))
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setSupplierModal(false)}
            disabled={supplierSaving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={saveSupplier}
            disabled={supplierSaving}
          >
            {supplierSaving ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Supplier Delete Modal */}
      <Modal
        show={supplierDeleteModal}
        onHide={() => setSupplierDeleteModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Deactivate Supplier</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to deactivate this supplier? This sets isActive
          = 0.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setSupplierDeleteModal(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={deleteSupplier} disabled={deleting}>
            {deleting ? "Deactivating..." : "Deactivate"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Spare Part Create/Edit */}
      <Modal show={partsModal} onHide={() => setPartsModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingPart ? "Edit Spare Part" : "Create Spare Part"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="sparePartName"
                value={partData.sparePartName}
                onChange={(e) =>
                  setPartData((prev) => ({ ...prev, sparePartName: e.target.value }))
                }
                isInvalid={!!partErrors.sparePartName}
              />
              <Form.Control.Feedback type="invalid">
                {partErrors.sparePartName}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                name="description"
                value={partData.description}
                onChange={(e) =>
                  setPartData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    name="price"
                    value={partData.price}
                    onChange={(e) =>
                      setPartData((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    isInvalid={!!partErrors.price}
                  />
                  <Form.Control.Feedback type="invalid">
                    {partErrors.price}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>In Stock</Form.Label>
                  <Form.Control
                    name="quantityInStock"
                    value={partData.quantityInStock}
                    onChange={(e) =>
                      setPartData((prev) => ({
                        ...prev,
                        quantityInStock: e.target.value,
                      }))
                    }
                    isInvalid={!!partErrors.quantityInStock}
                  />
                  <Form.Control.Feedback type="invalid">
                    {partErrors.quantityInStock}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setPartsModal(false)}
            disabled={partSaving}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={savePart} disabled={partSaving}>
            {partSaving ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Spare Part Delete */}
      <Modal show={partDeleteModal} onHide={() => setPartDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Spare Part</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this spare part?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setPartDeleteModal(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={deletePart} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* New Request Modal */}
      <Modal show={requestModal} onHide={() => setRequestModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Send Requirement to Supplier</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Spare Part ID</Form.Label>
                  <Form.Control
                    value={requestData.sparePart_id}
                    onChange={(e) =>
                      setRequestData((prev) => ({
                        ...prev,
                        sparePart_id: e.target.value,
                      }))
                    }
                    isInvalid={!!requestErrors.sparePart_id}
                  />
                  <Form.Control.Feedback type="invalid">
                    {requestErrors.sparePart_id}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier ID</Form.Label>
                  <Form.Control
                    value={requestData.supplier_id}
                    onChange={(e) =>
                      setRequestData((prev) => ({
                        ...prev,
                        supplier_id: e.target.value,
                      }))
                    }
                    isInvalid={!!requestErrors.supplier_id}
                  />
                  <Form.Control.Feedback type="invalid">
                    {requestErrors.supplier_id}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    value={requestData.requested_quantity}
                    onChange={(e) =>
                      setRequestData((prev) => ({
                        ...prev,
                        requested_quantity: e.target.value,
                      }))
                    }
                    isInvalid={!!requestErrors.requested_quantity}
                  />
                  <Form.Control.Feedback type="invalid">
                    {requestErrors.requested_quantity}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Expected Delivery (YYYY-MM-DD)</Form.Label>
                  <Form.Control
                    value={requestData.expected_delivery_date}
                    onChange={(e) =>
                      setRequestData((prev) => ({
                        ...prev,
                        expected_delivery_date: e.target.value,
                      }))
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Remarks</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={requestData.remarks}
                onChange={(e) =>
                  setRequestData((prev) => ({
                    ...prev,
                    remarks: e.target.value,
                  }))
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setRequestModal(false)}
            disabled={requestSaving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={sendRequest}
            disabled={requestSaving}
          >
            {requestSaving ? "Sending..." : "Send"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
