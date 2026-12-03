import axiosInstance from "@/api/axios-instance.ts";
import type { ItemAttributeValues } from "@/api/item/api.ts";
import type { Coupon } from "@/api/coupon/api.ts";
import type { Address, LanguageString, SalesChannel } from "@/core/types.ts";

export async function findOrders(params?: FindOrdersParams): Promise<Order[]> {
  const res = await axiosInstance.get<Order[]>("/api/orders", { params });
  return res.data;
}

export async function findOrderById(orderId: string): Promise<Order> {
  const res = await axiosInstance.get<Order>(`/api/orders/${orderId}`);
  return res.data;
}

export async function calculateOrder(request: CalculateOrderRequest): Promise<OrderCalculationResult> {
  const res = await axiosInstance.post<OrderCalculationResult>("/api/orders/calculate", request);
  return res.data;
}

// preview khối tiền khi sửa đơn có sẵn: backend cộng lại stock mà đơn CONFIRMED đang giữ
export async function calculateOrderUpdate(
  orderId: string,
  request: CalculateOrderRequest,
): Promise<OrderCalculationResult> {
  const res = await axiosInstance.post<OrderCalculationResult>(
    `/api/orders/${orderId}/calculate`,
    request,
  );
  return res.data;
}

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  const res = await axiosInstance.post<Order>("/api/orders", request);
  return res.data;
}

export async function updateOrder(orderId: string, request: UpdateOrderRequest): Promise<Order> {
  const res = await axiosInstance.patch<Order>(`/api/orders/${orderId}`, request);
  return res.data;
}

export type OrderStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export type OrderDeliveryStatus = "PENDING" | "SHIPPING" | "DELIVERED" | "RETURNED";

export type OrderPaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export type OrderPaymentMethod = "COD" | "MANUAL_TRANSFER" | "MOMO" | "VNPAY" | "STRIPE";


// Mirror backend: module/orders/schema/orders.schema.ts -> OrderCombo
// (structurally same as AppliedCombo from combo-calculation.service.ts)
export type OrderCombo = {
  id: string;
  code: string;
  discountAmount: number;
};

// Mirror backend: module/orders/schema/order-lines.schema.ts -> OrderLineSnapItem
export type OrderLineSnapItem = {
  sku: string;
  name: string;
  imgUrl: string | null;
  attributeValues: ItemAttributeValues;
  price: number;
  product: {
    slug: string;
    title: LanguageString;
    imgUrls: string[] | null;
  } | null;
};

// Base: cột gốc của order-line (mirror OrderLineBase backend, bigint serialized as number)
export type OrderLineBase = {
  id: string;
  orderId: string;
  itemId: string | null;
  productId: string | null;
  snapItem: OrderLineSnapItem;
  quantity: number;
  unitPrice: number;
  subtotalAmount: number;
  createdAt: string;
  updatedAt: string;
};

// Base: cột gốc của order (mirror OrderBase backend)
// bigint columns serialized as number; timestamps serialized as ISO string
export type OrderBase = {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  customerPhoneNum: string | null;
  customerAddress: Address | null;
  couponId: string | null;
  combos: OrderCombo[];
  subtotalAmount: number;
  manualDiscountAmount: number;
  couponDiscountAmount: number;
  comboDiscountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: OrderStatus;
  deliveryStatus: OrderDeliveryStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: OrderPaymentMethod;
  channel: SalesChannel;
  platformOrderId: string | null;
  referrerId: string | null;
  creatorId: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

// Order + relations (ORDER_RELATIONS)
export type Order = OrderBase & {
  lines: OrderLineBase[];
  coupon: Coupon | null;
};

export type FindOrdersParams = {
  search?: string;
  channel?: SalesChannel;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  deliveryStatus?: OrderDeliveryStatus;
  from?: string;
  to?: string;
  sort?: string;
  offset?: number;
  limit?: number;
};

export type OrderLineRequest = {
  itemId: string;
  quantity: number;
};

// Mirror backend: module/orders/domain/validators.ts -> CreateOrderRequestSchema
export type CreateOrderRequest = {
  customerName: string;
  customerEmail?: string;
  customerPhoneNum?: string;
  customerAddress?: Address;
  couponCode?: string;
  manualDiscountAmount?: number;
  manualShippingFee?: number;
  paymentMethod: OrderPaymentMethod;
  paymentStatus?: OrderPaymentStatus;
  status?: OrderStatus;
  deliveryStatus?: OrderDeliveryStatus;
  channel: SalesChannel;
  platformOrderId?: string;
  referrerId?: string;
  note?: string;
  createdAt?: string;
  lines: OrderLineRequest[];
};

// Mirror backend: module/orders/domain/validators.ts -> CalculateOrderRequestSchema
export type CalculateOrderRequest = {
  customerPhoneNum?: string;
  customerAddress?: Address;
  couponCode?: string;
  paymentMethod?: OrderPaymentMethod;
  manualDiscountAmount?: number;
  manualShippingFee?: number;
  lines: OrderLineRequest[];
};

// Mirror backend: module/orders/domain/validators.ts -> UpdateOrderRequestSchema
// Quy ước: field vắng mặt (undefined) = giữ nguyên; field nullable gửi null = xóa về null.
export type UpdateOrderRequest = {
  customerName?: string;
  customerEmail?: string | null;
  customerPhoneNum?: string | null;
  customerAddress?: Address | null;
  couponCode?: string | null;
  manualDiscountAmount?: number;
  manualShippingFee?: number;
  lines?: OrderLineRequest[];
  paymentMethod?: OrderPaymentMethod;
  paymentStatus?: OrderPaymentStatus;
  status?: OrderStatus;
  deliveryStatus?: OrderDeliveryStatus;
  channel?: SalesChannel;
  platformOrderId?: string | null;
  referrerId?: string | null;
  note?: string;
  createdAt?: string;
};

// Mirror backend: module/orders/domain/order-calculation.service.ts -> CalculateOrderResult
export type OrderCalculationResult = {
  lines: {
    itemId: string;
    productId: string | null;
    snapItem: OrderLineSnapItem;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }[];
  subtotal: number;
  manualDiscount: number;
  couponDiscount: number;
  comboDiscount: number;
  combos: OrderCombo[];
  shipping: number;
  tax: number;
  total: number;
};
