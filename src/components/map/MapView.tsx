import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Report, CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface MapViewProps {
  reports: Report[];
  height?: string;
}

export function MapView({ reports, height = "500px" }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([6.3703, 2.3912], 13);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    reports.forEach((report) => {
      const marker = L.marker([report.latitude, report.longitude]).addTo(map);
      marker.bindPopup(`
        <div style="max-width:220px">
          <strong>${CATEGORY_ICONS[report.category]} ${report.title}</strong>
          <br/><small>${STATUS_LABELS[report.status]} · ${report.votes} votes</small>
          <br/><small>${report.address}</small>
        </div>
      `);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [reports]);

  return (
    <div
      ref={mapRef}
      style={{ height }}
      className="w-full rounded-lg border overflow-hidden z-0"
    />
  );
}
