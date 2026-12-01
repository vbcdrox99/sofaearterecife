import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import Login from "./pages/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import NovoPedido from "./pages/dashboard/NovoPedido";
import Producao from "./pages/dashboard/Producao";
import ListaTecidos from "./pages/dashboard/ListaTecidos";
import CadastroFuncionarios from "./pages/dashboard/CadastroFuncionarios";
import LogsAuditoria from "./pages/dashboard/LogsAuditoria";
import NotFound from "./pages/NotFound";
import Catalogo2 from "./pages/Catalogo2";
import LinkBio from "./pages/LinkBio";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/catalogo2" element={<Catalogo2 />} />
                <Route path="/link" element={<LinkBio />} />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard/novo-pedido" element={
                  <ProtectedRoute>
                    <NovoPedido />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard/editar-pedido/:id" element={
                  <ProtectedRoute allowedRoles={['admin', 'gerente', 'funcionario', 'fabrica']}>
                    <NovoPedido />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard/producao" element={
                  <ProtectedRoute>
                    <Producao />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard/tecidos" element={
                  <ProtectedRoute>
                    <ListaTecidos />
                  </ProtectedRoute>
                } />

                <Route path="/dashboard/cadastro-funcionarios" element={
                  <ProtectedRoute requireAdmin={true}>
                    <CadastroFuncionarios />
                  </ProtectedRoute>
                } />
                <Route path="/dashboard/logs" element={
                  <ProtectedRoute requireAdmin={true}>
                    <LogsAuditoria />
                  </ProtectedRoute>
                } />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
