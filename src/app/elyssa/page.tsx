import type { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Hero from '../../components/Hero';
import Features from '../../components/Features';
import Compare from '../../components/Compare';
import QuickStart from '../../components/QuickStart';
import DocsTeaser from '../../components/DocsTeaser';
import PreorderSection from '../../components/PreorderSection';
import Footer from '../../components/Footer';
import ScrollReveal from '../../components/ScrollReveal';
import LazyThreeViewer from '../../components/LazyThreeViewer';
import Link from 'next/link';
import { PROJECTS_PUBLIC } from '../../lib/projects-flag';

export const metadata: Metadata = {
  title: 'Elyssa: the first Tunisian dev board (ESP32-S3)',
  alternates: { canonical: '/elyssa' },
  description: 'Elyssa is the first Tunisian dev board: ESP32-S3, Wi-Fi, Bluetooth 5, motion sensing and LiPo charging, open source and ready for the Arduino IDE. Reserve yours.',
};

export default function Home() {
  return (
    <>
    <main>
      <ScrollReveal />
      <Navbar />
      <Hero />
      <div className="three-viewer-wrapper">
        <LazyThreeViewer />
      </div>
      <Features />
      <Compare />
      <QuickStart />
      {PROJECTS_PUBLIC && (
        <section className="prj-teaser" aria-label="First project">
          <div className="section-wrap prj-teaser-in">
            <div>
              <small>Set up? Next step</small>
              <strong>Your first project: make AMBOUBA, the red LED, <em>blink.</em></strong>
            </div>
            <Link className="button button-acid" href="/elyssa/projects/ambouba">Start project 01 <span>→</span></Link>
          </div>
        </section>
      )}
      <DocsTeaser />
      <PreorderSection />
      <Footer />
    </main>
    </>
  );
}
