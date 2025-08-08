import { useNavigate } from "react-router";
import { useUser } from "../context/UserContext";
import { Button } from "react-bootstrap";

function Header(props) {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
      if (props.setIsStart) props.setIsStart(false);
      navigate('/');
    } catch (error) {
      console.error('Error during logout:', error);
      alert('Error during logout. Please try again.');
    }
  };

  return (
    props.isStart && (
      <header
        className="d-flex justify-content-between align-items-center px-4 mb-4"
        style={{
          minHeight: "70px",
          background: "linear-gradient(90deg, #f8fafc 0%, #e0e7ef 100%)",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
        }}
      >
        {user ? (
          <>
            <div
              onClick={() => navigate('/dashboard')}
              style={{
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: "1.5rem",
                color: "#2c3e50"
              }}
              onMouseOver={(e) => e.target.style.color = "#1a73e8"}
              onMouseOut={(e) => e.target.style.color = "#2c3e50"}
            >
              Stuff Happens
            </div>
            <span
              style={{
                fontWeight: 600,
                fontSize: "1.25rem",
                color: "#2c3e50",
                letterSpacing: "0.5px",
                margin: "0 auto"
              }}
            >
              Welcome, {user.name}!
            </span>
            <Button
              variant="danger"
              onClick={handleLogout}
              style={{ fontWeight: 500 }}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <div style={{ fontWeight: 700, fontSize: "1.5rem", color: "#2c3e50" }}>
              Stuff Happens
            </div>
            <span
              style={{
                fontWeight: 600,
                fontSize: "1.25rem",
                color: "#2c3e50",
                letterSpacing: "0.5px",
                margin: "0 auto"
              }}
            >
            </span>
            <div style={{ width: 90 }} /> {/* Placeholder for alignment */}
          </>
        )}
      </header>
    )

  );
}

export default Header;