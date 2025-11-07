import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Badge,
  Modal,
  Form,
  Alert,
  Spinner,
  Tabs,
  Tab,
} from "react-bootstrap";
import api from "../../utils/api";

export function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Products state
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Create Order state
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]); // [{sparePart_id, quantity, price}]

  // Update Quantity state
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateOrderDetailId, setUpdateOrderDetailId] = useState(null);
  const [updateQuantity, setUpdateQuantity] = useState("");

  // Delete confirmation
  const [showDeleteOrderModal, setShowDeleteOrderModal] = useState(false);
  const [deleteOrderId, setDeleteOrderId] = useState(null);

  // Delete Account confirmation
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  // Supplier states
  const [supplierProfile, setSupplierProfile] = useState(null);
  const [supplierProfileLoading, setSupplierProfileLoading] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileFormData, setProfileFormData] = useState({});
  const [supplierRequests, setSupplierRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [approveFormData, setApproveFormData] = useState({});
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectRequestId, setRejectRequestId] = useState(null);
  const [showPartialFulfillModal, setShowPartialFulfillModal] = useState(false);
  const [partialFulfillData, setPartialFulfillData] = useState({});
  const [orderDetails, setOrderDetails] = useState([]);
  const [orderDetailsLoading, setOrderDetailsLoading] = useState(false);

  // Messages
  const [message, setMessage] = useState({ type: "", text: "" });

  const showMessage = useCallback((type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const response = await api.get("/users/products");
      if (response.data.success) {
        setProducts(response.data.data || []);
      }
    } catch (error) {
      console.error("Error loading products:", error);
      showMessage("danger", "Failed to load products");
    } finally {
      setProductsLoading(false);
    }
  }, [showMessage]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const response = await api.get("/users/orders");
      if (response.data.success) {
        setOrders(response.data.data || []);
      }
    } catch (error) {
      console.error("Error loading orders:", error);
      showMessage("danger", "Failed to load orders");
    } finally {
      setOrdersLoading(false);
    }
  }, [showMessage]);

  // Supplier functions
  const loadSupplierProfile = useCallback(async () => {
    setSupplierProfileLoading(true);
    try {
      const response = await api.get("/suppliers/me");
      if (response.data.success) {
        setSupplierProfile(response.data.data);
        setProfileFormData({
          supplier_name: response.data.data?.supplier_name || "",
          phone: response.data.data?.phone || "",
          state: response.data.data?.state || "",
          city: response.data.data?.city || "",
          isApproved: response.data.data?.isApproved || 0,
        });
      }
    } catch (error) {
      console.error("Error loading supplier profile:", error);
      showMessage("danger", "Failed to load supplier profile");
    } finally {
      setSupplierProfileLoading(false);
    }
  }, [showMessage]);

  const loadSupplierRequests = useCallback(async () => {
    setRequestsLoading(true);
    try {
      const response = await api.get("/suppliers/requests");
      if (response.data.success) {
        setSupplierRequests(response.data.data || []);
      }
    } catch (error) {
      console.error("Error loading supplier requests:", error);
      showMessage("danger", "Failed to load requests");
    } finally {
      setRequestsLoading(false);
    }
  }, [showMessage]);

  const loadOrderDetails = useCallback(async () => {
    setOrderDetailsLoading(true);
    try {
      // Note: Suppliers can only view order details for their spare parts
      // This would require a backend endpoint to get order details for supplier's spare parts
      // For now, we'll set an empty array and suppliers can use the partial fulfillment endpoint
      // with orderDetailsID when they know it
      setOrderDetails([]);
    } catch (error) {
      console.error("Error loading order details:", error);
      showMessage("danger", "Failed to load order details");
    } finally {
      setOrderDetailsLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!userData || !token) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      // Load data based on role
      if (parsedUser.role === "USER") {
        loadProducts();
        loadOrders();
      } else if (parsedUser.role === "SUPPLIER") {
        loadSupplierProfile();
        loadSupplierRequests();
        loadOrderDetails();
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    } finally {
      setLoading(false);
    }
  }, [
    navigate,
    loadProducts,
    loadOrders,
    loadSupplierProfile,
    loadSupplierRequests,
    loadOrderDetails,
  ]);

  const handleAddToCart = (product) => {
    const existing = selectedProducts.find(
      (p) => p.sparePart_id === product.sparePart_Id
    );
    if (existing) {
      setSelectedProducts(
        selectedProducts.map((p) =>
          p.sparePart_id === product.sparePart_Id
            ? { ...p, quantity: p.quantity + 1 }
            : p
        )
      );
    } else {
      setSelectedProducts([
        ...selectedProducts,
        {
          sparePart_id: product.sparePart_Id,
          quantity: 1,
          price: product.price,
        },
      ]);
    }
    showMessage("success", "Product added to cart");
  };

  const handleRemoveFromCart = (sparePart_id) => {
    setSelectedProducts(
      selectedProducts.filter((p) => p.sparePart_id !== sparePart_id)
    );
  };

  const handleUpdateCartQuantity = (sparePart_id, quantity) => {
    if (quantity <= 0) {
      handleRemoveFromCart(sparePart_id);
      return;
    }
    setSelectedProducts(
      selectedProducts.map((p) =>
        p.sparePart_id === sparePart_id ? { ...p, quantity } : p
      )
    );
  };

  const handleCreateOrder = async () => {
    if (selectedProducts.length === 0) {
      showMessage("warning", "Please add products to cart");
      return;
    }

    try {
      const response = await api.post("/users/orders", {
        items: selectedProducts,
      });

      if (response.data.success) {
        showMessage("success", "Order created successfully!");
        setShowCreateOrderModal(false);
        setSelectedProducts([]);
        loadOrders(); // Refresh orders list
      }
    } catch (error) {
      console.error("Error creating order:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to create order"
      );
    }
  };

  const handleUpdateQuantity = async () => {
    if (!updateQuantity || updateQuantity <= 0) {
      showMessage("warning", "Please enter a valid quantity");
      return;
    }

    try {
      const response = await api.patch(
        "/users/orders/details/${updateOrderDetailId}",
        {
          quantity: parseInt(updateQuantity),
        }
      );

      if (response.data.success) {
        showMessage("success", "Quantity updated successfully!");
        setShowUpdateModal(false);
        setUpdateQuantity("");
        loadOrders(); // Refresh orders list
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to update quantity"
      );
    }
  };

  const handleDeleteOrder = async () => {
    try {
      const response = await api.delete("/users/orders/${deleteOrderId}");
      if (response.data.success) {
        showMessage("success", "Order deleted successfully!");
        setShowDeleteOrderModal(false);
        setDeleteOrderId(null);
        loadOrders(); // Refresh orders list
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to delete order"
      );
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await api.delete("/users/me");
      if (response.data.success) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", {
          state: { message: "Your account has been deactivated successfully." },
        });
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to delete account"
      );
    }
  };

  // Supplier handlers
  const handleUpdateProfile = async () => {
    try {
      const response = await api.put("/suppliers/me", profileFormData);
      if (response.data.success) {
        showMessage("success", "Profile updated successfully!");
        setShowProfileModal(false);
        loadSupplierProfile();
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to update profile"
      );
    }
  };

  const handleDeleteSupplierProfile = async () => {
    try {
      const response = await api.delete("/suppliers/me");
      if (response.data.success) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", {
          state: {
            message: "Your supplier profile has been deactivated successfully.",
          },
        });
      }
    } catch (error) {
      console.error("Error deleting supplier profile:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to delete profile"
      );
    }
  };

  const handleApproveSparePart = async () => {
    try {
      const response = await api.post(
        "/suppliers/approve-sparepart",
        approveFormData
      );
      if (response.data.success) {
        showMessage("success", "Spare part created successfully!");
        setShowApproveModal(false);
        setApproveFormData({});
        loadSupplierRequests();
      }
    } catch (error) {
      console.error("Error approving spare part:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to approve spare part"
      );
    }
  };

  const handleRejectRequest = async () => {
    try {
      const response = await api.post("/suppliers/reject-request", {
        request_id: rejectRequestId,
      });
      if (response.data.success) {
        showMessage("success", "Request rejected successfully!");
        setShowRejectModal(false);
        setRejectRequestId(null);
        loadSupplierRequests();
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to reject request"
      );
    }
  };

  const handlePartialFulfillment = async () => {
    try {
      const { orderDetailsID, fulfilledQty, sparePart_id } = partialFulfillData;
      if (!orderDetailsID || !fulfilledQty || !sparePart_id) {
        showMessage("warning", "Please fill all fields");
        return;
      }
      const response = await api.patch(
        `/suppliers/orders/details/${orderDetailsID}/partial`,
        {
          fulfilledQty: parseInt(fulfilledQty),
          sparePart_id: parseInt(sparePart_id),
        }
      );
      if (response.data.success) {
        showMessage("success", "Order partially fulfilled successfully!");
        setShowPartialFulfillModal(false);
        setPartialFulfillData({});
        loadOrderDetails();
      }
    } catch (error) {
      console.error("Error fulfilling order:", error);
      showMessage(
        "danger",
        error.response?.data?.message || "Failed to fulfill order"
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const getProductName = (sparePart_id) => {
    const product = products.find((p) => p.sparePart_Id === sparePart_id);
    return product ? product.sparePartName : `Product ID: ${sparePart_id}`;
  };

  const openUpdateModal = (orderDetailId) => {
    setUpdateOrderDetailId(orderDetailId);
    setUpdateQuantity("");
    setShowUpdateModal(true);
  };

  const openDeleteOrderModal = (orderId) => {
    setDeleteOrderId(orderId);
    setShowDeleteOrderModal(true);
  };

  if (loading) {
    return (
      <Container className="mt-5 d-flex justify-content-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  // Supplier Dashboard
  if (user?.role === "SUPPLIER") {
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
              <Card.Header className="bg-danger text-white d-flex justify-content-between align-items-center">
                <h4 className="mb-0">Supplier Dashboard</h4>
                <div>
                  <Button
                    variant="light"
                    size="sm"
                    onClick={handleLogout}
                    className="me-2"
                  >
                    Logout
                  </Button>
                  <Button
                    variant="outline-light"
                    size="sm"
                    onClick={handleDeleteSupplierProfile}
                  >
                    Delete Profile
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {supplierProfileLoading ? (
                  <Spinner animation="border" />
                ) : supplierProfile ? (
                  <Row>
                    <Col md={6}>
                      <p>
                        <strong>Supplier Name:</strong>{" "}
                        {supplierProfile.supplier_name}
                      </p>
                      <p>
                        <strong>Email:</strong> {supplierProfile.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {supplierProfile.phone || "N/A"}
                      </p>
                      <p>
                        <strong>State:</strong> {supplierProfile.state || "N/A"}
                      </p>
                      <p>
                        <strong>City:</strong> {supplierProfile.city || "N/A"}
                      </p>
                      <p>
                        <strong>Status:</strong>
                        <Badge
                          bg={
                            supplierProfile.isApproved ? "success" : "warning"
                          }
                          className="ms-2"
                        >
                          {supplierProfile.isApproved ? "Approved" : "Pending"}
                        </Badge>
                      </p>
                    </Col>
                  </Row>
                ) : (
                  <p className="text-muted">Loading profile...</p>
                )}
                <Button
                  variant="primary"
                  onClick={() => setShowProfileModal(true)}
                  className="mt-3"
                >
                  {supplierProfile ? "Update Profile" : "Create Profile"}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Tabs defaultActiveKey="requests" className="mb-3">
          {/* Requests Tab */}
          <Tab eventKey="requests" title="Admin Requests">
            <Card>
              <Card.Header>
                <h5 className="mb-0">Admin Requests</h5>
              </Card.Header>
              <Card.Body>
                {requestsLoading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : supplierRequests.length === 0 ? (
                  <p className="text-center text-muted">No requests found</p>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Spare Part ID</th>
                        <th>Quantity</th>
                        <th>Request Date</th>
                        <th>Expected Delivery</th>
                        <th>Status</th>
                        <th>Remarks</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {supplierRequests.map((request) => (
                        <tr key={request.request_id}>
                          <td>{request.request_id}</td>
                          <td>{request.sparePart_id}</td>
                          <td>{request.requested_quantity}</td>
                          <td>
                            {new Date(
                              request.request_date
                            ).toLocaleDateString()}
                          </td>
                          <td>
                            {request.expected_delivery_date
                              ? new Date(
                                  request.expected_delivery_date
                                ).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td>
                            <Badge
                              bg={
                                request.status === "PENDING"
                                  ? "warning"
                                  : request.status === "ACCEPTED"
                                  ? "success"
                                  : "danger"
                              }
                            >
                              {request.status}
                            </Badge>
                          </td>
                          <td>{request.remarks || "N/A"}</td>
                          <td>
                            {request.status === "PENDING" && (
                              <>
                                <Button
                                  variant="success"
                                  size="sm"
                                  onClick={() => {
                                    setApproveFormData({
                                      sparePart_id: request.sparePart_id,
                                    });
                                    setShowApproveModal(true);
                                  }}
                                  className="me-2"
                                >
                                  Approve
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => {
                                    setRejectRequestId(request.request_id);
                                    setShowRejectModal(true);
                                  }}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab>

          {/* Order Details Tab */}
          <Tab eventKey="orderDetails" title="Fulfill Orders">
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Partially Fulfill Order Details</h5>
                <Button
                  variant="primary"
                  onClick={() => {
                    setPartialFulfillData({
                      orderDetailsID: "",
                      sparePart_id: "",
                      fulfilledQty: "",
                    });
                    setShowPartialFulfillModal(true);
                  }}
                >
                  Fulfill Order
                </Button>
              </Card.Header>
              <Card.Body>
                <Alert variant="info">
                  <strong>Note:</strong> To partially fulfill an order, you need
                  to know the Order Detail ID and Spare Part ID. Enter these
                  details in the form below and specify the quantity you can
                  fulfill.
                </Alert>
                {orderDetailsLoading ? (
                  <div className="text-center">
                    <Spinner animation="border" />
                  </div>
                ) : orderDetails.length === 0 ? (
                  <div className="text-center text-muted py-4">
                    <p>No order details loaded.</p>
                    <p>
                      Use the "Fulfill Order" button above to manually enter
                      order details for partial fulfillment.
                    </p>
                  </div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Order Date</th>
                        <th>Order Detail ID</th>
                        <th>Spare Part ID</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderDetails.map((detail) => (
                        <tr key={detail.orderDetailsID}>
                          <td>{detail.orderId}</td>
                          <td>
                            {new Date(detail.orderDate).toLocaleDateString()}
                          </td>
                          <td>{detail.orderDetailsID}</td>
                          <td>{detail.sparePart_id}</td>
                          <td>{detail.quantity}</td>
                          <td>₹{detail.price}</td>
                          <td>
                            <Badge
                              bg={
                                detail.status === "PENDING"
                                  ? "warning"
                                  : detail.status === "FULFILLED"
                                  ? "success"
                                  : "info"
                              }
                            >
                              {detail.status}
                            </Badge>
                          </td>
                          <td>
                            {detail.status !== "FULFILLED" && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  setPartialFulfillData({
                                    orderDetailsID: detail.orderDetailsID,
                                    sparePart_id: detail.sparePart_id,
                                    fulfilledQty: "",
                                  });
                                  setShowPartialFulfillModal(true);
                                }}
                              >
                                Partially Fulfill
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>

        {/* Update Profile Modal */}
        <Modal
          show={showProfileModal}
          onHide={() => setShowProfileModal(false)}
        >
          <Modal.Header closeButton>
            <Modal.Title>Update Profile</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Supplier Name</Form.Label>
                <Form.Control
                  type="text"
                  value={profileFormData.supplier_name || ""}
                  onChange={(e) =>
                    setProfileFormData({
                      ...profileFormData,
                      supplier_name: e.target.value,
                    })
                  }
                  placeholder="Enter supplier name"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                  type="tel"
                  value={profileFormData.phone || ""}
                  onChange={(e) =>
                    setProfileFormData({
                      ...profileFormData,
                      phone: e.target.value,
                    })
                  }
                  placeholder="Enter phone number"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>State</Form.Label>
                <Form.Control
                  type="text"
                  value={profileFormData.state || ""}
                  onChange={(e) =>
                    setProfileFormData({
                      ...profileFormData,
                      state: e.target.value,
                    })
                  }
                  placeholder="Enter state"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>City</Form.Label>
                <Form.Control
                  type="text"
                  value={profileFormData.city || ""}
                  onChange={(e) =>
                    setProfileFormData({
                      ...profileFormData,
                      city: e.target.value,
                    })
                  }
                  placeholder="Enter city"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowProfileModal(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUpdateProfile}>
              Update Profile
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Approve Spare Part Modal */}
        <Modal
          show={showApproveModal}
          onHide={() => setShowApproveModal(false)}
        >
          <Modal.Header closeButton>
            <Modal.Title>Approve Spare Part (Create Spare Part)</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Spare Part Name</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.sparePartName || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      sparePartName: e.target.value,
                    })
                  }
                  placeholder="Enter spare part name"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Spare Part Type</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.sparePartType || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      sparePartType: e.target.value,
                    })
                  }
                  placeholder="Enter spare part type"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Quantity in Stock</Form.Label>
                <Form.Control
                  type="number"
                  value={approveFormData.quantityInStock || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      quantityInStock: parseInt(e.target.value),
                    })
                  }
                  placeholder="Enter quantity"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.category || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      category: e.target.value,
                    })
                  }
                  placeholder="Enter category"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Model Type</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.modelType || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      modelType: e.target.value,
                    })
                  }
                  placeholder="Enter model type"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Brand</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.brand || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      brand: e.target.value,
                    })
                  }
                  placeholder="Enter brand"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Price</Form.Label>
                <Form.Control
                  type="number"
                  value={approveFormData.price || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      price: parseFloat(e.target.value),
                    })
                  }
                  placeholder="Enter price"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={approveFormData.description || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter description"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Part Image URL</Form.Label>
                <Form.Control
                  type="text"
                  value={approveFormData.partImage || ""}
                  onChange={(e) =>
                    setApproveFormData({
                      ...approveFormData,
                      partImage: e.target.value,
                    })
                  }
                  placeholder="Enter image URL"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowApproveModal(false)}
            >
              Cancel
            </Button>
            <Button variant="success" onClick={handleApproveSparePart}>
              Approve & Create
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Reject Request Modal */}
        <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Reject Request</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to reject this request? This action cannot be
            undone.
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowRejectModal(false)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRejectRequest}>
              Reject Request
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Partial Fulfillment Modal */}
        <Modal
          show={showPartialFulfillModal}
          onHide={() => setShowPartialFulfillModal(false)}
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Partially Fulfill Order Detail</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Alert variant="info" className="mb-3">
              Enter the Order Detail ID and Spare Part ID from the order you
              want to fulfill, along with the quantity you can fulfill.
            </Alert>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>
                  Order Detail ID <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={partialFulfillData.orderDetailsID || ""}
                  onChange={(e) =>
                    setPartialFulfillData({
                      ...partialFulfillData,
                      orderDetailsID: e.target.value,
                    })
                  }
                  placeholder="Enter order detail ID"
                  required
                />
                <Form.Text className="text-muted">
                  The ID of the order detail you want to fulfill
                </Form.Text>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>
                  Spare Part ID <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={partialFulfillData.sparePart_id || ""}
                  onChange={(e) =>
                    setPartialFulfillData({
                      ...partialFulfillData,
                      sparePart_id: e.target.value,
                    })
                  }
                  placeholder="Enter spare part ID"
                  required
                />
                <Form.Text className="text-muted">
                  The ID of the spare part in the order
                </Form.Text>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>
                  Fulfilled Quantity <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={partialFulfillData.fulfilledQty || ""}
                  onChange={(e) =>
                    setPartialFulfillData({
                      ...partialFulfillData,
                      fulfilledQty: e.target.value,
                    })
                  }
                  placeholder="Enter fulfilled quantity"
                  min="1"
                  required
                />
                <Form.Text className="text-muted">
                  The quantity you can fulfill (will reduce stock and update
                  order status)
                </Form.Text>
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowPartialFulfillModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handlePartialFulfillment}
              disabled={
                !partialFulfillData.orderDetailsID ||
                !partialFulfillData.sparePart_id ||
                !partialFulfillData.fulfilledQty
              }
            >
              Partially Fulfill
            </Button>
          </Modal.Footer>
        </Modal>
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
            <Card.Header className="bg-danger text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">User Dashboard</h4>
              <div>
                <Button
                  variant="light"
                  size="sm"
                  onClick={handleLogout}
                  className="me-2"
                >
                  Logout
                </Button>
                <Button
                  variant="outline-light"
                  size="sm"
                  onClick={() => setShowDeleteAccountModal(true)}
                >
                  Delete Account
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              <p>
                <strong>Email:</strong> {user?.email}
              </p>
              <p>
                <strong>Role:</strong> {user?.role}
              </p>
              <p>
                <strong>User ID:</strong> {user?.id}
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="products" className="mb-3">
        {/* Products Tab */}
        <Tab eventKey="products" title="View All Products">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">All Products</h5>
              <Button
                variant="danger"
                onClick={() => setShowCreateOrderModal(true)}
                disabled={selectedProducts.length === 0}
              >
                Create Order ({selectedProducts.length})
              </Button>
            </Card.Header>
            <Card.Body>
              {productsLoading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : products.length === 0 ? (
                <p className="text-center text-muted">No products available</p>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Brand</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => {
                      const cartItem = selectedProducts.find(
                        (p) => p.sparePart_id === product.sparePart_Id
                      );
                      return (
                        <tr key={product.sparePart_Id}>
                          <td>{product.sparePartName}</td>
                          <td>{product.sparePartType}</td>
                          <td>{product.brand}</td>
                          <td>{product.category}</td>
                          <td>₹{product.price}</td>
                          <td>
                            <Badge
                              bg={
                                product.quantityInStock > 0
                                  ? "success"
                                  : "danger"
                              }
                            >
                              {product.quantityInStock}
                            </Badge>
                          </td>
                          <td>
                            {cartItem ? (
                              <div className="d-flex align-items-center gap-2">
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() =>
                                    handleRemoveFromCart(product.sparePart_Id)
                                  }
                                >
                                  Remove
                                </Button>
                                <span>Qty: {cartItem.quantity}</span>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() =>
                                    handleUpdateCartQuantity(
                                      product.sparePart_Id,
                                      cartItem.quantity + 1
                                    )
                                  }
                                  disabled={
                                    product.quantityInStock <= cartItem.quantity
                                  }
                                >
                                  +
                                </Button>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() =>
                                    handleUpdateCartQuantity(
                                      product.sparePart_Id,
                                      cartItem.quantity - 1
                                    )
                                  }
                                >
                                  -
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleAddToCart(product)}
                                disabled={product.quantityInStock === 0}
                              >
                                Add to Cart
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* My Orders Tab */}
        <Tab eventKey="orders" title="My Orders">
          <Card>
            <Card.Header>
              <h5 className="mb-0">My Orders</h5>
            </Card.Header>
            <Card.Body>
              {ordersLoading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : orders.length === 0 ? (
                <p className="text-center text-muted">No orders found</p>
              ) : (
                <div>
                  {orders.map((order) => (
                    <Card key={order.orderId} className="mb-3">
                      <Card.Header className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>Order ID:</strong> {order.orderId} |
                          <strong> Date:</strong>{" "}
                          {new Date(order.orderDate).toLocaleDateString()} |
                          <Badge
                            bg={
                              order.status === "PENDING"
                                ? "warning"
                                : order.status === "APPROVED"
                                ? "success"
                                : "danger"
                            }
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => openDeleteOrderModal(order.orderId)}
                        >
                          Delete Order
                        </Button>
                      </Card.Header>
                      <Card.Body>
                        <Table size="sm">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Quantity</th>
                              <th>Price</th>
                              <th>Status</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.details?.map((detail) => (
                              <tr key={detail.orderDetailsID}>
                                <td>{getProductName(detail.sparePart_id)}</td>
                                <td>{detail.quantity}</td>
                                <td>₹{detail.price}</td>
                                <td>
                                  <Badge
                                    bg={
                                      detail.status === "PENDING"
                                        ? "warning"
                                        : detail.status === "FULFILLED"
                                        ? "success"
                                        : "info"
                                    }
                                  >
                                    {detail.status}
                                  </Badge>
                                </td>
                                <td>
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() =>
                                      openUpdateModal(detail.orderDetailsID)
                                    }
                                  >
                                    Update Qty
                                  </Button>
                                </td>
                              </tr>
                            )) || (
                              <tr>
                                <td
                                  colSpan="5"
                                  className="text-center text-muted"
                                >
                                  No details available
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Create Order Modal */}
      <Modal
        show={showCreateOrderModal}
        onHide={() => setShowCreateOrderModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Create Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedProducts.length === 0 ? (
            <p className="text-muted">No products in cart</p>
          ) : (
            <Table size="sm">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedProducts.map((item) => (
                  <tr key={item.sparePart_id}>
                    <td>{getProductName(item.sparePart_id)}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.price}</td>
                    <td>₹{item.quantity * item.price}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3">
                    <strong>Total:</strong>
                  </td>
                  <td>
                    <strong>
                      ₹
                      {selectedProducts.reduce(
                        (sum, item) => sum + item.quantity * item.price,
                        0
                      )}
                    </strong>
                  </td>
                </tr>
              </tfoot>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowCreateOrderModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleCreateOrder}
            disabled={selectedProducts.length === 0}
          >
            Create Order
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Update Quantity Modal */}
      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Order Quantity</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>New Quantity</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={updateQuantity}
                onChange={(e) => setUpdateQuantity(e.target.value)}
                placeholder="Enter quantity"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUpdateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateQuantity}>
            Update
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Order Confirmation Modal */}
      <Modal
        show={showDeleteOrderModal}
        onHide={() => setShowDeleteOrderModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this order? This action cannot be
          undone.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteOrderModal(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteOrder}>
            Delete Order
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        show={showDeleteAccountModal}
        onHide={() => setShowDeleteAccountModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Account Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            Are you sure you want to delete your account? This will deactivate
            your account and you will need to log out. This action cannot be
            undone.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteAccountModal(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteAccount}>
            Delete Account
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
