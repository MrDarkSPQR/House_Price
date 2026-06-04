import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingAnimation } from "@/features/prediction/LoadingAnimation";
import { PropertyMap } from "@/features/prediction/PropertyMap";

const DISTRICT_CENTERS: Record<string, [number, number]> = {
  "Центр": [48.6226, 22.2977], "Новий": [48.6080, 22.2650], "Боздош": [48.6150, 22.2740],
  "БАМ": [48.6330, 22.2900], "Садовий/Шахта": [48.6380, 22.3100], "Радванка/Промислова": [48.6120, 22.3150],
  "Галагури": [48.6250, 22.2850], "Вокзал": [48.6090, 22.2980], "Минай": [48.5950, 22.2650],
  "Аеропорт": [48.6350, 22.2650], "Дравці/Горяни/Доманинці": [48.5900, 22.3200], "Вербник/Свепомоц": [48.6180, 22.3050],
};

const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const propertyData = location.state;

  const [isLoading, setIsLoading] = useState(true);
  const [predictedPrice, setPredictedPrice] = useState(0);
  const [similarProps, setSimilarProps] = useState<any[]>([]);
  const [searchRadius, setSearchRadius] = useState(3);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [showIcon, setShowIcon] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showPrice, setShowPrice] = useState(false);
  const [visibleRows, setVisibleRows] = useState(0);

  const fetchCalled = useRef(false);

  useEffect(() => {
    if (!propertyData) navigate('/valuation');
  }, [propertyData, navigate]);

  useEffect(() => {
    if (!propertyData) return;

    if (propertyData.isHistory) {
      setPredictedPrice(propertyData.price);
      setSimilarProps(propertyData.similar_properties || []);
      setIsLoading(false);
      setShowIcon(true);
      setShowDetails(true);
      return;
    }

    if (fetchCalled.current) return;
    fetchCalled.current = true;

    const fetchPrediction = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/');
        return;
      }
      try {
        const response = await fetch("http://127.0.0.1:8000/api/predict", {
          method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({
            district: propertyData.district, area: parseFloat(propertyData.area), rooms: parseInt(propertyData.rooms),
            floor_current: parseInt(propertyData.floor_current), floor_total: parseInt(propertyData.floor_total),
            year: parseInt(propertyData.year), renovation: propertyData.renovation
          }),
        });

        if (!response.ok) throw new Error("Backend error");
        const result = await response.json();
        
        setPredictedPrice(result.predicted_price);
        setSimilarProps(result.similar_properties || []);
        window.dispatchEvent(new Event('storage'));
        setIsLoading(false);
        setTimeout(() => setShowIcon(true), 100);
        setTimeout(() => setShowDetails(true), 500);
      } catch {
        navigate('/valuation');
      }
    };
    fetchPrediction();
  }, [propertyData, navigate]);

  useEffect(() => {
    if (showDetails && visibleRows < 5) {
      const timer = setTimeout(() => setVisibleRows(prev => prev + 1), 150);
      return () => clearTimeout(timer);
    } else if (visibleRows >= 5) {
      setTimeout(() => setShowPrice(true), 200);
    }
  }, [showDetails, visibleRows]);

  if (!propertyData) return null;
  if (isLoading) return <LoadingAnimation />;

  const confidenceLow = Math.round(predictedPrice * 0.90);
  const confidenceHigh = Math.round(predictedPrice * 1.10);

  const getRenovationLabel = (val: string) => {
    const map: Record<string, string> = {
      new: t('valuation.renoNew'), renovated: t('valuation.renoRenovated'),
      good: t('valuation.renoGood'), "needs-work": t('valuation.renoNeedsWork'), poor: t('valuation.renoPoor')
    };
    return map[val] || val;
  };

  const propertyDetails = [
    { label: t('valuation.district'), value: propertyData.district },
    { label: t('valuation.area'), value: `${propertyData.area} м²` },
    { label: t('valuation.rooms'), value: propertyData.rooms },
    { label: t('valuation.floor'), value: `${propertyData.floor_current} / ${propertyData.floor_total}` },
    { label: t('valuation.renovation'), value: getRenovationLabel(propertyData.renovation) },
  ];

  const centerPoint = DISTRICT_CENTERS[propertyData.district] || [48.6208, 22.2878];
  
  const filteredProps = similarProps.filter(p => {
    const dist = getDistance(centerPoint[0], centerPoint[1], p.lat, p.lng);
    return dist <= searchRadius;
  });

  return (
    <div className="min-h-[calc(100vh-80px)] w-full px-6 py-12 flex justify-center">
      <div className="w-full max-w-5xl flex flex-col items-center">
        <div className="w-full max-w-3xl flex flex-col items-center mb-16">
          <div className={`flex items-center justify-center mb-8 transition-all duration-500 ${showIcon ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
            <Home className="w-20 h-20 text-orange-brand" strokeWidth={1.5} />
          </div>
          <div className="w-full bg-[#1A1A1A] rounded-2xl p-6 border border-gray-border shadow-lg mb-10">
            {propertyDetails.map((detail, index) => (
              <div key={index} className={`flex justify-between items-center py-4 border-b border-gray-border last:border-0 transition-all duration-300 ${visibleRows > index ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                <span className="text-base text-gray-text">{detail.label}</span>
                <span className="text-base text-white-text font-medium">{detail.value}</span>
              </div>
            ))}
          </div>
          <div className={`transition-all duration-700 text-center w-full ${showPrice ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
            <p className="text-sm uppercase tracking-wider text-gray-text mb-4">{t('result.estimatedValue')}</p>
            <div className="mb-4">
              <span className="text-6xl md:text-7xl font-bold tracking-tight text-white-text">
                ₴ {predictedPrice.toLocaleString("uk-UA")}
              </span>
            </div>
            <p className="text-lg text-gray-text">
              {t('result.confidence')} ₴ {confidenceLow.toLocaleString("uk-UA")} – ₴ {confidenceHigh.toLocaleString("uk-UA")}
            </p>
          </div>
        </div>

        {showPrice && (
          <div className="w-full animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
            <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
              <div>
                <h3 className="text-2xl text-white-text font-bold mb-1">{t('result.market_analysis')}</h3>
                <p className="text-base text-gray-text">{t('result.found_similar', { count: filteredProps.length })}</p>
              </div>
              <div className="flex flex-col w-full md:w-80 bg-[#1A1A1A] p-4 rounded-xl border border-gray-border">
                <div className="flex justify-between text-sm text-gray-text mb-3">
                  <span>{t('result.radius')}</span>
                  <span className="text-orange-brand font-bold text-base">{searchRadius} км</span>
                </div>
                <input type="range" min="0.5" max="10" step="0.5" value={searchRadius} onChange={(e) => setSearchRadius(Number(e.target.value))} className="w-full accent-orange-brand h-2 cursor-pointer" />
              </div>
            </div>

            <PropertyMap district={propertyData.district} properties={filteredProps} predictedPrice={predictedPrice} activePropertyId={activeCardId} />

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProps.map(prop => (
                <div key={prop.id} onClick={() => setActiveCardId(prop.id)} className={`bg-[#141414] border ${activeCardId === prop.id ? 'border-blue-500 bg-[#1A1A1A]' : 'border-gray-border'} rounded-2xl p-6 cursor-pointer hover:border-orange-brand transition-all`}>
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-2xl font-bold text-white-text">₴ {prop.price.toLocaleString("uk-UA")}</p>
                    <span className={`w-4 h-4 rounded-full ${prop.price < predictedPrice * 0.95 ? 'bg-green-500' : prop.price > predictedPrice * 1.05 ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
                  </div>
                  <p className="text-gray-text text-base mb-6 h-12 overflow-hidden line-clamp-2">
                    {prop.address !== "" ? prop.address : propertyData.district}
                  </p>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm text-center border-t border-gray-border pt-4">
                    <div className="flex flex-col"><span className="text-gray-500 mb-1">{t('valuation.area')}</span><span className="text-white-text font-medium">{prop.area ? `${prop.area} м²` : '-'}</span></div>
                    <div className="flex flex-col border-l border-gray-border"><span className="text-gray-500 mb-1">{t('valuation.rooms')}</span><span className="text-white-text font-medium">{prop.rooms || '-'}</span></div>
                    <div className="flex flex-col border-l border-gray-border"><span className="text-gray-500 mb-1">{t('valuation.floor')}</span><span className="text-white-text font-medium">{prop.floor_current || '-'}</span></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 flex justify-center pb-8">
              <Button onClick={() => navigate('/valuation')} className="w-full max-w-md bg-orange-brand border-none text-white-text hover:bg-orange-brand/90 text-lg py-6 shadow-none font-bold transition-colors rounded-xl">
                <ArrowLeft className="w-5 h-5 mr-2" />
                {t('result.evaluateAnother')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}