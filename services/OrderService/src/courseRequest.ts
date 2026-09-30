//course servisinde courseResponseda tanımladığımız alanlar 
export interface Course {
  userId: string;
  title: string;
  description: string;
  price: number;
  teacherName: string;
  fileName: string;
}

//course servisine giderek ilgili kurs bilgileri çekilir
export async function getCourse(courseId: string): Promise<Course> {
  const response = await fetch(`${process.env.COURSE_SERVICE_URL}/api/courses/${courseId}`);

  if (!response.ok) {
    throw new Error(`Course servisi hata döndü: ${response.status}`);
  }

  return (await response.json()!);
}