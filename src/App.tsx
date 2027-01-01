import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { BallparksPage } from './pages/BallparksPage';
import { ChicagoBallparksPage, WhiteSoxPage } from './pages/BallparkGroupPages';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ListsPage } from './pages/ListsPage';
import { SmallBallparkPage } from './pages/SmallBallparkPage';
import { StadiumDetailPage } from './pages/StadiumDetailPage';
import { StadiumsPage } from './pages/StadiumsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/stadiums/" element={<StadiumsPage />} />
        <Route path="/stadiums" element={<StadiumsPage />} />
        <Route path="/stadiums/:id/" element={<StadiumDetailPage />} />
        <Route path="/stadiums/:id" element={<StadiumDetailPage />} />
        <Route path="/ballparks/" element={<BallparksPage />} />
        <Route path="/ballparks" element={<BallparksPage />} />
        <Route path="/ballparks/white-sox/" element={<WhiteSoxPage />} />
        <Route path="/ballparks/white-sox" element={<WhiteSoxPage />} />
        <Route path="/ballparks/chicago/" element={<ChicagoBallparksPage />} />
        <Route path="/ballparks/chicago" element={<ChicagoBallparksPage />} />
        <Route path="/ballparks/:id/" element={<SmallBallparkPage />} />
        <Route path="/ballparks/:id" element={<SmallBallparkPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists" element={<ListsPage />} />
        <Route path="/lists/:id/" element={<ListsPage />} />
        <Route path="/lists/:id" element={<ListsPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/sports/:id/" element={<GroupPage kind="sport" />} />
        <Route path="/sports/:id" element={<GroupPage kind="sport" />} />
        <Route path="/roof-types/:id/" element={<GroupPage kind="roof-type" />} />
        <Route path="/roof-types/:id" element={<GroupPage kind="roof-type" />} />
        <Route path="/surfaces/:id/" element={<GroupPage kind="surface" />} />
        <Route path="/surfaces/:id" element={<GroupPage kind="surface" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
