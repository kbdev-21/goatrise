import { sendEmail } from "../email/email.service.js";
import { renderOrderEmailHtml } from "./order-email.template.js";
import type { Order } from "./types.js";

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const orderDate = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh"
});

const paymentMethodLabels: Record<Order["paymentMethod"], string> = {
  COD: "Thanh toán khi nhận hàng (COD)",
  MANUAL_TRANSFER: "Chuyển khoản",
  MOMO: "MoMo",
  VNPAY: "VNPay",
  STRIPE: "Thẻ quốc tế"
};

const deliveryStatusLabels: Record<Order["deliveryStatus"], string> = {
  PENDING: "Đang chuẩn bị",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  RETURNED: "Đã hoàn trả"
};

export async function sendOrderPlacedEmail(order: Order): Promise<void> {
  const { customerName, customerEmail, customerPhoneNum, customerAddress } = order;
  if (!customerEmail) {
    return;
  }

  const customerDetails = [
    { label: "Họ và tên", value: customerName },
    { label: "Email", value: customerEmail }
  ];
  if (customerPhoneNum) {
    customerDetails.push({ label: "Số điện thoại", value: customerPhoneNum });
  }
  if (customerAddress) {
    const address = [customerAddress.address, customerAddress.provinceName, customerAddress.countryCode]
      .filter(Boolean)
      .join(", ");
    customerDetails.push({ label: "Địa chỉ giao hàng", value: address });
  }

  const items = order.lines.map(({ snapItem, quantity, unitPrice, subtotalAmount }) => ({
    name: snapItem.name,
    sku: snapItem.sku,
    quantity,
    unitPrice: currency.format(unitPrice),
    subtotal: currency.format(subtotalAmount)
  }));

  const amounts = [{ label: "Tạm tính", value: currency.format(order.subtotalAmount) }];
  const discount = order.couponDiscountAmount + order.comboDiscountAmount + order.manualDiscountAmount;
  const appliedDiscount = Math.min(discount, order.subtotalAmount + order.shippingAmount + order.taxAmount);
  if (appliedDiscount > 0) {
    amounts.push({ label: "Giảm giá", value: currency.format(-appliedDiscount) });
  }
  amounts.push({ label: "Phí giao hàng", value: currency.format(order.shippingAmount) });
  if (order.taxAmount > 0) {
    amounts.push({ label: "Thuế", value: currency.format(order.taxAmount) });
  }

  const deliveryDetails = [
    { label: "Phương thức thanh toán", value: paymentMethodLabels[order.paymentMethod] },
    { label: "Trạng thái giao hàng", value: deliveryStatusLabels[order.deliveryStatus] }
  ];
  const date = orderDate.format(order.createdAt);
  const total = currency.format(order.totalAmount);
  const html = renderOrderEmailHtml({
    code: order.code,
    date,
    customerDetails,
    items,
    amounts,
    total,
    deliveryDetails
  });

  const text = [
    "Cảm ơn bạn đã đặt hàng tại GOAT RISE.",
    `Mã đơn hàng: ${order.code}`,
    `Ngày đặt: ${date}`,
    "",
    "Thông tin khách hàng",
    ...customerDetails.map(({ label, value }) => `${label}: ${value}`),
    "",
    "Sản phẩm",
    ...items.map(({ name, sku, quantity, unitPrice, subtotal }) =>
      `- ${name} (${sku}) × ${quantity} · ${unitPrice}/sản phẩm · Thành tiền ${subtotal}`),
    ...amounts.map(({ label, value }) => `${label}: ${value}`),
    `Tổng cộng: ${total}`,
    "",
    ...deliveryDetails.map(({ label, value }) => `${label}: ${value}`)
  ].join("\n");

  await sendEmail({
    to: customerEmail,
    subject: `Đã nhận đơn hàng ${order.code} | GOAT RISE`,
    text,
    html
  });
}
