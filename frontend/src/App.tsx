import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ScrollManager from "./components/ScrollManager";
import AnimalPage from "./pages/AnimalPage";
import AdocaoPage from "./pages/AdocaoPage";
import AnimaisPage from "./pages/AnimaisPage";
import DenunciasPage from "./pages/DenunciasPage";
import DoacaoPage from "./pages/DoacaoPage";
import VoluntariadoPage from "./pages/VoluntariadoPage";
import Home from "./pages/Home";
import AccessPage from "./pages/AccessPage";
import ProfilePage from "./pages/ProfilePage";
import ProfileEditPage from "./pages/ProfileEditPage";
import ContributorsPage from "./pages/ContributorsPage";
import ContributorDetailPage from "./pages/ContributorDetailPage";
import AnimalFormPage from "./pages/AnimalFormPage";
import AnimalDetailPage from "./pages/AnimalDetailPage";
import MyAnimalsPage from "./pages/MyAnimalsPage";
import AdminAnimalsPage from "./pages/AdminAnimalsPage";
import AdminApprovalsPage from "./pages/AdminApprovalsPage";
import AdminModerationPage from "./pages/AdminModerationPage";
import RequireAuth from "./components/RequireAuth";
import AccountPanelLayout from "./components/AccountPanelLayout";
import ToastProvider from "./components/ToastProvider";
import { AuthProvider } from "./lib/AuthProvider";
import { routePatterns, routes } from "./lib/routes";

function AppRoutes() {
  const { pathname } = useLocation();
  const isAccountPanel = pathname.startsWith("/conta/") || pathname.startsWith("/minha-conta/");
  const isAdminPanel = pathname === "/admin" || pathname.startsWith("/admin/");
  const isPanel = isAccountPanel || isAdminPanel;

  return (
    <div className="min-h-screen bg-creme text-preto">
      {!isPanel && <Header />}
      <main>
        <Routes>
          <Route path={routes.home} element={<Home />} />
          <Route path={routes.login} element={<AccessPage mode="login" />} />
          <Route path={routes.register} element={<AccessPage mode="register" />} />
          <Route element={<RequireAuth />}>
            <Route element={<AccountPanelLayout />}>
              <Route path={routes.profile} element={<ProfilePage />} />
              <Route path={routes.editProfile} element={<ProfileEditPage />} />
              <Route path={routes.myAnimals} element={<MyAnimalsPage />} />
              <Route path={routePatterns.myAnimal} element={<AnimalDetailPage />} />
              <Route path={routes.newAnimal} element={<AnimalFormPage />} />
              <Route path={routePatterns.editAnimal} element={<AnimalFormPage />} />
            </Route>
          </Route>
          <Route path={routes.adminHome} element={<RequireAuth admin />}>
            <Route element={<AccountPanelLayout />}>
              <Route index element={<Navigate to={routes.contributors} replace />} />
              <Route path="contribuintes" element={<ContributorsPage />} />
              <Route path={routePatterns.adminContributor} element={<ContributorDetailPage />} />
              <Route path="aprovacoes" element={<AdminApprovalsPage />} />
              <Route path="moderacao" element={<AdminModerationPage />} />
              <Route path="animais" element={<AdminAnimalsPage />} />
              <Route path="animais/administrativos" element={<AdminAnimalsPage administrativeOnly />} />
              <Route path="perfil" element={<ProfilePage />} />
              <Route path="perfil/editar" element={<ProfileEditPage />} />
              <Route path="animais/novo" element={<AnimalFormPage />} />
              <Route path={routePatterns.adminAnimal} element={<AnimalDetailPage admin />} />
              <Route path="animais/:id/editar" element={<AnimalFormPage />} />
            </Route>
          </Route>
          <Route path={routes.animals} element={<AnimaisPage />} />
          <Route path={routes.donation} element={<DoacaoPage />} />
          <Route path={routes.volunteer} element={<VoluntariadoPage />} />
          <Route path={routes.reports} element={<DenunciasPage />} />
          <Route path={routePatterns.animal} element={<AnimalPage />} />
          <Route path={routePatterns.adopt} element={<AdocaoPage />} />
          <Route path="*" element={<Navigate to={routes.home} replace />} />
        </Routes>
      </main>
      {!isPanel && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
    <ToastProvider>
    <BrowserRouter>
      <ScrollManager />
      <AppRoutes />
    </BrowserRouter>
    </ToastProvider>
    </AuthProvider>
  );
}

export default App;
