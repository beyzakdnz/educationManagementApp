import { useEffect, useState } from "react";
import { Alert, Button, Card, Container, Stack } from "react-bootstrap";
import CourseForm from "../components/CourseForm";
import type { Course } from "../types";
import * as courseService from "../services/courseService";

// todo course servisinden gelecek
const courses: Course[] = [];

function TeacherHome() {
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState("");

  async function loadCourses() {
    try {
      setCourses(await courseService.getMyCourses());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // sayfa ilk açıldığında kursları getir
  useEffect(() => {
    loadCourses();
  }, []);

  async function handleDelete(course: Course) {
    if (!confirm(`"${course.title}" kursunu silmek istediğinize emin misiniz?`))
      return;

    try {
      await courseService.deleteCourse(course.id);
      await loadCourses();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleDownload(course: Course) {
    try {
      await courseService.downloadCourse(course.id, course.fileName);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  //form kaydedildiğinde tetikleniyor
  function handleSaved() {
    setShowForm(false);
    loadCourses();
  }

  function openNewForm() {
    setEditingCourse(null);
    setShowForm(true); //CourseForm formu açılıyor
  }

  function openEditForm(course: Course) {
    // düzenle butonuna tıklandığında tetikleniyor
    setEditingCourse(course);
    setShowForm(true);
  }

  return (
    <Container className="py-4">
      <Stack direction="horizontal" className="mb-3">
        <h1 className="h3 mb-0">Kurslarım</h1>
        <Button className="ms-auto" onClick={openNewForm}>
          Yeni kurs
        </Button>
      </Stack>

      {error && <Alert variant="danger">{error}</Alert>}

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
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => handleDownload(course)}
              >
                İndir
              </Button>
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => openEditForm(course)}
              >
                Düzenle
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => handleDelete(course)}
              >
                Sil
              </Button>
            </Stack>
          </Card.Body>
        </Card>
      ))}

      {showForm && (
        <CourseForm
          course={editingCourse}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </Container>
  );
}

export default TeacherHome;
