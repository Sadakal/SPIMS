import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import Logo from "../../assets/images/spare-logo-big.png";
import api from "../../utils/api";

export function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    role_id: "user",
    name: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
    state: "",
    city: "",
    supplier_code: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const passwordRegex = /^(?=.*[A-Z])(?=.*[0-9])(?=.{6,})/; // 6+ chars, 1 uppercase, 1 number
  const phoneRegex = /^[6-9]\d{9}$/;
  const nameRegex = /^[A-Za-z\s]{3,30}$/;

  // ✅ Input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    if (apiError) setApiError("");
  };

  // ✅ Validation and submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validation
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    else if (!nameRegex.test(formData.name))
      newErrors.name = "Name must be alphabetic and 3-30 characters long";

    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Enter a valid email address";

    if (!formData.password.trim()) newErrors.password = "Password is required";
    else if (!passwordRegex.test(formData.password))
      newErrors.password =
        "Password must be 6+ chars, include 1 uppercase & 1 number";

    if (!formData.confirm_password.trim())
      newErrors.confirm_password = "Please confirm your password";
    else if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match";

    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!phoneRegex.test(formData.phone))
      newErrors.phone = "Enter a valid 10-digit phone number";

    if (!formData.state.trim()) newErrors.state = "State is required";
    if (!formData.city.trim()) newErrors.city = "City is required";

    // Note: supplier_code is optional in backend, so we won't require it

    setErrors(newErrors);
    setApiError("");

    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        let response;
        
        if (formData.role_id === "user") {
          // Register as User
          response = await api.post("/auth/register/user", {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            state: formData.state,
            city: formData.city,
          });
        } else {
          // Register as Supplier
          response = await api.post("/auth/register/supplier", {
            supplier_name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            state: formData.state,
            city: formData.city,
          });
        }

        if (response.data.success) {
          // Registration successful - redirect to login page
          navigate("/login", { 
            state: { 
              message: "Registration successful! Please login to continue.",
              email: formData.email 
            } 
          });
        } else {
          setApiError(response.data.message || "Registration failed");
        }
      } catch (error) {
        console.error("Registration error:", error);
        setApiError(
          error.response?.data?.message ||
          error.message ||
          "Failed to register. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="register-page d-flex justify-content-center align-items-center">
      <Card className="shadow-lg border-0 rounded-4 p-3">
        {/* ===== Header with Logo ===== */}
        <Card.Header className="bg-white text-center border-0 pb-0">
          <img
            src={Logo}
            alt="Spare Parts Logo"
            className="img-fluid mb-3"
            style={{ maxHeight: "80px" }}
          />
          <h5 className="fw-semibold text-danger">Create an Account</h5>
        </Card.Header>

        <Card.Body>
          {apiError && (
            <Alert variant="danger" className="mb-3">
              {apiError}
            </Alert>
          )}
          <Form onSubmit={handleSubmit}>
            {/* Role Selection */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Select Role</Form.Label>
              <Form.Select
                name="role_id"
                value={formData.role_id}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="user">User</option>
                <option value="supplier">Supplier</option>
              </Form.Select>
            </Form.Group>

            <Row>
              <Col md={6}>
                {/* Name */}
                <Form.Group className="mb-3" controlId="registerName">
                  <Form.Label className="fw-semibold">Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name}
                      placeholder={formData.role_id === "supplier" ? "Enter supplier name" : "Enter your full name"}
                      onChange={handleChange}
                      isInvalid={!!errors.name}
                      disabled={loading}
                    />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                {/* Email */}
                <Form.Group className="mb-3" controlId="registerEmail">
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
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                {/* Password */}
                <Form.Group className="mb-3" controlId="registerPassword">
                  <Form.Label className="fw-semibold">Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      placeholder="Enter password"
                      onChange={handleChange}
                      isInvalid={!!errors.password}
                      disabled={loading}
                    />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                {/* Confirm Password */}
                <Form.Group className="mb-3" controlId="confirmPassword">
                  <Form.Label className="fw-semibold">
                    Confirm Password
                  </Form.Label>
                    <Form.Control
                      type="password"
                      name="confirm_password"
                      value={formData.confirm_password}
                      placeholder="Re-enter password"
                      onChange={handleChange}
                      isInvalid={!!errors.confirm_password}
                      disabled={loading}
                    />
                  <Form.Control.Feedback type="invalid">
                    {errors.confirm_password}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Phone */}
            <Form.Group className="mb-3" controlId="registerPhone">
              <Form.Label className="fw-semibold">Phone Number</Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                value={formData.phone}
                placeholder="Enter your phone number"
                onChange={handleChange}
                isInvalid={!!errors.phone}
                disabled={loading}
              />
              <Form.Control.Feedback type="invalid">
                {errors.phone}
              </Form.Control.Feedback>
            </Form.Group>

            {/* State & City */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="registerState">
                  <Form.Label className="fw-semibold">State</Form.Label>
                    <Form.Control
                      type="text"
                      name="state"
                      value={formData.state}
                      placeholder="Enter state"
                      onChange={handleChange}
                      isInvalid={!!errors.state}
                      disabled={loading}
                    />
                  <Form.Control.Feedback type="invalid">
                    {errors.state}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="registerCity">
                  <Form.Label className="fw-semibold">City</Form.Label>
                    <Form.Control
                      type="text"
                      name="city"
                      value={formData.city}
                      placeholder="Enter city"
                      onChange={handleChange}
                      isInvalid={!!errors.city}
                      disabled={loading}
                    />
                  <Form.Control.Feedback type="invalid">
                    {errors.city}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Supplier Code (optional - only if supplier) */}
            {formData.role_id === "supplier" && (
              <Form.Group className="mb-2" controlId="supplierCode">
                <Form.Label className="fw-semibold">Supplier Code (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  name="supplier_code"
                  value={formData.supplier_code}
                  placeholder="Enter supplier code (optional)"
                  onChange={handleChange}
                  disabled={loading}
                />
                <Alert variant="info" className="py-2 small mt-2">
                  Supplier code is optional. You can add it later if needed.
                </Alert>
              </Form.Group>
            )}

            {/* Submit Button */}
            <div className="d-grid mt-3">
              <Button 
                variant="danger" 
                type="submit" 
                className="fw-semibold"
                disabled={loading}
              >
                {loading ? "Registering..." : "Register"}
              </Button>
            </div>

            {/* Link to Login */}
            <p className="text-center mt-3 mb-0">
              Already have an account?{" "}
              <span
                className="text-danger fw-semibold"
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/login")}
              >
                Login here
              </span>
            </p>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
