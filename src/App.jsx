import Header from './components/Header.jsx';
import TableOfContents from './components/TableOfContents.jsx';
import VideoSection from './components/VideoSection.jsx';
import Section1CSG from './components/sections/Section1CSG.jsx';
import Section2Comparison from './components/sections/Section2Comparison.jsx';
import Section3ProductionRules from './components/sections/Section3ProductionRules.jsx';
import Section4LBA from './components/sections/Section4LBA.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-bg text-ink">
      <Header />
      <TableOfContents />

      <main className="max-w-3xl mx-auto px-5 sm:px-8">
        <VideoSection />
        <article>
          <Section1CSG />
          <Section2Comparison />
          <Section3ProductionRules />
          <Section4LBA />
        </article>
      </main>

      <Footer />
    </div>
  );
}
