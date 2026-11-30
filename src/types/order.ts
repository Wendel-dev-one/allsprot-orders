import type { OrderItem } from "./order-item";

export type OrderStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";

export type Order = {
  id: string;
  orderNumber: number;
  clientId: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  deliveryDate?: string;
  totalInCents: number;
};