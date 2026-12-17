import { Route, Routes, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { FichasListPage } from './pages/FichasListPage';
import { NuevaFichaPage } from './pages/NuevaFichaPage';
import { FichaDetailPage } from './pages/FichaDetailPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<FichasListPage />} />
        <Route path="/fichas/nueva" element={<NuevaFichaPage />} />
        <Route path="/fichas/:id" element={<FichaDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
