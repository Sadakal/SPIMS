import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Spinner,
  Alert,
  Button,
  Modal,
  Table,
  Form,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../utils/api";

// Import local images
import brakeshoeImage from "../../assets/images/brakeshoe.png";
import OilFilterImage from "../../assets/images/OilFilter.png";
import AirFilterImage from "../../assets/images/AirFilter.png";
import BrakePadImage from "../../assets/images/BrakePad.png";
import ClutchPlateKitImage from "../../assets/images/ClutchPlateKit.png";
import BikeBatteryImage from "../../assets/images/BikeBattery.png";
import AlternatorCoilImage from "../../assets/images/AlternatorCoil.png";
import FuelPumpAssemblyImage from "../../assets/images/FuelPumpAssembly.png";
import HeadlightAssemblyImage from "../../assets/images/HeadlightAssembly.png";
import RadiatorFanImage from "../../assets/images/RadiatorFan.png";
import SparkPlugImage from "../../assets/images/SparkPlug.png";
import bike2Image from "../../assets/images/bike2.jpg";
import bike3Image from "../../assets/images/bike3.jpg";
import spare1Image from "../../assets/images/spare1.jpg";

// Image mapping based on part name (PascalCase format)
const imageMap = {
  // Exact matches
  oilfilter: OilFilterImage,
  "oil filter": OilFilterImage,
  airfilter: AirFilterImage,
  "air filter": AirFilterImage,
  brakepad: BrakePadImage,
  "brake pad": BrakePadImage,
  brakeshoe: brakeshoeImage,
  "brake shoe": brakeshoeImage,
  "bike brake shoe": brakeshoeImage,
  clutchplatekit: ClutchPlateKitImage,
  "clutch plate kit": ClutchPlateKitImage,
  bikebattery: BikeBatteryImage,
  "bike battery": BikeBatteryImage,
  alternatorcoil: AlternatorCoilImage,
  "alternator coil": AlternatorCoilImage,
  fuelpumpassembly: FuelPumpAssemblyImage,
  "fuel pump assembly": FuelPumpAssemblyImage,
  headlightassembly: HeadlightAssemblyImage,
  "headlight assembly": HeadlightAssemblyImage,
  radiatorfan: RadiatorFanImage,
  "radiator fan": RadiatorFanImage,
  sparkplug: SparkPlugImage,
  "spark plug": SparkPlugImage,
};

