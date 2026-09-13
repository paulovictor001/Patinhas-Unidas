import { useEffect } from "react";
import { useLocation } from "react-router";

// Rola para a âncora (ex. /#adocao) ou para o topo a cada navegação.
export default function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}
