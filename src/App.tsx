import { LazyMotion, MotionConfig } from 'framer-motion';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WhatsAppPrompt } from './components/WhatsAppPrompt';
import { EnquiryProvider } from './hooks/useEnquiry';
import { Contact } from './sections/Contact';
import { FAQ } from './sections/FAQ';
import { Hero } from './sections/Hero';
import { Products } from './sections/Products';
import { Planner } from './sections/Planner';
import { Process } from './sections/Process';
import { Projects } from './sections/Projects';
import { Reviews } from './sections/Reviews';
import { WhyChooseUs } from './sections/WhyChooseUs';

const loadFeatures = () => import('./utils/motion-features').then((r) => r.default);

export default function App() {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <EnquiryProvider>
          <Navbar />
          <main id="main">
            <Hero />
            <Products />
            <Planner />
            <Projects />
            <Process />
            <WhyChooseUs />
            <Reviews />
            <FAQ />
            <Contact />
          </main>
          <Footer />
          <FloatingWhatsApp />
          <WhatsAppPrompt />
        </EnquiryProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
