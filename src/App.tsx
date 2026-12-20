import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import LaCasa from './pages/LaCasa';
import LaCarte from './pages/LaCarte';
import Evenements from './pages/Evenements';
import Galerie from './pages/Galerie';
import Reservation from './pages/Reservation';
import Contact from './pages/Contact';
import MentionsLegales from './pages/MentionsLegales';
import Confidentialite from './pages/Confidentialite';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/la-casa" element={<LaCasa />} />
        <Route path="/la-carte" element={<LaCarte />} />
        <Route path="/evenements" element={<Evenements />} />
        <Route path="/galerie" element={<Galerie />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/confidentialite" element={<Confidentialite />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
