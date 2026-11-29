export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type CartItemDTO = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
};

export type ActionResult<T = unknown> = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export type ShippingAddressDTO = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
};

export type StatusHistoryItemDTO = {
  status: OrderStatus;
  changedBy: string;
  role: UserRole;
  note?: string;
  changedAt: string;
};

export type OrderItemDTO = {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
};

export type OrderDTO = {
  _id: string;
  orderNumber: string;
  user:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryItemDTO[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReviewDTO = {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};
