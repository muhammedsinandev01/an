import { AnimatePresence, m } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useEnquiry } from '../hooks/useEnquiry';
import {
  ENQUIRY_ENDPOINT,
  PRODUCT_OPTIONS,
  enquiryWhatsappUrl,
  postEnquiry,
  validateEnquiry,
  type EnquiryData,
  type EnquiryErrors,
} from '../utils/enquiry';
import { WhatsAppIcon } from './icons';
import { Arrow, btnClass } from './ui';

type Status = 'idle' | 'submitting' | 'done';

const fieldBase =
  'block w-full rounded-[3px] border bg-white px-4 py-3.5 text-base text-ink placeholder:text-stone/80 transition-colors outline-none focus:border-ink focus:ring-0';

export function EnquiryForm() {
  const { product, setProduct, reference, clearReference } = useEnquiry();
  const [data, setData] = useState({ name: '', mobile: '', location: '' });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<{ url: string; opened: boolean; saved: boolean | null }>({
    url: '',
    opened: false,
    saved: null,
  });
  const lock = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const full: EnquiryData = { ...data, product, reference };

  // live re-validation of fields already touched
  useEffect(() => {
    if (Object.keys(touched).length === 0) return;
    const e = validateEnquiry({ ...data, product, reference });
    setErrors((prev) => {
      const next: EnquiryErrors = {};
      (Object.keys(e) as (keyof EnquiryData)[]).forEach((k) => touched[k] && (next[k] = e[k]));
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
  }, [data, product, reference, touched]);

  useEffect(() => {
    if (status === 'done') successRef.current?.focus();
  }, [status]);

  const set = (k: keyof typeof data) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (lock.current) return; // prevent double submission
    const errs = validateEnquiry(full);
    setTouched({ name: true, mobile: true, location: true, product: true });
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    lock.current = true;
    setStatus('submitting');
    const url = enquiryWhatsappUrl(full);

    if (!ENQUIRY_ENDPOINT) {
      // WhatsApp delivery — open synchronously inside the click so pop-up blockers allow it.
      // ('noopener' in the features string would make window.open return null, so clear opener manually)
      const win = window.open(url, '_blank');
      if (win) win.opener = null;
      setResult({ url, opened: !!win, saved: null });
      setStatus('done');
      return;
    }

    let saved = false;
    try {
      const ctrl = new AbortController();
      const t = window.setTimeout(() => ctrl.abort(), 12000);
      saved = await postEnquiry(ENQUIRY_ENDPOINT, full, ctrl.signal);
      window.clearTimeout(t);
    } catch {
      saved = false;
    }
    setResult({ url, opened: false, saved });
    setStatus('done');
  }

  function reset() {
    setData({ name: '', mobile: '', location: '' });
    setProduct('');
    clearReference();
    setErrors({});
    setTouched({});
    setStatus('idle');
    lock.current = false;
  }

  const err = (k: keyof EnquiryData) =>
    errors[k] ? (
      <p id={`enq-${k}-err`} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-crimson" role="alert">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {errors[k]}
      </p>
    ) : null;

  const borderFor = (k: keyof EnquiryData) => (errors[k] ? 'border-crimson' : 'border-charcoal/15 hover:border-charcoal/35');

  return (
    <div id="enquiry-form" className="relative scroll-mt-28 bg-paper p-6 text-charcoal sm:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {status !== 'done' ? (
          <m.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            aria-label="Request a quotation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-6"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="wide text-2xl font-bold tracking-[-0.025em] text-ink">Request a quotation</h3>
              <span className="label text-[0.62rem] text-stone-dark">All fields required</span>
            </div>

            {reference && (
              <div className="flex items-start justify-between gap-3 border border-crimson/25 bg-crimson/[0.04] px-4 py-3 text-sm">
                <p>
                  <span className="label block text-[0.62rem] text-crimson">Enquiring about</span>
                  <span className="mt-1 block font-medium text-ink">{reference}</span>
                </p>
                <button
                  type="button"
                  onClick={clearReference}
                  className="grid size-8 shrink-0 place-items-center text-stone-dark hover:text-ink"
                  aria-label="Remove design reference"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}

            <div>
              <label htmlFor="enq-name" className="mb-2 block text-sm font-semibold text-charcoal">
                Full Name
              </label>
              <input
                id="enq-name"
                data-field="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={data.name}
                onChange={set('name')}
                onBlur={blur('name')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'enq-name-err' : undefined}
                className={`${fieldBase} ${borderFor('name')}`}
                placeholder="Your name"
                maxLength={80}
              />
              {err('name')}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-mobile" className="mb-2 block text-sm font-semibold text-charcoal">
                  Mobile Number
                </label>
                <div className={`flex rounded-[3px] border bg-white transition-colors focus-within:border-ink ${borderFor('mobile')}`}>
                  <span className="flex items-center border-r border-charcoal/10 px-3.5 text-base font-medium text-stone-dark select-none">
                    +91
                  </span>
                  <input
                    id="enq-mobile"
                    data-field="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    required
                    value={data.mobile}
                    onChange={set('mobile')}
                    onBlur={blur('mobile')}
                    aria-invalid={!!errors.mobile}
                    aria-describedby={errors.mobile ? 'enq-mobile-err' : 'enq-mobile-hint'}
                    className="block w-full bg-transparent px-4 py-3.5 text-base text-ink outline-none placeholder:text-stone/80"
                    placeholder="98765 43210"
                    maxLength={16}
                  />
                </div>
                {errors.mobile ? (
                  err('mobile')
                ) : (
                  <p id="enq-mobile-hint" className="mt-2 text-xs text-stone-dark">
                    10-digit mobile number
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="enq-location" className="mb-2 block text-sm font-semibold text-charcoal">
                  Location
                </label>
                <input
                  id="enq-location"
                  data-field="location"
                  name="location"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={data.location}
                  onChange={set('location')}
                  onBlur={blur('location')}
                  aria-invalid={!!errors.location}
                  aria-describedby={errors.location ? 'enq-location-err' : undefined}
                  className={`${fieldBase} ${borderFor('location')}`}
                  placeholder="e.g. Neyyattinkara"
                  maxLength={80}
                />
                {err('location')}
              </div>
            </div>

            <fieldset aria-describedby={errors.product ? 'enq-product-err' : undefined}>
              <legend className="mb-2 block text-sm font-semibold text-charcoal">Product Required</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {PRODUCT_OPTIONS.map((opt, i) => (
                  <label
                    key={opt}
                    className={`group relative flex cursor-pointer items-center gap-3 rounded-[3px] border bg-white px-4 py-3.5 text-[0.95rem] font-medium transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-crimson ${
                      errors.product ? 'border-crimson' : 'border-charcoal/15 hover:border-charcoal/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="product"
                      value={opt}
                      data-field={i === 0 ? 'product' : undefined}
                      checked={product === opt}
                      onChange={() => {
                        setProduct(opt);
                        setTouched((t) => ({ ...t, product: true }));
                      }}
                      className="peer sr-only"
                      required
                    />
                    <span
                      aria-hidden="true"
                      className="grid size-4 shrink-0 place-items-center rounded-full border border-current opacity-60 peer-checked:opacity-100"
                    >
                      <span className="size-2 scale-0 rounded-full bg-current transition-transform group-has-[:checked]:scale-100" />
                    </span>
                    {opt}
                  </label>
                ))}
              </div>
              {err('product')}
            </fieldset>

            <div className="grid gap-3 pt-2">
              <button type="submit" disabled={status === 'submitting'} className={btnClass('primary', 'w-full min-h-14 text-base')}>
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  <>
                    Get a Quote <Arrow />
                  </>
                )}
              </button>
              <p className="text-center text-xs leading-relaxed text-stone-dark">
                {ENQUIRY_ENDPOINT
                  ? 'Your details are sent to AN Industries only to prepare your quotation.'
                  : 'Your enquiry opens in WhatsApp with these details filled in — just press send.'}{' '}
                <a href="/privacy-policy.html" className="underline underline-offset-2 hover:text-ink">
                  Privacy Policy
                </a>
              </p>
            </div>
          </m.form>
        ) : (
          <m.div
            key="done"
            ref={successRef}
            tabIndex={-1}
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex min-h-[26rem] flex-col justify-center outline-none"
          >
            <CheckCircle2 className="size-12 text-wa" strokeWidth={1.5} aria-hidden="true" />
            {result.saved === false ? (
              <>
                <h3 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-ink">Almost there</h3>
                <p className="mt-3 max-w-md text-pretty text-lg text-stone-dark">
                  We couldn’t send the form just now. Please send the same details on WhatsApp — they’re already filled in.
                </p>
              </>
            ) : result.saved ? (
              <>
                <h3 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-ink">Thank you, enquiry received</h3>
                <p className="mt-3 max-w-md text-pretty text-lg text-stone-dark">
                  We’ll contact you on +91 {data.mobile.replace(/\D/g, '').slice(-10)} with your quotation. For a faster
                  reply, you can also message us on WhatsApp.
                </p>
              </>
            ) : (
              <>
                <h3 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-ink">Your enquiry is ready</h3>
                <p className="mt-3 max-w-md text-pretty text-lg text-stone-dark">
                  {result.opened
                    ? 'WhatsApp has opened with your details filled in. Press send in WhatsApp to reach us.'
                    : 'Tap the button below to open WhatsApp with your details filled in, then press send.'}
                </p>
              </>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={result.url} target="_blank" rel="noopener noreferrer" className={btnClass('whatsapp')}>
                <WhatsAppIcon /> {result.opened ? 'Open WhatsApp again' : 'Send on WhatsApp'}
              </a>
              <button type="button" onClick={reset} className={btnClass('outline-dark')}>
                New enquiry
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
