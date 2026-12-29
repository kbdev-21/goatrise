type Detail = {
  label: string;
  value: string;
};

type OrderEmailDetails = {
  code: string;
  date: string;
  customerDetails: Detail[];
  items: {
    name: string;
    sku: string;
    quantity: number;
    unitPrice: string;
    subtotal: string;
  }[];
  amounts: Detail[];
  total: string;
  deliveryDetails: Detail[];
};

const htmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

export function renderOrderEmailHtml({
  code, date, customerDetails, items, amounts, total, deliveryDetails
}: OrderEmailDetails): string {
  const itemCell = "padding:12px 6px; border-bottom:1px solid #e1e8e5; vertical-align:top;";
  const itemRows = items.map(({ name, sku, quantity, unitPrice, subtotal }) => `
    <tr>
      <td style="${itemCell} overflow-wrap:anywhere; word-break:break-word;">
        <strong>${escapeHtml(name)}</strong><br>
        <span style="font-size:12px; color:#52625e;">${escapeHtml(sku)}</span>
      </td>
      <td align="right" style="${itemCell}">${quantity}</td>
      <td align="right" style="${itemCell} white-space:nowrap;">${escapeHtml(unitPrice)}</td>
      <td align="right" style="${itemCell} white-space:nowrap;"><strong>${escapeHtml(subtotal)}</strong></td>
    </tr>`).join("");

  const amountRows = amounts.map(({ label, value }) => `
    <tr>
      <th scope="row" colspan="3" align="right" style="padding:6px; color:#52625e; font-weight:normal;">
        ${escapeHtml(label)}
      </th>
      <td align="right" style="padding:6px; white-space:nowrap;">${escapeHtml(value)}</td>
    </tr>`).join("");

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Đã nhận đơn hàng ${escapeHtml(code)} | GOAT RISE</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f5f4;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f3f5f4">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
          style="max-width:640px; border:1px solid #e1e8e5; border-top:4px solid #0f766e; color:#181e1c; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:1.5;">
          <tr>
            <td style="padding:22px 16px 18px; border-bottom:1px solid #e1e8e5;">
              <p style="margin:0 0 8px; color:#0f766e; font-size:13px; font-weight:bold; letter-spacing:2px;">GOAT RISE</p>
              <h1 style="margin:0 0 10px; font-size:26px; line-height:1.25;">Đã nhận đơn hàng</h1>
              <p style="margin:0; color:#52625e;">Mã đơn hàng <strong style="color:#181e1c;">${escapeHtml(code)}</strong></p>
              <p style="margin:2px 0 0; color:#52625e;">Ngày đặt ${escapeHtml(date)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 16px 24px;">
              <h2 style="margin:0 0 8px; font-size:16px;">Thông tin khách hàng</h2>
              ${renderDetails(customerDetails)}

              <h2 style="margin:20px 0 8px; font-size:16px;">Chi tiết sản phẩm</h2>
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; font-size:13px;">
                <thead>
                  <tr bgcolor="#eef3f1" style="color:#384742;">
                    <th scope="col" align="left" style="padding:9px 6px;">Sản phẩm</th>
                    <th scope="col" align="right" aria-label="Số lượng" style="padding:9px 6px;">SL</th>
                    <th scope="col" align="right" style="padding:9px 6px;">Đơn giá</th>
                    <th scope="col" align="right" style="padding:9px 6px;">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>${itemRows}</tbody>
                <tfoot>
                  ${amountRows}
                  <tr bgcolor="#e7f3ef" style="color:#115e59; font-size:15px;">
                    <th scope="row" colspan="3" align="right" style="padding:10px 6px;">Tổng cộng</th>
                    <td align="right" style="padding:10px 6px; white-space:nowrap;"><strong>${escapeHtml(total)}</strong></td>
                  </tr>
                </tfoot>
              </table>

              <h2 style="margin:20px 0 8px; font-size:16px;">Thanh toán và giao hàng</h2>
              ${renderDetails(deliveryDetails)}
              <p style="margin:20px 0 0; padding-top:14px; border-top:1px solid #e1e8e5; color:#52625e;">
                Cảm ơn bạn đã đặt hàng tại GOAT RISE.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderDetails(details: Detail[]): string {
  const rows = details.map(({ label, value }) => `
    <tr>
      <th scope="row" width="36%" align="left" valign="top"
        style="padding:4px 10px 4px 0; color:#52625e; font-weight:normal;">${escapeHtml(label)}</th>
      <td valign="top" style="padding:4px 0; overflow-wrap:anywhere; word-break:break-word;">${escapeHtml(value)}</td>
    </tr>`).join("");

  return `<table width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">${rows}</table>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}
