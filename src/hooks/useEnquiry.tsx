import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type ProductChoice = 'Interlock Pavers' | 'Exterior Tiles' | 'Not Sure';

interface EnquiryState {
  product: ProductChoice | '';
  /** Free-text reference (design / project) carried into the form */
  reference: string;
  /** Pre-select a product and/or reference, then scroll to the form */
  startEnquiry: (opts: { product?: ProductChoice; reference?: string }) => void;
  setProduct: (p: ProductChoice | '') => void;
  clearReference: () => void;
}

const Ctx = createContext<EnquiryState | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<ProductChoice | ''>('');
  const [reference, setReference] = useState('');

  const startEnquiry = useCallback<EnquiryState['startEnquiry']>(({ product: p, reference: r }) => {
    if (p) setProduct(p);
    if (r !== undefined) setReference(r);
    const el = document.getElementById('enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => (document.getElementById('enq-name') as HTMLInputElement | null)?.focus({ preventScroll: true }), 700);
  }, []);

  return (
    <Ctx.Provider value={{ product, reference, startEnquiry, setProduct, clearReference: () => setReference('') }}>
      {children}
    </Ctx.Provider>
  );
}

export function useEnquiry() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useEnquiry must be used inside <EnquiryProvider>');
  return v;
}
