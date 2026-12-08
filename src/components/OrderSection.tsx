import { useState, type SubmitEvent } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { menuItems } from '../data/menuItems';

const email = 'scripturesnacksofvb@gmail.com';
const maxQuantity = 99;
const fieldClass = 'rounded-xl border border-[#d9b8d7] bg-white px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82558a]';

function cleanLine(value: string) {
  return value
    .normalize('NFC')
    .replace(/\p{Bidi_Control}/gu, '')
    .replace(/[\p{Cc}\s]+/gu, ' ')
    .trim();
}

export default function OrderSection() {
  const [status, setStatus] = useState<'idle' | 'empty' | 'invalid-name' | 'sending' | 'sent' | 'failed'>('idle');

  async function submitOrder(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const customerName = cleanLine(String(fields.get('name') ?? ''));
    if (!customerName) {
      setStatus('invalid-name');
      form.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
      return;
    }

    const items = menuItems.flatMap(({ name, price }, index) => {
      const quantity = Number(fields.get(`quantity-${index}`));
      return Number.isInteger(quantity) && quantity > 0 && quantity <= maxQuantity
        ? [`${quantity} × ${name}${price ? ` (${price})` : ''}`]
        : [];
    });

    if (items.length === 0) {
      setStatus('empty');
      return;
    }

    // Keep customer text separate from Netlify's subject template variables.
    const subjectName = customerName.replaceAll('%{', '% {');
    const body = new URLSearchParams({
      'form-name': 'order-request',
      website: String(fields.get('website') ?? ''),
      name: customerName,
      email: String(fields.get('email') ?? '').trim(),
      phone: cleanLine(String(fields.get('phone') ?? '')),
      notes: String(fields.get('notes') ?? '').split(/\r\n?|\n|\u2028|\u2029/).map(cleanLine).join('\n').trim(),
      items: items.join('\n'),
      subject: `Order Request #%{submissionId} - ${subjectName}`,
    });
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
          <p className="mt-5 text-[#6d5950]">Choose your snacks and Scripture Snacks will email you to confirm availability and order details.</p>
        </header>

        <form name="order-request" method="POST" action="/order-form.html" onSubmit={submitOrder} className="rounded-3xl border border-[#edb5c6] bg-white p-5 shadow-sm sm:p-8">
          <input type="hidden" name="form-name" value="order-request" />
          <div hidden>
            <label>Leave this field blank <input name="website" /></label>
          </div>

          <fieldset disabled={status === 'sending'} className="min-w-0">
            <legend className="font-serif text-2xl">Order items</legend>
            <p id="quantity-help" className="mt-1 text-sm text-[#6d5950]">Enter how many of each listed pack, loaf, or item you’d like, up to {maxQuantity} per item.</p>
            <div className="mt-3 divide-y divide-[#f0e3df]">
              {menuItems.map(({ name, price }, index) => (
                <div key={name} className="flex items-center justify-between gap-3 py-2">
                  <label htmlFor={`quantity-${index}`}>
                    <span className="block font-medium">{name}</span>
                    {price && <span className="block text-sm text-[#6d5950]">{price}</span>}
                    <span className="sr-only"> quantity</span>
                  </label>
                  <div className="relative shrink-0">
                    <input
                      id={`quantity-${index}`}
                      name={`quantity-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{1,2}"
                      placeholder="0"
                      aria-describedby="quantity-help"
                      onChange={event => {
                        const input = event.currentTarget;
                        const digits = input.value.replace(/[^0-9]/g, '').replace(/^0+(?=[0-9])/, '');
                        const quantity = Number(digits) > maxQuantity ? String(maxQuantity) : digits;
                        if (input.value !== quantity) input.value = quantity;
                      }}
                      className={`${fieldClass} h-14 w-20 pr-9`}
                    />
                    <div className="absolute inset-y-1 right-1 flex flex-col">
                      {[
                        { direction: 'Increase', step: 1, Icon: ChevronUp },
                        { direction: 'Decrease', step: -1, Icon: ChevronDown },
                      ].map(({ direction, step, Icon }) => (
                        <button
                          key={direction}
                          type="button"
                          aria-label={`${direction} ${name} quantity`}
                          aria-controls={`quantity-${index}`}
                          onClick={event => {
                            const input = event.currentTarget.form?.elements.namedItem(`quantity-${index}`);
                            if (!(input instanceof HTMLInputElement)) return;
                            input.value = String(Math.min(maxQuantity, Math.max(0, Number(input.value) + step)));
                          }}
                          className="flex h-6 w-7 items-center justify-center rounded-sm text-[#82558a] hover:bg-[#f8d7e3] focus-visible:outline-2 focus-visible:outline-[#82558a]"
                        >
                          <Icon size={16} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium">
                Name
                <input name="name" autoComplete="name" required maxLength={100} className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Phone number (optional)
                <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium sm:col-span-2">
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
            {status === 'invalid-name' && <p className="mt-3 text-red-800">Enter your name.</p>}
            {status === 'failed' && <p className="mt-3 text-red-800">Your request couldn’t be sent. Try again or email Katie using the link below.</p>}
            {status === 'sent' && <p className="mt-3 text-[#49352e]">Thanks! Your request was sent. Scripture Snacks will follow up by email.</p>}
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-[#6d5950]">
          Questions?{' '}
          <a href={`mailto:${email}`} className="font-medium text-[#82558a] underline">Email Scripture Snacks</a>{' '}
          or{' '}
          <a href="https://www.instagram.com/scripturesnacksofvb/" className="font-medium text-[#82558a] underline">send us a message on Instagram</a>.
        </p>
      </div>
    </section>
  );
}
