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

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <div className="min-h-screen bg-creme text-preto">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/animais" element={<AnimaisPage />} />
            <Route path="/doacao" element={<DoacaoPage />} />
            <Route path="/voluntariado" element={<VoluntariadoPage />} />
            <Route path="/denuncias" element={<DenunciasPage />} />
            <Route path="/animal/:id" element={<AnimalPage />} />
            <Route path="/animal/:id/adotar" element={<AdocaoPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
