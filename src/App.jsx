import React from 'react';
import { initReducedMotion } from './lib/motion.js';
import { useRoute, routes, titleFor } from './lib/router.jsx';
import { Layout } from './ui/Layout.jsx';
import { StoryPage } from './pages/StoryPage.jsx';
import { RevealPage } from './pages/RevealPage.jsx';
import { ChroniclesPage } from './pages/ChroniclesPage.jsx';
import { JoinPage } from './pages/JoinPage.jsx';

const PAGES = {
  '/': StoryPage,
  '/reveal': RevealPage,
  '/chronicles': ChroniclesPage,
  '/join': JoinPage,
};

export function App() {
  React.useEffect(() => {
    initReducedMotion();
    document.title = titleFor(window.location.pathname.replace(/\/+$/, '') || '/');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const path = useRoute();
  const Page = PAGES[path] ?? PAGES['/'];

  React.useEffect(() => {
    document.title = routes.find((r) => r.path === path)?.title ?? titleFor('/');
  }, [path]);

  return (
    <Layout>
      <div key={path} className="page-enter">
        <Page />
      </div>
    </Layout>
  );
}

export default App;
