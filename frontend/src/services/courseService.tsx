import { api, downloadFile } from "../api";
import type { Course } from "../types";

export interface CourseInput {
  title: string;
  description: string;
  price: number;
  file: File | null; // düzenlemede boş bırakılabilir
}

//course servisinin endpointleri
export async function getMyCourses(): Promise<Course[]> {
  return await api("/api/courses/mycourses");
}

export async function createCourse(input: CourseInput) {
  await api("/api/courses", "POST", toFormData(input));
}

export async function updateCourse(id: string, input: CourseInput) {
  await api(`/api/courses/${id}`, "PUT", toFormData(input));
}

export async function deleteCourse(id: string) {
  await api(`/api/courses/${id}`, "DELETE");
}

export async function downloadCourse(id: string, fileName: string) {
  await downloadFile(`/api/courses/${id}/download`, fileName);
}

//silinmeyen bütün kurslar öğrenci için getirilir
export async function getAllCourses(): Promise<Course[]> {
  return await api("/api/courses");
}

// Dosya gönderebilmek için JSON yerine FormData kullanıyoruz
function toFormData(input: CourseInput) {
  const formData = new FormData();
  formData.append("title", input.title);
  formData.append("description", input.description);
  formData.append("price", input.price.toString());
  if (input.file) {
    formData.append("file", input.file);
  }
  return formData;
}

