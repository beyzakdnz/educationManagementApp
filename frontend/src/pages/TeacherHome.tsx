import { useState } from "react";
import { Button, Card, Container, Stack } from "react-bootstrap";
import CourseForm from "../components/CourseForm";
import type { Course } from "../types";

// todo course servisinden gelecek
const courses: Course[] = [];

function TeacherHome() {
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);//düzenlenecek olan kursun bilgilerini tutacak

  function openNewForm() {
    setEditingCourse(null);
    setShowForm(true); //CourseForm formu açılıyor
  }

  function openEditForm(course: Course) { // düzenle butonuna tıklandığında tetikleniyor
    setEditingCourse(course);
    setShowForm(true);
  }

  return (
    <Container className="py-4">
      <Stack direction="horizontal" className="mb-3">
        <h1 className="h3 mb-0">Kurslarım</h1>
        <Button className="ms-auto" onClick={openNewForm}>Yeni kurs</Button>
      </Stack>

      {courses.length === 0 && <p>Henüz kurs yüklemediniz.</p>}

      {courses.map((course) => (
        <Card key={course.id} className="mb-2">
          <Card.Body>
            <Card.Title>{course.title}</Card.Title>
            <Card.Text>{course.description}</Card.Text>
            <Card.Text className="text-muted small">
              {course.price} TL - {course.fileName}
            </Card.Text>

            <Stack direction="horizontal" gap={2}>
              <Button variant="outline-secondary" size="sm">İndir</Button>
              <Button variant="outline-primary" size="sm" onClick={() => openEditForm(course)}>
                Düzenle
              </Button>
              <Button variant="outline-danger" size="sm">Sil</Button>
            </Stack>
          </Card.Body>
        </Card>
      ))}

      {showForm && <CourseForm course={editingCourse} onClose={() => setShowForm(false)} />}
    </Container>
  );
}

export default TeacherHome;