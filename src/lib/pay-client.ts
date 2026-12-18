export interface PayResult {
  ok: true;
  mode: 'razorpay' | 'local';
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

let rzPromise: Promise<void> | null = null;
function loadRazorpay(): Promise<void> {
  if (rzPromise) return rzPromise;
  rzPromise = new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve();
    s.onerror = () => {
      rzPromise = null;
      reject(new Error('Could not load the payment window. Check your connection and try again.'));
    };
    document.head.appendChild(s);
  });
  return rzPromise;
}

export async function startPayment(kind: 'reg' | 'ord' | 'stay', id: string): Promise<PayResult> {
  const createRes = await fetch('/api/payments/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, id }),
  });
  const orderData = await createRes.json();
  if (!orderData.ok) {
    throw new Error(orderData.error || 'Could not start payment.');
  }

  if (orderData.mode === 'local') {
    const confirmPay = window.confirm(
      `Local MongoDB Test Checkout\n\n${orderData.desc}\nAmount: ₹${(orderData.amount / 100).toLocaleString('en-IN')}\n\nRazorpay keys are not set in .env.local. Click OK to mark this payment as PAID locally in MongoDB, or Cancel to pay later.`
    );
    if (!confirmPay) {
      const err = new Error('Payment cancelled.') as Error & { cancelled?: boolean };
      err.cancelled = true;
      throw err;
    }

    const vRes = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind,
        id,
        order: orderData.order,
        payment: 'local_pay_' + Date.now(),
        signature: '',
        mode: 'local',
      }),
    });
    const vData = await vRes.json();
    if (!vData.ok) throw new Error(vData.error || 'Could not verify payment.');
    return { ok: true, mode: 'local' };
  }

  await loadRazorpay();
  return new Promise((resolve, reject) => {
    let paying = false;
    const rz = new window.Razorpay!({
      key: orderData.key,
      amount: orderData.amount,
      currency: 'INR',
      name: 'PROBE 2027',
      description: orderData.desc,
      order_id: orderData.order,
      prefill: { name: orderData.name, email: orderData.email, contact: orderData.phone },
      notes: { id: String(id) },
      theme: { color: '#3253dc' },
      modal: {
        ondismiss: () => {
          if (paying) return;
          const e = new Error('Payment cancelled.') as Error & { cancelled?: boolean };
          e.cancelled = true;
          reject(e);
        },
      },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        paying = true;
        try {
          const vRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind,
              id,
              order: r.razorpay_order_id,
              payment: r.razorpay_payment_id,
              signature: r.razorpay_signature,
              mode: 'razorpay',
            }),
          });
          const vData = await vRes.json();
          if (!vData.ok) throw new Error(vData.error || 'Payment verification failed.');
          resolve({ ok: true, mode: 'razorpay' });
        } catch (err) {
          reject(err);
        }
      },
    });
    rz.open();
  });
}
