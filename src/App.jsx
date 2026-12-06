import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './lib/store.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Estilistas from './pages/Estilistas.jsx';
import CursoDetalle from './pages/CursoDetalle.jsx';
import AulaCurso from './pages/AulaCurso.jsx';
import AuthPage from './pages/AuthPage.jsx';
import PanelUsuario from './pages/PanelUsuario.jsx';
import PanelEstilista from './pages/PanelEstilista.jsx';
import PanelAdmin from './pages/PanelAdmin.jsx';
import Instalar from './pages/Instalar.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollTop />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/estilistas" element={<Estilistas />} />
            <Route path="/curso/:id" element={<CursoDetalle />} />
            <Route path="/aula/:id" element={<AulaCurso />} />
            <Route path="/entrar" element={<AuthPage modo="entrar" />} />
            <Route path="/registro" element={<AuthPage modo="registro" />} />
            <Route path="/mi-cuenta" element={<PanelUsuario />} />
            <Route path="/estilista" element={<PanelEstilista />} />
            <Route path="/admin" element={<PanelAdmin />} />
            <Route path="/instalar" element={<Instalar />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
