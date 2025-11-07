import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
} from "react-bootstrap";
import Logo from "../../assets/images/spare-logo-big.png";
import api from "../../utils/api";

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "USER",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    // Check if redirected from registration
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      if (location.state.email) {
        setFormData((prev) => ({ ...prev, email: location.state.email }));
      }
    }
  }, [location]);

  // ✅ Regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  // ✅ Input handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear errors when user types
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
    if (apiError) setApiError("");
  };

  // ✅ Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password, role } = formData;
    const newErrors = {};

    // Validation
    if (!email) newErrors.email = "Email is required";
    else if (!emailRegex.test(email))
      newErrors.email = "Enter a valid email address";

    if (!password) newErrors.password = "Password is required";

    if (!role) newErrors.role = "Role is required";

    setErrors(newErrors);
    setApiError("");

    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        // Call backend API
        const response = await api.post("/auth/login", {
          email,
          password,
          role,
        });

        if (response.data.success) {
          // Store token and user data
          const token = response.data.token;
          const userRole = response.data.role;

          localStorage.setItem("token", token);
          localStorage.setItem(
            "user",
            JSON.stringify({
              email,
              role: userRole,
              id:
                response.data.user?.id ||
                response.data.supplier?.id ||
                response.data.admin?.id,
            })
          );

          // Redirect based on role
          if (userRole === "ADMIN") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
        } else {
          setApiError(response.data.message || "Login failed");
        }
      } catch (error) {
        console.error("Login error:", error);
        setApiError(
          error.response?.data?.message ||
            error.message ||
            "Failed to login. Please check your credentials."
        );
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="login-page d-flex justify-content-center align-items-center vh-100">
      <Container>
        <Row className="justify-content-center">
          <Col md={5}>
            <Card className="shadow-lg border-0 rounded-4 p-3">
              {/* ===== Logo Header ===== */}
              <Card.Header className="bg-white text-center border-0 pb-0">
                <img
                  src={Logo}
                  alt="Spare Parts Logo"
                  className="img-fluid mb-3"
                  style={{ maxHeight: "80px" }}
                />
                <h5 className="fw-semibold text-danger">
                  Spare Parts Inventory
                </h5>
              </Card.Header>

              {/* ===== Card Body ===== */}
              <Card.Body>
                {successMessage && (
                  <Alert
                    variant="success"
                    className="mb-3"
                    dismissible
                    onClose={() => setSuccessMessage("")}
                  >
                    {successMessage}
                  </Alert>
                )}
                {apiError && (
                  <Alert variant="danger" className="mb-3">
                    {apiError}
                  </Alert>
                )}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="loginEmail">
                    <Form.Label className="fw-semibold">Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      placeholder="Enter your email"
                      onChange={handleChange}
                      isInvalid={!!errors.email}
                      disabled={loading}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="loginPassword">
                    <Form.Label className="fw-semibold">Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      placeholder="Enter your password"
                      onChange={handleChange}
                      isInvalid={!!errors.password}
                      disabled={loading}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.password}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="loginRole">
                    <Form.Label className="fw-semibold">Role</Form.Label>
                    <Form.Select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      isInvalid={!!errors.role}
                      disabled={loading}
                    >
                      <option value="USER">User</option>
                      <option value="SUPPLIER">Supplier</option>
                      <option value="ADMIN">Admin</option>
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">
                      {errors.role}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <div className="d-grid">
                    <Button
                      variant="danger"
                      type="submit"
                      className="fw-semibold"
                      disabled={loading}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
