export interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  teacherName: string;
  fileName: string;
}

export interface Order {
  id: string;
  courseId: string;
  courseTitle: string;
  courseDescription: string;
  teacherName: string;
  fileName: string;
  price: number;
  purchasedDate: string;
}