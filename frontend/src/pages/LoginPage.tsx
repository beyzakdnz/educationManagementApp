import { useState, type SubmitEvent } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { login, register } from "../services/authService";

interface LoginPageProps {
  onLogin: (token: string) => void;
}

function LoginPage({ onLogin }: LoginPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [userName, setUserName] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); //form gönderildiğinde sayfanın yenilenmesini engeller
    setError("");
    setInfo("");

    //kayıt olurken authService identity serviceteki register endpointini kullanır. giriş yaparken de login endpointi
    try {
      if (isRegister) {
        await register(userName, fullName, password, role);
        setInfo("Kayıt başarılı. Giriş yapabilirsiniz.");
        setIsRegister(false);
        setPassword("");
      } else {
        const token = await login(userName, password);
        onLogin(token);
        console.log(token);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  //giriş yap yada kayıt ol butonlarına tıklandığında isRegisterı set etmek için ayrı function yazıldı
  function switchMode() {
    setIsRegister(!isRegister);
    setError("");
    setInfo("");
  }

  return (
    //React-Bootstrap paketi yüklendi. hazır componentler kullanılıyor
    <Container className="py-5" style={{ maxWidth: 420 }}>
      <Card>
        <Card.Body>
          <h1 className="h3 mb-4">{isRegister ? "Kayıt Ol" : "Giriş Yap"}</h1>

          {error && <Alert variant="danger">{error}</Alert>}
          {info && <Alert variant="success">{info}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Kullanıcı adı</Form.Label>
              <Form.Control
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </Form.Group>

            {isRegister && (
              <Form.Group className="mb-3">
                <Form.Label>Ad soyad</Form.Label>
                <Form.Control
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </Form.Group>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Şifre</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Form.Group>

            {isRegister && (
              <Form.Group className="mb-3">
                <Form.Label>Rol</Form.Label>
                <Form.Select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Student">Öğrenci</option>
                  <option value="Teacher">Öğretmen</option>
                </Form.Select>
              </Form.Group>
            )}

            <Button type="submit" className="w-100">
              {isRegister ? "Kayıt Ol" : "Giriş Yap"}
            </Button>
          </Form>

          <Button variant="link" className="w-100 mt-2" onClick={switchMode}>
            {isRegister ? "Giriş yap" : "Kayıt ol"}
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default LoginPage;
