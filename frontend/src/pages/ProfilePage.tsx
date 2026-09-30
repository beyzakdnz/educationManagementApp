import { useState, type SubmitEvent } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";

// todo kullanıcı bilgisi sonra eklenecek
const user = { fullName: "", role: "" };

function ProfilePage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordAgain, setNewPasswordAgain] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== newPasswordAgain) {
      setError("Yeni şifreler eşleşmiyor.");
      return;
    }

    setSuccess("Şifreniz değiştirildi.");
    setCurrentPassword("");
    setNewPassword("");
    setNewPasswordAgain("");
  }

  return (
    <Container className="py-4" style={{ maxWidth: 480 }}>
      <h1 className="h3 mb-3">Hesabım</h1>

      <Card className="mb-3">
        <Card.Body>
          <div><strong>Ad Soyad:</strong> {user.fullName}</div>
          <div><strong>Rol:</strong> {user.role === "Teacher" ? "Öğretmen" : "Öğrenci"}</div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body>
          <Card.Title className="mb-3">Şifre değiştir</Card.Title>

          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Mevcut Şifre</Form.Label>
              <Form.Control
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Yeni Şifre</Form.Label>
              <Form.Control
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Yeni Şifre (Tekrar)</Form.Label>
              <Form.Control
                type="password"
                value={newPasswordAgain}
                onChange={(e) => setNewPasswordAgain(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit">Şifreyi Değiştir</Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProfilePage;