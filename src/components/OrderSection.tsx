import { useState, type SubmitEvent } from 'react';
import { menuItems } from '../data/menuItems';

const email = 'scripturesnacksofvb@gmail.com';
const fieldClass = 'rounded-xl border border-[#d9b8d7] bg-white px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82558a]';

export default function OrderSection() {
  const [status, setStatus] = useState<'idle' | 'empty' | 'sending' | 'sent' | 'failed'>('idle');

  async function submitOrder(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const items = menuItems.flatMap(({ name, price }, index) => {
      const quantity = Number(fields.get(`quantity-${index}`));
      fields.delete(`quantity-${index}`);
      return quantity > 0 ? [`${quantity} × ${name}${price ? ` (${price})` : ''}`] : [];
    });

    if (items.length === 0) {
      setStatus('empty');
      return;
    }

    fields.set('items', items.join('\n'));
    const customerName = String(fields.get('name')).trim().replace(/\s+/g, ' ');
    fields.set('subject', `Order Request #%{submissionId} - ${customerName}`);
    const body = new URLSearchParams();
    fields.forEach((value, key) => body.append(key, String(value)));
    setStatus('sending');

    try {
      const response = await fetch('/order-form.html', { method: 'POST', body });
      if (!response.ok) throw new Error('Order request failed');
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <section id="order" aria-labelledby="order-heading" className="scroll-mt-24 bg-[#fffaf4] px-6 py-16 text-[#49352e] sm:py-20">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 text-center">
          <h2 id="order-heading" className="font-serif text-4xl sm:text-5xl">Order</h2>
          <div aria-hidden="true" className="mx-auto mt-5 h-1 w-16 rounded-full bg-light-purple" />
          <p className="mt-5 text-[#6d5950]">Choose your snacks and Katie will email you to confirm availability and order details.</p>
        </header>

        <form name="order-request" method="POST" action="/order-form.html" onSubmit={submitOrder} className="rounded-3xl border border-[#edb5c6] bg-white p-5 shadow-sm sm:p-8">
          <input type="hidden" name="form-name" value="order-request" />
          <div hidden>
            <label>Leave this field blank <input name="website" /></label>
          </div>

          <fieldset disabled={status === 'sending'} className="min-w-0">
            <legend className="font-serif text-2xl">Order items</legend>
            <p id="quantity-help" className="mt-1 text-sm text-[#6d5950]">Enter how many of each listed pack, loaf, or item you’d like.</p>
            <div className="mt-3 divide-y divide-[#f0e3df]">
              {menuItems.map(({ name, price }, index) => (
                <label key={name} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    <span className="block font-medium">{name}</span>
                    {price && <span className="block text-sm text-[#6d5950]">{price}</span>}
                  </span>
                  <span className="sr-only">quantity</span>
                  <input name={`quantity-${index}`} type="number" min="0" step="1" inputMode="numeric" placeholder="0" aria-describedby="quantity-help" className={`${fieldClass} w-20 shrink-0`} />
                </label>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium">
                Name
                <input name="name" autoComplete="name" required maxLength={100} className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Email
                <input name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium sm:col-span-2">
                Order notes (optional)
                <textarea name="notes" rows={3} maxLength={1000} placeholder="Preferred date, chickpea flavor, or other requests" className={fieldClass} />
              </label>
            </div>
          </fieldset>

          <button type="submit" disabled={status === 'sending'} className="mt-6 min-h-12 w-full rounded-full bg-[#82558a] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6b4472] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82558a] disabled:opacity-70 sm:w-auto">
            {status === 'sending' ? 'Sending…' : 'Send order request'}
          </button>
          <div aria-live="polite" className="text-sm font-medium">
            {status === 'empty' && <p className="mt-3 text-red-800">Enter a quantity for at least one item.</p>}
            {status === 'failed' && <p className="mt-3 text-red-800">Your request couldn’t be sent. Try again or email Katie using the link below.</p>}
            {status === 'sent' && <p className="mt-3 text-[#49352e]">Thanks! Your request was sent. Katie will follow up by email.</p>}
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-[#6d5950]">
          Questions?{' '}
          <a href={`mailto:${email}`} className="font-medium text-[#82558a] underline">Email Katie</a>{' '}
          or{' '}
          <a href="https://www.instagram.com/scripturesnacksofvb/" className="font-medium text-[#82558a] underline">message her on Instagram</a>.
        </p>
      </div>
    </section>
  );
}
