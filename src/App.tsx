import { Layout } from './components/Layout';
import { RouterProvider, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdvisoryPage } from './pages/AdvisoryPage';
import { AdvisoryServicePage } from './pages/AdvisoryServicePage';
import { ArticlePage } from './pages/ArticlePage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LearningPage } from './pages/LearningPage';
import { NewsEventsPage } from './pages/NewsEventsPage';
import { ProgrammePage } from './pages/ProgrammePage';
import { ThoughtLeadershipPage } from './pages/ThoughtLeadershipPage';

function PageView() {
  const { route } = useRouter();

  switch (route.page) {
    case 'home':
      return <HomePage />;
    case 'about':
      return <AboutPage />;
    case 'advisory':
      return <AdvisoryPage />;
    case 'advisory-service':
      return <AdvisoryServicePage slug={route.slug} />;
    case 'learning':
      return <LearningPage />;
    case 'programme':
      return <ProgrammePage slug={route.slug} />;
    case 'thought-leadership':
      return <ThoughtLeadershipPage />;
    case 'article':
      return <ArticlePage />;
    case 'news-events':
      return <NewsEventsPage />;
    case 'contact':
      return <ContactPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <RouterProvider>
      <Layout>
        <PageView />
      </Layout>
    </RouterProvider>
  );
}
