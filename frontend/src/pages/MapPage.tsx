import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const UZHHOROD_CENTER: [number, number] = [48.6208, 22.2878];

const DISTRICTS = [
  "Центр", "Новий", "Боздош", "БАМ", 
  "Садовий/Шахта", "Радванка/Промислова", "Галагури", 
  "Вокзал", "Минай", "Аеропорт", "Дравці/Горяни/Доманинці", "Вербник/Свепомоц"
];

interface PropertyData {
  id: string;
  lat: number;
  lng: number;
  price: number;
  address: string;
  rooms: number;
  area: number;
  district: string;
}

export default function MapPage() {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [filteredProps, setFilteredProps] = useState<PropertyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [maxPrice, setMaxPrice] = useState<number>(15000000);
  const [minArea, setMinArea] = useState<number>(0);
  const [maxArea, setMaxArea] = useState<number>(200);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedRooms, setSelectedRooms] = useState<string>("any");

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/properties");
        if (!response.ok) throw new Error("Backend error");
        const data = await response.json();
        setProperties(data.properties);
        setFilteredProps(data.properties);
        
        if (data.properties.length > 0) {
          setMaxPrice(Math.max(...data.properties.map((p: any) => p.price)));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProperties();
  }, []);

  useEffect(() => {
    let result = properties;

    if (selectedDistrict !== "all") {
      result = result.filter(p => p.district === selectedDistrict);
    }

    if (selectedRooms !== "any") {
      const roomCount = parseInt(selectedRooms);
      result = result.filter(p => p.rooms === roomCount);
    }

    result = result.filter(p => p.price <= maxPrice);
    result = result.filter(p => p.area >= minArea && p.area <= maxArea);

    setFilteredProps(result);
  }, [maxPrice, minArea, maxArea, selectedDistrict, selectedRooms, properties]);

  const getColor = (price: number) => {
    if (price < 3000000) return '#22c55e';
    if (price > 7000000) return '#ef4444';
    return '#eab308';
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-80px)] w-full overflow-hidden bg-dark-bg">
      
      <div className="w-full md:w-80 bg-[#141414] border-r border-gray-border p-6 overflow-y-auto flex flex-col gap-6 custom-scrollbar shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white-text mb-1">{t('mapPage.title')}</h2>
          <p className="text-sm text-gray-text">{t('mapPage.found')} {filteredProps.length}</p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500 uppercase tracking-wider">
            {t('mapPage.maxPrice')} <span className="text-orange-brand font-bold">₴ {maxPrice.toLocaleString("uk-UA")}</span>
          </label>
          <input 
            type="range" 
            min="500000" 
            max="15000000" 
            step="100000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-orange-brand h-2 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500 uppercase tracking-wider">{t('valuation.district')}</label>
          <select 
            value={selectedDistrict} 
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-gray-border rounded-lg p-3 text-sm text-white-text outline-none focus:border-orange-brand"
          >
            <option value="all">{t('mapPage.allDistricts')}</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500 uppercase tracking-wider">{t('valuation.rooms')}</label>
          <select 
            value={selectedRooms} 
            onChange={(e) => setSelectedRooms(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-gray-border rounded-lg p-3 text-sm text-white-text outline-none focus:border-orange-brand"
          >
            <option value="any">{t('mapPage.allRooms')}</option>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n.toString()}>{n} {t('mapPage.roomsShort')}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500 uppercase tracking-wider">{t('valuation.area')}</label>
          <div className="flex gap-4">
            <input 
              type="number" 
              value={minArea}
              onChange={(e) => setMinArea(Number(e.target.value))}
              className="w-full bg-[#1A1A1A] border border-gray-border rounded-lg p-3 text-sm text-white-text outline-none focus:border-orange-brand"
              placeholder={t('mapPage.from')}
            />
            <input 
              type="number" 
              value={maxArea}
              onChange={(e) => setMaxArea(Number(e.target.value))}
              className="w-full bg-[#1A1A1A] border border-gray-border rounded-lg p-3 text-sm text-white-text outline-none focus:border-orange-brand"
              placeholder={t('mapPage.to')}
            />
          </div>
        </div>
      </div>

      <div className="flex-grow h-full relative z-0 py-4 pr-6 pl-4">
        <div className="w-full h-full rounded-[24px] overflow-hidden border border-gray-border shadow-2xl relative z-0">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center bg-[#141414]">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-brand"></div>
            </div>
          ) : (
            <MapContainer 
              center={UZHHOROD_CENTER} 
              zoom={13} 
              style={{ height: '100%', width: '100%', zIndex: 0 }}
            >
              <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
              
              {filteredProps.map((prop) => (
                <CircleMarker 
                  key={prop.id} 
                  center={[prop.lat, prop.lng]}
                  radius={6}
                  pathOptions={{ 
                    fillColor: getColor(prop.price), 
                    color: '#ffffff', 
                    weight: 1.5, 
                    fillOpacity: 0.9 
                  }}
                >
                  <Popup className="custom-popup rounded-xl">
                    <div className="text-center p-1">
                      <span className="block text-lg font-bold text-[#FF6B00] mb-1">
                        ₴ {prop.price.toLocaleString("uk-UA")}
                      </span>
                      <span className="block text-sm text-gray-700 font-medium leading-tight mb-2">
                        {prop.address !== "nan" ? prop.address : prop.district}
                      </span>
                      <div className="flex justify-center gap-3 text-xs text-gray-500 border-t border-gray-200 pt-2">
                        <span>{prop.rooms} {t('mapPage.roomsShort')}</span>
                        <span>{prop.area} м²</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          )}
        </div>
      </div>
      
    </div>
  );
}