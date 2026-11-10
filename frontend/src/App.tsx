import { BrowserRouter, Navigate, Route, Routes } from "react-router";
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
import { routePatterns, routes } from "./lib/routes";

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <div className="min-h-screen bg-creme text-preto">
        <Header />
        <main>
          <Routes>
            <Route path={routes.home} element={<Home />} />
            <Route path={routes.animals} element={<AnimaisPage />} />
            <Route path={routes.donation} element={<DoacaoPage />} />
            <Route path={routes.volunteer} element={<VoluntariadoPage />} />
            <Route path={routes.reports} element={<DenunciasPage />} />
            <Route path={routePatterns.animal} element={<AnimalPage />} />
            <Route path={routePatterns.adopt} element={<AdocaoPage />} />
            <Route path="*" element={<Navigate to={routes.home} replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
