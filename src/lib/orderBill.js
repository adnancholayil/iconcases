import { formatPrice } from '@/lib/format';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanTenDigits(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function formatDateFull(val) {
  if (!val) return '-';
  return new Date(val).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateShort(val) {
  if (!val) return '-';
  return new Date(val).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Crisp decorative barcode SVG generated deterministically from the Order ID
function buildBarcodeSvg(code = 'ICON') {
  const str = String(code || 'ICON');
  let x = 2;
  const bars = [];
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    for (let b = 0; b < 5; b += 1) {
      const w = ((ch >> b) & 1) === 1 ? 2.4 : 1.1;
      if (b % 2 === 0 || ((ch >> (b + 1)) & 1) === 1) {
        bars.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="32" fill="#000"/>`);
      }
      x += w + 1.3;
    }
    x += 1.6;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(x + 2)} 32" style="width:100%;max-width:210px;height:32px;display:block;margin:4px auto 0;">${bars.join('')}</svg>`;
}

function buildThermalHtml(order, widthMm = 80) {
  const addr = order.shippingAddress || {};
  const isCod =
    order.paymentGateway === 'cod' ||
    String(order.paymentMethod || '').toLowerCase().includes('cash');
  const isPaid = order.paymentStatus === 'Paid';
  const totalQty = (order.items || []).reduce((s, it) => s + (it.quantity || 1), 0);
  const compact = Number(widthMm) <= 58;
  const fontSize = compact ? '9.5px' : '11px';

  const itemRows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:3px 0;vertical-align:top;">
          <div style="font-weight:700;">${escapeHtml(item.name)}</div>
          <div style="font-size:${compact ? '8px' : '9.5px'};color:#222;">
            ${escapeHtml(item.deviceModel || '')}${item.colorName ? ` · ${escapeHtml(item.colorName)}` : ''}
          </div>
        </td>
        <td style="padding:3px 4px;text-align:center;vertical-align:top;white-space:nowrap;">${item.quantity}</td>
        <td style="padding:3px 0;text-align:right;vertical-align:top;white-space:nowrap;font-weight:700;">${escapeHtml(formatPrice(item.price * item.quantity))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Thermal Bill - ${escapeHtml(order.orderNumber)}</title>
  <style>
    @page { size: ${compact ? '58mm' : '80mm'} auto; margin: 2.5mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0 auto;
      width: ${compact ? '52mm' : '74mm'};
      font-family: 'Courier New', ui-monospace, Menlo, monospace;
      font-size: ${fontSize};
      line-height: 1.35;
      color: #000;
      background: #fff;
    }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
    .hr-solid { border: 0; border-top: 1.5px solid #000; margin: 6px 0; }
    .badge {
      border: 2px solid #000;
      text-align: center;
      padding: 4px 6px;
      margin: 6px 0;
      font-size: ${compact ? '11px' : '13px'};
      font-weight: 900;
      letter-spacing: 0.04em;
    }
    table { width: 100%; border-collapse: collapse; }
    .row { display: flex; justify-content: space-between; gap: 6px; margin: 2px 0; }
  </style>
</head>
<body>
  <div class="center">
    <div style="font-size:${compact ? '18px' : '22px'};font-weight:900;font-family:Georgia,serif;letter-spacing:-0.02em;">icon</div>
    <div style="font-size:${compact ? '8px' : '9px'};letter-spacing:0.14em;text-transform:uppercase;">Carry Studio · India</div>
    <div style="font-size:${compact ? '8px' : '9px'};margin-top:2px;">+91 7448739202 · iconcasesindia@gmail.com</div>
  </div>

  <hr class="hr-solid" />

  <div class="row"><span class="bold">ORDER:</span><span class="bold">${escapeHtml(order.orderNumber)}</span></div>
  <div class="row"><span>DATE:</span><span>${escapeHtml(formatDateShort(order.createdAt))}</span></div>
  <div class="row"><span>STATUS:</span><span class="bold">${escapeHtml(order.status)}</span></div>
  ${order.tracking?.courier ? `<div class="row"><span>COURIER:</span><span class="bold">${escapeHtml(order.tracking.courier)}</span></div>` : ''}
  ${order.tracking?.trackingId ? `<div class="row"><span>AWB:</span><span class="bold">${escapeHtml(order.tracking.trackingId)}</span></div>` : ''}

  ${buildBarcodeSvg(order.orderNumber)}

  <div class="badge">
    ${isPaid ? `PREPAID · PAID` : isCod ? `COD · COLLECT ${escapeHtml(formatPrice(order.totalPrice))}` : `PENDING · ${escapeHtml(formatPrice(order.totalPrice))}`}
  </div>

  <hr class="hr" />

  <div style="font-size:${compact ? '8.5px' : '9.5px'};font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Ship To:</div>
  <div style="font-size:${compact ? '10.5px' : '12px'};font-weight:900;margin-top:1px;">${escapeHtml(addr.fullName || 'Customer')}</div>
  <div style="font-weight:700;">PH: ${escapeHtml(addr.phone || '-')}</div>
  <div>${escapeHtml(addr.address || '')}${addr.landmark ? `, ${escapeHtml(addr.landmark)}` : ''}</div>
  <div>${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')}</div>
  <div style="font-size:${compact ? '11px' : '13px'};font-weight:900;margin-top:2px;">PIN: ${escapeHtml(addr.postalCode || '-')}</div>

  <hr class="hr" />

  <table>
    <thead>
      <tr style="border-bottom:1px solid #000;">
        <th style="text-align:left;padding-bottom:2px;">ITEM</th>
        <th style="text-align:center;padding-bottom:2px;">QTY</th>
        <th style="text-align:right;padding-bottom:2px;">AMT</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <hr class="hr" />

  <div class="row"><span>Items (${totalQty}) Subtotal</span><span>${escapeHtml(formatPrice(order.subtotal))}</span></div>
  ${order.discountAmount > 0 ? `<div class="row"><span>Discount (${escapeHtml(order.discountCode || '')})</span><span>-${escapeHtml(formatPrice(order.discountAmount))}</span></div>` : ''}
  <div class="row"><span>Shipping</span><span>${order.shippingPrice === 0 ? 'FREE' : escapeHtml(formatPrice(order.shippingPrice))}</span></div>
  ${order.codFee > 0 ? `<div class="row"><span>COD Handling Fee</span><span>+${escapeHtml(formatPrice(order.codFee))}</span></div>` : ''}

  <hr class="hr-solid" />

  <div class="row" style="font-size:${compact ? '12px' : '14px'};font-weight:900;">
    <span>TOTAL</span>
    <span>${escapeHtml(formatPrice(order.totalPrice))}</span>
  </div>
  <div class="center" style="font-size:${compact ? '8px' : '8.5px'};margin-top:2px;">Inclusive of all taxes (GST)</div>

  <hr class="hr" />

  <div class="center" style="font-size:${compact ? '8px' : '9px'};line-height:1.4;">
    <div>Thank you for carrying Icon.</div>
    <div style="font-weight:700;margin-top:2px;">IF UNDELIVERED, RETURN TO:</div>
    <div>Icon Cases · +91 7448739202 · iconcasesindia@gmail.com</div>
  </div>
</body>
</html>`;
}

function buildA4Html(order) {
  const addr = order.shippingAddress || {};
  const isPaid = order.paymentStatus === 'Paid';
  const totalQty = (order.items || []).reduce((s, it) => s + (it.quantity || 1), 0);

  const itemRows = (order.items || [])
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:12px 10px;border-bottom:1px solid #e6ebe4;color:#5d665c;">${idx + 1}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e6ebe4;">
          <div style="font-weight:600;color:#111311;">${escapeHtml(item.name)}</div>
          <div style="font-size:11px;color:#646d63;margin-top:2px;">
            ${escapeHtml(item.deviceModel || 'Standard')}${item.colorName ? ` · Color: ${escapeHtml(item.colorName)}` : ''}
          </div>
        </td>
        <td style="padding:12px 10px;border-bottom:1px solid #e6ebe4;text-align:center;">${item.quantity}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e6ebe4;text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(formatPrice(item.price))}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e6ebe4;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;">${escapeHtml(formatPrice(item.price * item.quantity))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Icon Invoice - ${escapeHtml(order.orderNumber)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px;
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
      color: #111311;
      background: #fff;
      font-size: 13px;
      line-height: 1.5;
    }
    .sheet { max-width: 780px; margin: 0 auto; }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 22px;
      border-bottom: 2px solid #123123;
    }
    .brand { font-family: Georgia, serif; font-size: 40px; line-height: 1; color: #123123; letter-spacing: -0.02em; }
    .eyebrow { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #5d665c; margin-top: 6px; font-weight: 600; }
    .meta { text-align: right; }
    .inv-title { font-family: Georgia, serif; font-size: 26px; color: #123123; margin: 0 0 6px; }
    .pill {
      display: inline-block;
      padding: 3px 11px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      background: ${isPaid ? '#e7f991' : '#fef3c7'};
      color: ${isPaid ? '#123123' : '#92400e'};
      margin-top: 6px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 20px;
      margin: 22px 0;
    }
    .box {
      background: #f6f8f5;
      border: 1px solid #e2e7df;
      border-radius: 12px;
      padding: 14px 16px;
    }
    .box h3 {
      margin: 0 0 6px;
      font-size: 10px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #123123;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    thead th {
      background: #123123;
      color: #fff;
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 10px;
      text-align: left;
    }
    .totals {
      margin-top: 18px;
      margin-left: auto;
      width: 300px;
      border: 1px solid #e2e7df;
      border-radius: 12px;
      padding: 14px 16px;
      background: #fafbf9;
    }
    .trow { display: flex; justify-content: space-between; margin: 5px 0; font-size: 12.5px; }
    .tgrand {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1.5px solid #123123;
      font-size: 16px;
      font-weight: 700;
      color: #123123;
    }
    .footer {
      margin-top: 34px;
      padding-top: 14px;
      border-top: 1px solid #e2e7df;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 11px;
      color: #646d63;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">icon</div>
        <div class="eyebrow">Precision Mobile Carry &amp; Accessories</div>
        <div style="font-size:11.5px;color:#555e55;margin-top:6px;">+91 7448739202 · iconcasesindia@gmail.com · @iconcases.in</div>
      </div>
      <div class="meta">
        <div class="inv-title">Tax Invoice</div>
        <div><strong>Order / Invoice:</strong> <span style="font-family:monospace;">${escapeHtml(order.orderNumber)}</span></div>
        <div><strong>Date:</strong> ${escapeHtml(formatDateFull(order.createdAt))}</div>
        <div><strong>Stage:</strong> ${escapeHtml(order.status)}</div>
        <span class="pill">${escapeHtml(order.paymentStatus || 'Pending')}</span>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h3>Bill To / Ship To</h3>
        <div style="font-size:14.5px;font-weight:700;color:#111311;">${escapeHtml(addr.fullName || 'Customer')}</div>
        <div style="font-family:monospace;font-weight:600;color:#123123;margin:2px 0;">${escapeHtml(addr.phone || '-')}</div>
        ${addr.email ? `<div style="font-size:12px;color:#545d53;">${escapeHtml(addr.email)}</div>` : ''}
        <div style="margin-top:5px;color:#2e362e;">
          ${escapeHtml(addr.address || '')}${addr.landmark ? `, ${escapeHtml(addr.landmark)}` : ''}<br/>
          ${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')} — <strong>${escapeHtml(addr.postalCode || '-')}</strong>
        </div>
      </div>

      <div class="box">
        <h3>Payment &amp; Dispatch</h3>
        <div><strong>Method:</strong> ${escapeHtml(order.paymentMethod || '-')}</div>
        <div><strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus || 'Pending')}</div>
        ${order.paymentReference ? `<div style="font-size:11.5px;font-family:monospace;color:#525b51;margin-top:2px;">Ref: ${escapeHtml(order.paymentReference)}</div>` : ''}
        <hr style="border:0;border-top:1px solid #e2e7df;margin:8px 0;" />
        <div><strong>Courier:</strong> ${escapeHtml(order.tracking?.courier || 'To be assigned')}</div>
        <div><strong>AWB / Tracking ID:</strong> <span style="font-family:monospace;">${escapeHtml(order.tracking?.trackingId || '-')}</span></div>
        ${order.tracking?.estimatedDelivery ? `<div><strong>Est. Delivery:</strong> ${escapeHtml(formatDateShort(order.tracking.estimatedDelivery))}</div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th>Item &amp; Specification</th>
          <th style="width:65px;text-align:center;">Qty</th>
          <th style="width:110px;text-align:right;">Unit Price</th>
          <th style="width:115px;text-align:right;">Line Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div class="totals">
      <div class="trow"><span>Subtotal (${totalQty} ${totalQty === 1 ? 'item' : 'items'})</span><span>${escapeHtml(formatPrice(order.subtotal))}</span></div>
      ${order.discountAmount > 0 ? `<div class="trow" style="color:#123123;font-weight:600;"><span>Discount (${escapeHtml(order.discountCode || '')})</span><span>−${escapeHtml(formatPrice(order.discountAmount))}</span></div>` : ''}
      <div class="trow"><span>Shipping</span><span>${order.shippingPrice === 0 ? 'Free' : escapeHtml(formatPrice(order.shippingPrice))}</span></div>
      ${order.codFee > 0 ? `<div class="trow"><span>COD Handling Fee</span><span>+${escapeHtml(formatPrice(order.codFee))}</span></div>` : ''}
      <div class="trow" style="color:#6d766c;"><span>Taxes (GST)</span><span>Included</span></div>
      <div class="tgrand"><span>Grand Total</span><span>${escapeHtml(formatPrice(order.totalPrice))}</span></div>
    </div>

    <div class="footer">
      <div>
        <div style="font-weight:600;color:#111311;">Thank you for your order.</div>
        <div>This is a computer-generated digital invoice from Icon Studio.</div>
        <div>Track your shipment anytime with your mobile number at /track.</div>
      </div>
      <div style="text-align:right;">
        <div style="font-family:Georgia,serif;font-size:20px;color:#123123;">icon</div>
        <div>Authorized Signatory</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// Prints cleanly through a hidden iframe so popup blockers never interrupt printing
function printHtmlDocument(html) {
  if (typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  // Fallback if onload doesn't re-fire for src/write in some browsers
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // Ignore duplicate print trigger
    }
  }, 220);
}

export function printThermalBill(order, widthMm = 80) {
  printHtmlDocument(buildThermalHtml(order, widthMm));
}

export function printA4Invoice(order) {
  printHtmlDocument(buildA4Html(order));
}

export function downloadDigitalBill(order) {
  if (typeof document === 'undefined') return;
  const html = buildA4Html(order);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Icon-Invoice-${order.orderNumber}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildDigitalBillText(order) {
  const addr = order.shippingAddress || {};
  const lines = [
    `*ICON STUDIO — DIGITAL BILL*`,
    `Order ID: ${order.orderNumber}`,
    `Date: ${formatDateShort(order.createdAt)}`,
    `Status: ${order.status}`,
    ``,
    `*Customer:* ${addr.fullName || 'Customer'}`,
    `Phone: ${addr.phone || '-'}`,
    `Address: ${[addr.address, addr.landmark, addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ')}`,
    ``,
    `*Items:*`,
    ...(order.items || []).map(
      (it) =>
        `• ${it.name} (${it.deviceModel || 'Standard'}${it.colorName ? ` · ${it.colorName}` : ''}) ×${it.quantity} — ${formatPrice(it.price * it.quantity)}`
    ),
    ``,
    `Subtotal: ${formatPrice(order.subtotal)}`,
    ...(order.discountAmount > 0 ? [`Discount (${order.discountCode || ''}): -${formatPrice(order.discountAmount)}`] : []),
    `Shipping: ${order.shippingPrice === 0 ? 'Free' : formatPrice(order.shippingPrice)}`,
    ...(order.codFee > 0 ? [`COD Fee: +${formatPrice(order.codFee)}`] : []),
    `*Total: ${formatPrice(order.totalPrice)}* (${order.paymentStatus || 'Pending'} · ${order.paymentMethod || ''})`,
  ];

  if (order.tracking?.courier || order.tracking?.trackingId) {
    lines.push(``);
    lines.push(
      `Dispatch: ${[order.tracking.courier, order.tracking.trackingId ? `AWB ${order.tracking.trackingId}` : ''].filter(Boolean).join(' · ')}`
    );
  }

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://iconcases-rnxb.vercel.app';
  lines.push(``);
  lines.push(`Track live: ${origin}/track`);
  return lines.join('\n');
}

export function buildWhatsAppBillUrl(order) {
  const phone = cleanTenDigits(order.shippingAddress?.phone);
  const text = encodeURIComponent(buildDigitalBillText(order));
  return phone ? `https://wa.me/91${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function exportOrdersCsv(orders = []) {
  if (typeof document === 'undefined') return;
  const headers = [
    'Order ID',
    'Date',
    'Status',
    'Payment Method',
    'Payment Status',
    'Customer Name',
    'Phone',
    'Email',
    'Address',
    'City',
    'State',
    'Pincode',
    'Items',
    'Subtotal',
    'Discount',
    'Shipping',
    'COD Fee',
    'Total',
    'Courier',
    'AWB / Tracking ID',
  ];

  const q = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = orders.map((o) => {
    const a = o.shippingAddress || {};
    const itemsStr = (o.items || [])
      .map(
        (i) =>
          `${i.name} (${i.deviceModel || ''}${i.colorName ? `/${i.colorName}` : ''}) x${i.quantity}`
      )
      .join(' | ');
    return [
      o.orderNumber,
      formatDateFull(o.createdAt),
      o.status,
      o.paymentMethod,
      o.paymentStatus,
      a.fullName,
      a.phone,
      a.email,
      [a.address, a.landmark].filter(Boolean).join(', '),
      a.city,
      a.state,
      a.postalCode,
      itemsStr,
      o.subtotal,
      o.discountAmount || 0,
      o.shippingPrice || 0,
      o.codFee || 0,
      o.totalPrice,
      o.tracking?.courier || '',
      o.tracking?.trackingId || '',
    ]
      .map(q)
      .join(',');
  });

  const csv = [headers.map(q).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `icon-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
