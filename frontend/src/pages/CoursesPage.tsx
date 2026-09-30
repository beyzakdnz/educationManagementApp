import { Badge, Button, Card, Col, Container, Row } from "react-bootstrap";
import type { Course } from "../types";
//kurs satın alma sayfası

//todo 
const courses: Course[] = [];

function CoursesPage() {
  function buy(course: Course) {
    //todo eklenecek
  }

  return (
    <Container className="py-4">
      <h1 className="h3 mb-3">Kurs satın al</h1>

      {courses.length === 0 && <p>Kurs bulunamadı</p>}

      <Row xs={1} md={2} lg={3} className="g-3">
        {courses.map((course) => {
          return (
            <Col key={course.id}>
              <Card className="h-100">
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{course.title}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">{course.teacherName}</Card.Subtitle>
                  <Card.Text>{course.description}</Card.Text>

                  <div className="mt-auto d-flex justify-content-between align-items-center">
                    <strong>{course.price} ₺</strong>
                    {
                      <Button size="sm" onClick={() => buy(course)}>Satın al</Button>
                    }
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Container>
  );
}

export default CoursesPage;