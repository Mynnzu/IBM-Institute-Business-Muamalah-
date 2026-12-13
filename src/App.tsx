import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AuthProvider } from './lib/authContext';
import { ContentStoreProvider } from './lib/contentStore';
import { EnquiryDrawerProvider } from './lib/enquiryDrawer';
import { RouterProvider, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { KnowledgeHubPage } from './pages/KnowledgeHubPage';
import { ResearchConsultancyPage } from './pages/ResearchConsultancyPage';
import { TrainingPage } from './pages/TrainingPage';

function PageView() {
  const { route } = useRouter();

  switch (route.page) {
    case 'home':
      return <HomePage />;
    case 'about':
      return <AboutPage />;
    case 'training':
      return <TrainingPage />;
    case 'research-consultancy':
      return <ResearchConsultancyPage />;
    case 'knowledge-hub':
      return <KnowledgeHubPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ContentStoreProvider>
          <EnquiryDrawerProvider>
            <RouterProvider>
              <Layout>
                <PageView />
              </Layout>
            </RouterProvider>
          </EnquiryDrawerProvider>
        </ContentStoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
