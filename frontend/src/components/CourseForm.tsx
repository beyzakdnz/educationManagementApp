import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { type Course } from "../types";
import * as courseService from "../services/courseService";

const maxFileSize = 50 * 1024 * 1024; // 50 MB

//dışarıdan parametre olarak gelecekler props olarak tutulur
interface NewCourseFormProps {
  course: Course | null; // null ise yeni kurs, dolu ise düzenleme
  onClose: () => void;
  onSaved: () => void;
}

function CourseForm({ course, onClose, onSaved }: NewCourseFormProps) {
  const isEdit = course !== null;

  const [title, setTitle] = useState(course?.title ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const [price, setPrice] = useState(course?.price.toString() ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  function fileChange(e: ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
  }

  //form submit olduğunda buraya düşer. boyut kontrolü burada yapılır
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (file && file.size > maxFileSize) {
      setError("Dosya en fazla 50 MB olabilir.");
      return;
    }

    const input = { title, description, price: Number(price), file };

    try {
      if (course) {
        await courseService.updateCourse(course.id, input);
      } else {
        await courseService.createCourse(input);
      }
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Modal show onHide={onClose}>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? "Kursu düzenle" : "Yeni kurs"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form.Group className="mb-3">
            <Form.Label>Başlık</Form.Label>
            <Form.Control
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Açıklama</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Fiyat</Form.Label>
            <Form.Control
              type="number"
              min={0}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>PDF dosyası</Form.Label>
            <Form.Control
              type="file"
              accept="application/pdf"
              onChange={fileChange}
              required={!isEdit}
            />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit">Kaydet</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default CourseForm;
