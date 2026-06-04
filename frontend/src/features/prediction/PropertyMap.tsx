import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DISTRICT_CENTERS: Record<string, [number, number]> = {
  "Центр": [48.6226, 22.2977], "Новий": [48.6080, 22.2650],
  "Боздош": [48.6150, 22.2740], "БАМ": [48.6330, 22.2900],
  "Садовий/Шахта": [48.6380, 22.3100], "Радванка/Промислова": [48.6120, 22.3150],
  "Галагури": [48.6250, 22.2850], "Вокзал": [48.6090, 22.2980],
  "Минай": [48.5950, 22.2650], "Аеропорт": [48.6350, 22.2650],
  "Дравці/Горяни/Доманинці": [48.5900, 22.3200], "Вербник/Свепомоц": [48.6180, 22.3050],
};

const UZHHOROD_CENTER: [number, number] = [48.6208, 22.2878];

function MapController({ center, activeProperty, properties }: { center: [number, number], activeProperty: string | null, properties: any[] }) {
  const map = useMap();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      map.setView(center, 14);
      isFirstRender.current = false;
    }
  }, [center, map]);

  useEffect(() => {
    if (activeProperty) {
      const prop = properties.find(p => p.id === activeProperty);
      if (prop) {
        map.flyTo([prop.lat, prop.lng], 16, { animate: true, duration: 1 });
      }
    }
  }, [activeProperty, properties, map]);

  return null;
}

interface PropertyData {
  id: string;
  lat: number;
  lng: number;
  price: number;
  address: string;
  rooms: number;
  area: number;
}

interface PropertyMapProps {
  district: string;
  properties?: PropertyData[];
  predictedPrice: number;
  activePropertyId: string | null;
}

export function PropertyMap({ district, properties = [], predictedPrice, activePropertyId }: PropertyMapProps) {
  const center = DISTRICT_CENTERS[district] || UZHHOROD_CENTER;

  const getColor = (price: number) => {
    const diff = (price - predictedPrice) / predictedPrice;
    if (diff < -0.05) return '#22c55e';
    if (diff > 0.05) return '#ef4444';
    return '#eab308';
  };

  return (
    <div className="w-full h-[450px] rounded-2xl overflow-hidden border border-gray-border relative z-0 shadow-2xl">
      <MapContainer 
        center={center} 
        zoom={14} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <MapController center={center} activeProperty={activePropertyId} properties={properties} />
        
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {properties.map((prop) => {
          const isActive = prop.id === activePropertyId;
          return (
            <CircleMarker 
              key={prop.id} 
              center={[prop.lat, prop.lng]}
              radius={isActive ? 12 : 8}
              pathOptions={{ 
                fillColor: isActive ? '#3b82f6' : getColor(prop.price), 
                color: isActive ? '#ffffff' : '#ffffff', 
                weight: isActive ? 3 : 2, 
                fillOpacity: 1 
              }}
            >
              <Popup className="custom-popup rounded-xl">
                <div className="text-center p-1">
                  <span className="block text-lg font-bold text-[#FF6B00] mb-1">
                    ₴ {prop.price.toLocaleString("uk-UA")}
                  </span>
                  <span className="block text-sm text-gray-700 font-medium leading-tight mb-2">
                    {prop.address !== "nan" ? prop.address : district}
                  </span>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}