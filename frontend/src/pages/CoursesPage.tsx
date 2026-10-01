import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Container,
  Row,
} from "react-bootstrap";
import * as courseService from "../services/courseService";
import * as orderService from "../services/orderService";
import type { Course } from "../types";
//kurs satın alma sayfası

function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function loadData() {
    try {
      const allCourses = await courseService.getAllCourses();
      const orders = await orderService.getMyOrders();
      const purchasedIds = orders.map((order) => order.courseId);

      // satın alınmış kursları listeden çıkarır
      setCourses(
        allCourses.filter((course) => !purchasedIds.includes(course.id)),
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // sayfa ilk açıldığında kursları ve satın alınanları getir
  useEffect(() => {
    loadData();
  }, []);

  async function handleBuy(course: Course) {
    setError("");
    setInfo("");

    try {
      await orderService.buyCourse(course.id);
      setInfo(`"${course.title}" satın alındı.`);
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Container className="py-4">
      <h1 className="h3 mb-3">Kurs satın al</h1>

      {error && <Alert variant="danger">{error}</Alert>}
      {info && <Alert variant="success">{info}</Alert>}

      {courses.length === 0 && <p>Henüz satışta kurs yok.</p>}

      <Row xs={1} md={2} lg={3} className="g-3">
        {courses.map((course) => (
          <Col key={course.id}>
            <Card className="h-100">
              <Card.Body className="d-flex flex-column">
                <Card.Title>{course.title}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                  {course.teacherName}
                </Card.Subtitle>
                <Card.Text>{course.description}</Card.Text>

                <div className="mt-auto d-flex justify-content-between align-items-center">
                  <strong>{course.price} ₺</strong>
                  <Button size="sm" onClick={() => handleBuy(course)}>
                    Satın al
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default CoursesPage;