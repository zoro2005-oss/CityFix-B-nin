import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { configureSiteMetadata, enforceHttps } from "./lib/site";
import "./index.css";
import L from "leaflet";

enforceHttps();
configureSiteMetadata();

// Fix Leaflet default marker icons
Reflect.deleteProperty(L.Icon.Default.prototype, "_getIconUrl");

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

createRoot(document.getElementById("root")!).render(<App />);
