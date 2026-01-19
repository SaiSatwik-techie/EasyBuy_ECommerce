import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';


function StoreNavbar() {
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container fluid>
        <Navbar.Brand href="/">EasyBuy</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto my-2 my-lg-0" style={{ maxHeight: '100px' }} navbarScroll>
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/wishlist">
              Wishlist {wishlistCount > 0 && <span className="wishlist-count">({wishlistCount})</span>}
            </Nav.Link>
            <Nav.Link as={Link} to="/cart">
              Cart {itemCount > 0 && <span className="cart-count">({itemCount})</span>}
            </Nav.Link>
            {isAuthenticated && (
              <Nav.Link as={Link} to="/order-history">
                Order History
              </Nav.Link>
            )}
          </Nav>

          {/* Profile Dropdown - Top Right */}
          <Nav className="ms-auto">
            {isAuthenticated ? (
              <NavDropdown 
                title={`👤 ${user?.displayName || user?.email?.split('@')[0]}`}
                id="profile-dropdown"
                align="end"
              >
                <NavDropdown.Item as={Link} to="/profile">
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <div className='auth-section'>
                <Button 
                  variant="outline-primary" 
                  as={Link} 
                  to="/login"
                  className='login-btn'
                >
                  Login
                </Button>
                <Button 
                  variant="primary" 
                  as={Link} 
                  to="/register"
                  className='register-btn'
                >
                  Register
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default StoreNavbar;