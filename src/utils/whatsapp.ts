import { site } from '../config/site';

/** Build a wa.me deep link with a pre-filled, URL-encoded message. */
export function whatsappUrl(message: string = site.whatsappDefaultMessage): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function designEnquiryMessage(ref: string, label: string): string {
  return `Hello AN Industries, I'm interested in this design from your website:\n\n• Design: ${label}\n• Reference: ${ref}\n\nPlease share the rate, available colours and delivery details.`;
}

export function projectEnquiryMessage(ref: string, title: string): string {
  return `Hello AN Industries, I saw this project on your website and would like something similar:\n\n• Project: ${title}\n• Reference: ${ref}\n\nPlease share the design details and a quotation.`;
}

export function productEnquiryMessage(product: string): string {
  return `Hello AN Industries, I'd like to know more about your ${product}. Please share the available designs and pricing.`;
}

export const telUrl = (e164: string) => `tel:${e164}`;
