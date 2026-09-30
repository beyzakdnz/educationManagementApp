import { Button, Card, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import type { Order } from "../types";

//todo order servisinden gelecek
const orders: Order[] = [];

function StudentHome() {
  return (
    <Container className="py-4">
      <h1 className="h3 mb-3">Satın aldığım kurslar</h1>

      {orders.length === 0 && (
        <p>
          <Link to="/courses">Kurs satın alın</Link>
        </p>
      )}

    {/* satın alınan kurs sayısı kadar kart eklenir */}
      {orders.map((order) => (
        <Card key={order.id} className="mb-2">
          <Card.Body>
            <Card.Title>{order.courseTitle}</Card.Title>
            <Card.Text>{order.courseDescription}</Card.Text>
            <Card.Text className="text-muted small">
              {order.teacherName} · {new Date(order.purchasedDate).toLocaleDateString("tr-TR")}
            </Card.Text>

            <Button variant="outline-secondary" size="sm">İndir</Button>
          </Card.Body>
        </Card>
      ))}
    </Container>
  );
}

export default StudentHome;