// Function to convert part name to PascalCase for matching
function toPascalCase(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

// Function to normalize part name for matching
function normalizePartName(name) {
  if (!name) return "";
  return name.toLowerCase().trim();
}

// Simple function to get image for a spare part
function getPartImage(part) {
  // If database has image URL, use it
  // if (part.partImage && part.partImage.trim() !== "") {
  //   return part.partImage;
  // }

  const partName = part.sparePartName || "";
  const normalizedName = normalizePartName(partName);

  // Try exact match first (with spaces)
  if (imageMap[normalizedName]) {
    return imageMap[normalizedName];
  }

  // Try without spaces (e.g., "oilfilter")
  const nameWithoutSpaces = normalizedName.replace(/\s+/g, "");
  if (imageMap[nameWithoutSpaces]) {
    return imageMap[nameWithoutSpaces];
  }

  // Try matching by checking if any key in imageMap is contained in the part name
  for (const [key, image] of Object.entries(imageMap)) {
    if (normalizedName.includes(key) || key.includes(nameWithoutSpaces)) {
      return image;
    }
  }

  // Get part name, type, and category in lowercase for easier matching
  const name = normalizedName;
  const type = (part.sparePartType || "").toLowerCase();
  const category = (part.category || "").toLowerCase();

  // Check for brake parts
  if (
    name.includes("brake") ||
    type.includes("brake") ||
    category.includes("brake")
  ) {
    // Prefer BrakePad if it contains "pad", otherwise use brakeshoe
    if (name.includes("pad")) {
      return BrakePadImage;
    }
    return brakeshoeImage;
  }

  // Check for filter parts - distinguish between oil and air filters
  if (name.includes("filter")) {
    if (name.includes("oil")) {
      return OilFilterImage;
    }
    if (name.includes("air")) {
      return AirFilterImage;
    }
    // Default to oil filter if just "filter" is mentioned
    return OilFilterImage;
  }

  // Check for engine parts
  if (
    name.includes("engine") ||
    name.includes("piston") ||
    type.includes("engine")
  ) {
    return OilFilterImage;
  }

  // Check for electrical parts
  if (
    name.includes("battery") ||
    name.includes("wire") ||
    name.includes("alternator") ||
    name.includes("spark") ||
    type.includes("electrical")
  ) {
    if (name.includes("battery")) {
      return BikeBatteryImage;
    }
    if (name.includes("alternator")) {
      return AlternatorCoilImage;
    }
    if (name.includes("spark")) {
      return SparkPlugImage;
    }
    return bike2Image;
  }

  // Check for tire/wheel parts
  if (name.includes("tire") || name.includes("wheel") || name.includes("rim")) {
    return bike3Image;
  }

  // Check for clutch parts
  if (name.includes("clutch")) {
    return ClutchPlateKitImage;
  }

  // Check for fuel parts
  if (name.includes("fuel") || name.includes("pump")) {
    return FuelPumpAssemblyImage;
  }

  // Check for headlight parts
  if (name.includes("headlight") || name.includes("head light")) {
    return HeadlightAssemblyImage;
  }

  // Check for radiator parts
  if (name.includes("radiator")) {
    return RadiatorFanImage;
  }

  // Default image for all other parts
  return spare1Image;
}

export function Parts() {
  const navigate = useNavigate();
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Cart state
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  // Load parts from API
  useEffect(() => {
    async function fetchParts() {
      try {
        setLoading(true);
        const response = await api.get("/spareparts");

        if (response.data.success) {
          setParts(response.data.data || []);
        }
      } catch (err) {
        console.error("Error loading parts:", err);
        setError(err.response?.data?.message || "Failed to load inventory");
      } finally {
        setLoading(false);
      }
    }

    fetchParts();
  }, []);

  // Cart functions
  const addToCart = (part) => {
    if (!isLoggedIn) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }

    if (user?.role !== "USER") {
      toast.error("Only users can add items to cart");
      return;
    }

    const existingItem = cart.find(item => item.sparePart_Id === part.sparePart_Id);
    
    if (existingItem) {
      if (existingItem.quantity >= part.quantityInStock) {
        toast.warning("Cannot add more items than available in stock");
        return;
      }
      setCart(cart.map(item =>
        item.sparePart_Id === part.sparePart_Id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        sparePart_Id: part.sparePart_Id,
        sparePartName: part.sparePartName,
        price: part.price,
        quantity: 1,
        maxStock: part.quantityInStock
      }]);
    }
    
    toast.success(`${part.sparePartName} added to cart`);
  };

  const removeFromCart = (sparePart_Id) => {
    setCart(cart.filter(item => item.sparePart_Id !== sparePart_Id));
    toast.info("Item removed from cart");
  };

  const updateCartQuantity = (sparePart_Id, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(sparePart_Id);
      return;
    }

    const item = cart.find(item => item.sparePart_Id === sparePart_Id);
    if (item && newQuantity > item.maxStock) {
      toast.warning("Cannot exceed available stock");
      return;
    }

    setCart(cart.map(item =>
      item.sparePart_Id === sparePart_Id
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.warning("Cart is empty");
      return;
    }

    try {
      const orderItems = cart.map(item => ({
        sparePart_id: item.sparePart_Id,
        quantity: item.quantity,
        price: item.price
      }));

      const response = await api.post("/users/orders", {
        items: orderItems
      });

      if (response.data.success) {
        toast.success("Order placed successfully!");
        setCart([]);
        setShowCartModal(false);
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(error.response?.data?.message || "Failed to place order");
    }
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const isInCart = (sparePart_Id) => {
    return cart.some(item => item.sparePart_Id === sparePart_Id);
  };

  // Show loading spinner
  if (loading) {
    return (
      <Container className="mt-5">
        <div className="text-center">
          <Spinner animation="border" />
          <p className="mt-3">Loading inventory...</p>
        </div>
      </Container>
    );
  }

  // Show error message
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-5 mb-5">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <h2 className="text-danger fw-bold">Spare Parts Inventory</h2>
          <p className="text-muted">
            Browse our complete inventory of spare parts
          </p>
        </Col>
        {isLoggedIn && user?.role === "USER" && (
          <Col xs="auto">
            <Button
              variant="primary"
              onClick={() => setShowCartModal(true)}
              className="position-relative"
            >
              🛒 Cart
              {getCartItemCount() > 0 && (
                <Badge
                  bg="danger"
                  className="position-absolute top-0 start-100 translate-middle rounded-pill"
                >
                  {getCartItemCount()}
                </Badge>
              )}
            </Button>
          </Col>
        )}
      </Row>

      {/* Parts Grid - 4 cards per row */}
      {parts.length === 0 ? (
        <Alert variant="info">No spare parts available in inventory.</Alert>
      ) : (
        <Row>
          {parts.map((part) => (
            <Col key={part.sparePart_Id} md={6} lg={3} className="mb-4">
              <Card className="h-100 shadow-sm">
                {/* Part Image */}
                <img
                  src={getPartImage(part)}
                  alt={part.sparePartName || "Spare Part"}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    // If image fails to load, use default image
                    console.log(e);
                    e.target.src = spare1Image;
                  }}
                />

                {/* Card Body */}
                <Card.Body className="d-flex flex-column">
                  {/* Part Name */}
                  <Card.Title className="fw-bold">
                    {part.sparePartName || "Unnamed Part"}
                  </Card.Title>

                  {/* Badges */}
                  <div className="mb-2">
                    <Badge bg="primary" className="me-2">
                      {part.sparePartType || "N/A"}
                    </Badge>
                    <Badge bg="secondary" className="me-2">
                      {part.category || "N/A"}
                    </Badge>
                    <Badge bg={part.quantityInStock > 0 ? "success" : "danger"}>
                      {part.quantityInStock > 0
                        ? `In Stock: ${part.quantityInStock}`
                        : "Out of Stock"}
                    </Badge>
                  </div>

                  {/* Part Details */}
                  <Card.Text className="flex-grow-1">
                    <small className="text-muted d-block mb-1">
                      <strong>Brand:</strong> {part.brand || "N/A"}
                    </small>
                    <small className="text-muted d-block mb-1">
                      <strong>Model:</strong> {part.modelType || "N/A"}
                    </small>
                    {part.description && (
                      <small
                        className="text-muted d-block mt-2"
                        style={{ fontSize: "0.85rem" }}
                      >
                        {part.description.length > 100
                          ? `${part.description.substring(0, 100)}...`
                          : part.description}
                      </small>
                    )}
                  </Card.Text>

                  {/* Price and Add to Cart */}
                  <div className="mt-auto pt-3">
                    <h5 className="text-danger fw-bold mb-2">
                      ₹{part.price ? part.price.toLocaleString() : "N/A"}
                    </h5>
                    
                    {isLoggedIn && user?.role === "USER" ? (
                      isInCart(part.sparePart_Id) ? (
                        <div className="d-flex align-items-center gap-2">
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => removeFromCart(part.sparePart_Id)}
                          >
                            Remove
                          </Button>
                          <span className="small">
                            In Cart: {cart.find(item => item.sparePart_Id === part.sparePart_Id)?.quantity}
                          </span>
                        </div>
                      ) : (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => addToCart(part)}
                          disabled={part.quantityInStock === 0}
                          className="w-100"
                        >
                          Add to Cart
                        </Button>
                      )
                    ) : (
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => navigate("/login")}
                        className="w-100"
                      >
                        Login to Purchase
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Cart Modal */}
      <Modal show={showCartModal} onHide={() => setShowCartModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Shopping Cart ({getCartItemCount()} items)</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {cart.length === 0 ? (
            <Alert variant="info">Your cart is empty</Alert>
          ) : (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.sparePart_Id}>
                    <td>{item.sparePartName}</td>
                    <td>₹{item.price}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => updateCartQuantity(item.sparePart_Id, item.quantity - 1)}
                        >
                          -
                        </Button>
                        <span>{item.quantity}</span>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => updateCartQuantity(item.sparePart_Id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                        >
                          +
                        </Button>
                      </div>
                    </td>
                    <td>₹{(item.price * item.quantity).toLocaleString()}</td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeFromCart(item.sparePart_Id)}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3"><strong>Total Amount:</strong></td>
                  <td><strong>₹{getTotalAmount().toLocaleString()}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCartModal(false)}>
            Continue Shopping
          </Button>
          {cart.length > 0 && (
            <Button variant="primary" onClick={handleCheckout}>
              Place Order (₹{getTotalAmount().toLocaleString()})
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
