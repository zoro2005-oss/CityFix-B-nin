import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface LocationPickerMapProps {
  latitude: number | null;
  longitude: number | null;
  city?: string;
  neighborhood?: string;
  onLocationSelect?: (lat: number, lng: number) => void;
  height?: string;
  showCityMarkers?: boolean; // Nouveau: afficher les marqueurs de la ville
}

export function LocationPickerMap({ 
  latitude, 
  longitude, 
  city,
  neighborhood,
  onLocationSelect,
  height = "300px",
  showCityMarkers = true
}: LocationPickerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const cityMarkersRef = useRef<L.Marker[]>([]); // Pour stocker les marqueurs des quartiers

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialiser la carte centrée sur le Bénin
    const map = L.map(mapRef.current).setView([6.3703, 2.3912], 6);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Ajouter un clic sur la carte pour sélectionner une position
    map.on('click', (e) => {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [onLocationSelect]);

  // Mettre à jour le marqueur quand la position change
  useEffect(() => {
    if (!mapInstanceRef.current || latitude === null || longitude === null) return;

    const map = mapInstanceRef.current;

    // Supprimer l'ancien marqueur s'il existe
    if (markerRef.current) {
      map.removeLayer(markerRef.current);
    }

    // Créer un nouveau marqueur
    const marker = L.marker([latitude, longitude]).addTo(map);
    
    // Ajouter un popup avec les informations
    let popupContent = `<strong>📍 Position sélectionnée</strong>`;
    if (city) {
      popupContent += `<br>Ville: ${city}`;
    }
    if (neighborhood) {
      popupContent += `<br>Quartier: ${neighborhood}`;
    }
    if (latitude !== null && longitude !== null) {
      popupContent += `<br><small>Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}</small>`;
    }
    
    marker.bindPopup(popupContent);
    markerRef.current = marker;

    // Centrer la carte sur le marqueur
    map.setView([latitude, longitude], 13);
  }, [latitude, longitude, city, neighborhood]);

  // Afficher les marqueurs des quartiers quand une ville est sélectionnée
  useEffect(() => {
    if (!mapInstanceRef.current || !city || !showCityMarkers) return;

    const map = mapInstanceRef.current;

    // Nettoyer les anciens marqueurs de ville
    cityMarkersRef.current.forEach(marker => map.removeLayer(marker));
    cityMarkersRef.current = [];

    // Importer les données des villes
    import('@/data/beninCities').then(({ BENIN_CITIES }) => {
      const cityData = BENIN_CITIES[city];
      
      if (cityData?.neighborhoods) {
        // Afficher des marqueurs pour chaque quartier (utilisant les coords de la ville)
        // Pour l'instant, on utilise les mêmes coordonnées avec un léger décalage aléatoire
        cityData.neighborhoods.forEach((quarter, index) => {
          // Décalage léger pour chaque quartier (~100-500m)
          const latOffset = (Math.random() - 0.5) * 0.01;
          const lngOffset = (Math.random() - 0.5) * 0.01;
          
          const marker = L.marker([
            cityData.lat + latOffset,
            cityData.lng + lngOffset
          ]).addTo(map);

          marker.bindPopup(`<strong>🏘️ ${quarter}</strong><br>${city}`);
          cityMarkersRef.current.push(marker);
        });

        // Ajuster la vue pour montrer tous les quartiers
        if (cityMarkersRef.current.length > 0) {
          const group = L.featureGroup([...cityMarkersRef.current]);
          map.fitBounds(group.getBounds().pad(0.2));
        }
      }
    });
  }, [city, showCityMarkers]);

  return (
    <div
      ref={mapRef}
      style={{ height }}
      className="w-full rounded-lg border overflow-hidden z-0 cursor-crosshair"
      title="Cliquez sur la carte pour sélectionner une position"
    />
  );
}
