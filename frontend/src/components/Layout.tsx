import { Container, Nav, Navbar } from "react-bootstrap";
import { Link, Outlet } from "react-router-dom";

interface LayoutProps {
  role: string;
}

//anasayfalarda ortak kullanılacak

function Layout({ role }: LayoutProps) {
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
                {role === "Teacher" ? "Kurslarım" : "Satın aldıklarım"}
              </Nav.Link>
              {role === "Student" && (
                <Nav.Link as={Link} to="/courses">
                  Kurs satın al
                </Nav.Link>
              )}
              <Nav.Link as={Link} to="/profile">
                Hesabım
              </Nav.Link>
            </Nav>
            <Nav>
              <Nav.Link as={Link} to="/login">
                Çıkış
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Outlet />
    </>
  );
}

export default Layout;
