import { Alert, Button, Card, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import type { Order } from "../types";
import { useEffect, useState } from "react";
import * as courseService from "../services/courseService";
import * as orderService from "../services/orderService";

function StudentHome() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      setOrders(await orderService.getMyOrders());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // Sayfa ilk açıldığında satın alınan kursları getir
  useEffect(() => {
    loadOrders();
  }, []);

  async function handleDownload(order: Order) {
    try {
      await courseService.downloadCourse(order.courseId, order.fileName);
    } catch (err) {
      setError((err as Error).message);
    }
  }
  
  return (
    <Container className="py-4">
      <h1 className="h3 mb-3">Satın aldığım kurslar</h1>

      {error && <Alert variant="danger">{error}</Alert>}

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
              {order.teacherName} - {" "}
              {new Date(order.purchasedDate).toLocaleDateString("tr-TR")}
            </Card.Text>

            <Button variant="outline-secondary" size="sm" onClick={() => handleDownload(order)}>
              İndir
            </Button>
          </Card.Body>
        </Card>
      ))}
    </Container>
  );
}

export default StudentHome;
