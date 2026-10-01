import { useState, type SubmitEvent } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import type { User } from "../auth";
import * as authService from "../services/authService";

interface ProfileProps {
  user: User;
}

function ProfilePage({ user }: ProfileProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordAgain, setNewPasswordAgain] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== newPasswordAgain) {
      setError("Yeni şifreler eşleşmiyor.");
      return;
    }

    //identiy servisindeki endpoint
    try {
      await authService.changePassword(currentPassword, newPassword);
      setSuccess("Şifreniz değiştirildi.");
      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordAgain("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Container className="py-4" style={{ maxWidth: 480 }}>
      <h1 className="h3 mb-3">Hesabım</h1>

      <Card className="mb-3">
        <Card.Body>
          <div>
            <strong>Ad Soyad:</strong> {user.fullName}
          </div>
          <div>
            <strong>Rol:</strong> {user.role}
          </div>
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
