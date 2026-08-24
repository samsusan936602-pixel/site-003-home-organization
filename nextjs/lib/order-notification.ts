import type Stripe from 'stripe';

const supportEmail = 'support@ramireztrade.com';

function escapeHtml(value: string | null | undefined) {
  return (value ?? 'Not provided').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character] ?? character);
}

function formatCurrency(cents: number | null | undefined) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((cents ?? 0) / 100);
}

function formatAddress(address: Stripe.Address | null | undefined) {
  if (!address) return 'Not provided';
  return [address.line1, address.line2, [address.city, address.state, address.postal_code].filter(Boolean).join(' '), address.country]
    .filter(Boolean)
    .map(escapeHtml)
    .join('<br>');
}

export async function sendOrderNotification(stripe: Stripe, session: Stripe.Checkout.Session) {
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) throw new Error('Order email is not configured.');

  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
  const rows = lineItems.data.map((lineItem) => `<tr><td style="padding:6px 12px 6px 0">${escapeHtml(lineItem.description)}</td><td style="padding:6px 12px">${lineItem.quantity ?? 0}</td><td style="padding:6px 0;text-align:right">${formatCurrency(lineItem.amount_total)}</td></tr>`).join('');
  const shipping = session.collected_information?.shipping_details;
  const customer = session.customer_details;
  const subject = `Paid order ${session.id}`;
  const htmlContent = `<h2>New paid order</h2><p><strong>Stripe Checkout Session:</strong> ${escapeHtml(session.id)}</p><p><strong>Customer:</strong> ${escapeHtml(customer?.name)}<br><strong>Email:</strong> ${escapeHtml(customer?.email)}<br><strong>Phone:</strong> ${escapeHtml(customer?.phone)}</p><p><strong>Shipping recipient:</strong> ${escapeHtml(shipping?.name ?? customer?.name)}<br><strong>Shipping address:</strong><br>${formatAddress(shipping?.address ?? customer?.address)}</p><table style="border-collapse:collapse;width:100%"><thead><tr><th style="text-align:left">Item</th><th style="text-align:left">Qty</th><th style="text-align:right">Total</th></tr></thead><tbody>${rows}</tbody></table><p><strong>Shipping:</strong> ${formatCurrency(session.shipping_cost?.amount_total)}<br><strong>Tax:</strong> ${formatCurrency(session.total_details?.amount_tax)}<br><strong>Paid total:</strong> ${formatCurrency(session.amount_total)}</p><p>Fulfill manually after confirming availability and shipment details.</p>`;

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': brevoApiKey, 'content-type': 'application/json' },
    body: JSON.stringify({ sender: { email: supportEmail, name: 'RAMIREZ TRADE LLC' }, to: [{ email: supportEmail }], subject, htmlContent }),
  });
  if (!response.ok) throw new Error('Order notification delivery failed.');
}
