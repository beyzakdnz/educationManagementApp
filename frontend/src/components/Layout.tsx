import { Container, Nav, Navbar } from "react-bootstrap";
import { Link, Outlet } from "react-router-dom";
import type { User } from "../auth";

//anasayfalarda ortak kullanılacak

interface LayoutProps {
  user: User;
  onLogout: () => void;
}

function Layout({user, onLogout}: LayoutProps) {
  return (
    <>
      <Navbar bg="dark" data-bs-theme="dark" expand="md">
        <Container>
          <Navbar.Brand as={Link} to="/">
            Eğitim Yönetim Platformu
          </Navbar.Brand>
          <Navbar.Toggle />
          <Navbar.Collapse>
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">
                {user.role === "Teacher" ? "Kurslarım" : "Satın aldıklarım"}
              </Nav.Link>
              {user.role === "Student" && (
                <Nav.Link as={Link} to="/courses">
                  Kurs satın al
                </Nav.Link>
              )}
              <Nav.Link as={Link} to="/profile">
                Hesabım
              </Nav.Link>
            </Nav>
            <Nav>
              <Navbar.Text className="me-3">{user?.fullName}</Navbar.Text>
              <Nav.Link onClick={onLogout}>Çıkış</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Outlet />
    </>
  );
}

export default Layout;
