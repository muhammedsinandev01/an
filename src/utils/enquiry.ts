/**
 * Enquiry form logic: validation, message formatting and delivery.
 *
 * Delivery strategy
 *  1. If VITE_ENQUIRY_ENDPOINT is set, the enquiry is POSTed there as JSON
 *     (plug in your CRM / Google Apps Script / serverless function).
 *  2. WhatsApp is always offered with every detail pre-filled, so the
 *     enquiry can be sent even when no backend exists.
 */
import { whatsappUrl } from './whatsapp';

export const PRODUCT_OPTIONS = ['Interlock Pavers', 'Exterior Tiles', 'Not Sure'] as const;
export type Product = (typeof PRODUCT_OPTIONS)[number];

export interface EnquiryData {
  name: string;
  mobile: string;
  location: string;
  product: Product | '';
  reference?: string;
}

export type EnquiryErrors = Partial<Record<keyof EnquiryData, string>>;

/** Normalise an Indian mobile number to 10 digits, or return null if invalid. */
export function normaliseIndianMobile(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.startsWith('0091')) digits = digits.slice(4);
  else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function validateEnquiry(d: EnquiryData): EnquiryErrors {
  const e: EnquiryErrors = {};
  const name = d.name.trim();
  if (!name) e.name = 'Please enter your full name.';
  else if (name.length < 2 || !/[A-Za-zഀ-ൿ]/.test(name)) e.name = 'Please enter a valid name.';

  if (!d.mobile.trim()) e.mobile = 'Please enter your mobile number.';
  else if (!normaliseIndianMobile(d.mobile))
    e.mobile = 'Enter a valid 10-digit Indian mobile number (starting with 6, 7, 8 or 9).';

  if (!d.location.trim()) e.location = 'Please tell us your location (area / town).';
  else if (d.location.trim().length < 2) e.location = 'Please enter a valid location.';

  if (!d.product) e.product = 'Please choose the product you need.';
  return e;
}

export function formatEnquiryMessage(d: EnquiryData): string {
  const mobile = normaliseIndianMobile(d.mobile) ?? d.mobile.trim();
  const lines = [
    'Hello AN Industries, I would like a quotation.',
    '',
    `• Name: ${d.name.trim()}`,
    `• Mobile: +91 ${mobile}`,
    `• Location: ${d.location.trim()}`,
    `• Product required: ${d.product}`,
  ];
  if (d.reference) lines.push(`• Design / project reference: ${d.reference}`);
  lines.push('', 'Sent from the AN Industries website enquiry form.');
  return lines.join('\n');
}

export const enquiryWhatsappUrl = (d: EnquiryData) => whatsappUrl(formatEnquiryMessage(d));

/** POST to the configured endpoint. Resolves true on 2xx. */
export async function postEnquiry(endpoint: string, d: EnquiryData, signal?: AbortSignal): Promise<boolean> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...d,
      mobile: normaliseIndianMobile(d.mobile),
      source: 'website',
      submittedAt: new Date().toISOString(),
    }),
    signal,
  });
  return res.ok;
}

export const ENQUIRY_ENDPOINT: string = import.meta.env.VITE_ENQUIRY_ENDPOINT ?? '';
