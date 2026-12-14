export interface FaqItem {
  q: string;
  a: string;
}

/** Copy supplied in the brief. Also used for FAQPage structured data. */
export const faqs: FaqItem[] = [
  {
    q: 'What is the price per square foot?',
    a: 'Rates depend on the design, quantity and location. Message us on WhatsApp for the current rate.',
  },
  {
    q: 'What designs are available?',
    a: 'We offer interlock and exterior tile patterns in a range of colours. Ask us for our full catalogue.',
  },
  {
    q: 'Which product is right for my space?',
    a: "Tell us where it will be used, such as a car porch, courtyard or driveway, and we'll suggest suitable designs.",
  },
  {
    q: 'Do you deliver to my location?',
    a: "Share your location and we'll confirm the delivery details.",
  },
  {
    q: 'How do I get a quotation?',
    a: 'Fill in the form below, or send us your location, approximate area and preferred design on WhatsApp.',
  },
];
