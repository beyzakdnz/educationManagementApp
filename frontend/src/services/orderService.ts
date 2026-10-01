import { api } from "../api";
import type { Order } from "../types";

export async function getMyOrders(): Promise<Order[]> {
  return await api("/api/orders/mycourses");
}

export async function buyCourse(courseId: string) {
  await api("/api/orders", "POST", { courseId });
}