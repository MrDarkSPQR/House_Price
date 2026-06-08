import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Home, ArrowLeft, GitCompare, X } from "lucide-react";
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

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [compareItem, setCompareItem] = useState<any | null>(null);
  const [isComparing, setIsComparing] = useState(false);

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

  const openCompareModal = async () => {
    setIsCompareModalOpen(true);
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch("http://127.0.0.1:8000/api/history", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setHistoryItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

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

  const renderDeltaSpan = (curr: number, comp: number, reverseColor: boolean = false, isCurrency: boolean = false) => {
    const diff = curr - comp;
    if (diff === 0) return <span className="text-gray-500 text-sm ml-2">(=)</span>;
    const isPositive = diff > 0;
    const color = reverseColor 
      ? (isPositive ? 'text-red-400' : 'text-green-400') 
      : (isPositive ? 'text-green-400' : 'text-red-400');
    const sign = isPositive ? '+' : '';
    const formattedDiff = isCurrency ? diff.toLocaleString("uk-UA") : (Number.isInteger(diff) ? diff : diff.toFixed(1));
    return <span className={`${color} text-sm ml-2 font-bold whitespace-nowrap`}>({sign}{formattedDiff})</span>;
  };

  const detailsList = [
    { label: t('valuation.district'), curr: propertyData.district, comp: compareItem?.data.district, hasDelta: false, unit: '' },
    { label: t('valuation.area'), curr: parseFloat(propertyData.area), comp: compareItem ? parseFloat(compareItem.data.area) : 0, hasDelta: true, unit: ' м²' },
    { label: t('valuation.rooms'), curr: parseInt(propertyData.rooms), comp: compareItem ? parseInt(compareItem.data.rooms) : 0, hasDelta: true, unit: '' },
    { label: t('valuation.floor'), curr: `${propertyData.floor_current} / ${propertyData.floor_total}`, comp: compareItem ? `${compareItem.data.floor_current} / ${compareItem.data.floor_total}` : '', hasDelta: false, unit: '' },
    { label: t('valuation.renovation'), curr: getRenovationLabel(propertyData.renovation), comp: compareItem ? getRenovationLabel(compareItem.data.renovation) : '', hasDelta: false, unit: '' },
  ];

  const centerPoint = DISTRICT_CENTERS[propertyData.district] || [48.6208, 22.2878];
  
  const filteredProps = similarProps.filter(p => {
    const dist = getDistance(centerPoint[0], centerPoint[1], p.lat, p.lng);
    return dist <= searchRadius;
  });

  return (
    <div className="min-h-[calc(100vh-80px)] w-full px-6 py-12 flex justify-center relative">
      <div className="w-full max-w-6xl flex flex-col items-center">
        
        <div className={`w-full flex flex-col md:flex-row justify-center gap-8 mb-16 transition-all duration-700 ${isComparing ? 'max-w-6xl' : 'max-w-3xl'}`}>
          
          <div className={`flex flex-col items-center w-full transition-all duration-500 ${isComparing ? 'md:w-1/2' : 'w-full'}`}>
            <div className={`flex items-center justify-center mb-8 transition-all duration-500 ${showIcon ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
              <Home className="w-20 h-20 text-orange-brand" strokeWidth={1.5} />
            </div>
            <div className={`w-full bg-[#1A1A1A] rounded-2xl p-6 border shadow-lg mb-10 transition-all ${isComparing ? 'border-orange-brand/50' : 'border-gray-border'}`}>
              {isComparing && <h3 className="text-xl font-bold text-center text-white-text mb-6">Поточний об'єкт</h3>}
              {detailsList.map((detail, index) => (
                <div key={index} className={`flex justify-between items-center py-4 border-b border-gray-border last:border-0 transition-all duration-300 ${visibleRows > index ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                  <span className="text-base text-gray-text">{detail.label}</span>
                  <span className="text-base text-white-text font-medium flex items-center">
                    {detail.curr}{detail.unit}
                    {isComparing && detail.hasDelta && renderDeltaSpan(detail.curr as number, detail.comp as number, false)}
                  </span>
                </div>
              ))}
            </div>
            <div className={`transition-all duration-700 text-center w-full ${showPrice ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
              <p className="text-sm uppercase tracking-wider text-gray-text mb-4">{t('result.estimatedValue')}</p>
              <div className="mb-4 flex flex-col justify-center items-center">
                <span className={`text-5xl md:text-6xl font-bold tracking-tight ${isComparing ? 'text-white-text' : 'text-orange-brand'}`}>
                  ₴ {predictedPrice.toLocaleString("uk-UA")}
                </span>
                {isComparing && (
                  <div className="mt-4 flex items-center justify-center">
                    <span className="text-gray-text text-base mr-2">Різниця в ціні:</span>
                    {renderDeltaSpan(predictedPrice, compareItem.price, true, true)}
                  </div>
                )}
              </div>
              {!isComparing && (
                <p className="text-lg text-gray-text">
                  {t('result.confidence')} ₴ {confidenceLow.toLocaleString("uk-UA")} – ₴ {confidenceHigh.toLocaleString("uk-UA")}
                </p>
              )}
            </div>
          </div>

          {isComparing && compareItem && (
            <div className="flex flex-col items-center w-full md:w-1/2 animate-in slide-in-from-right-8 fade-in duration-500">
              <div className="flex items-center justify-center mb-8">
                <GitCompare className="w-20 h-20 text-blue-400" strokeWidth={1.5} />
              </div>
              <div className="w-full bg-[#1A1A1A] rounded-2xl p-6 border border-blue-400/30 shadow-lg mb-10">
                <h3 className="text-xl font-bold text-center text-white-text mb-6">Збережений об'єкт</h3>
                {detailsList.map((detail, index) => (
                  <div key={index} className="flex justify-between items-center py-4 border-b border-gray-border last:border-0">
                    <span className="text-base text-gray-text">{detail.label}</span>
                    <span className="text-base text-white-text font-medium">
                      {detail.comp}{detail.unit}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-center w-full">
                <p className="text-sm uppercase tracking-wider text-gray-text mb-4">Вартість з історії</p>
                <div className="mb-4">
                  <span className="text-5xl md:text-6xl font-bold tracking-tight text-blue-400">
                    ₴ {compareItem.price.toLocaleString("uk-UA")}
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>

        {showPrice && (
          <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
              <Button onClick={() => navigate('/valuation')} className="w-full sm:w-auto min-w-[250px] bg-transparent border border-orange-brand text-orange-brand hover:bg-orange-brand/10 text-lg py-6 shadow-none font-bold transition-colors rounded-xl">
                <ArrowLeft className="w-5 h-5 mr-2" />
                {t('result.evaluateAnother', 'ОЦІНИТИ ІНШИЙ ОБ’ЄКТ')}
              </Button>
              {!isComparing && (
                <Button onClick={openCompareModal} className="w-full sm:w-auto min-w-[250px] bg-blue-500/10 border border-blue-400/50 text-blue-400 hover:bg-blue-500/20 text-lg py-6 shadow-none font-bold transition-colors rounded-xl">
                  <GitCompare className="w-5 h-5 mr-2" />
                  ПОРІВНЯТИ ЗІ ЗБЕРЕЖЕНИМ
                </Button>
              )}
              {isComparing && (
                <Button onClick={() => setIsComparing(false)} className="w-full sm:w-auto min-w-[250px] bg-transparent border border-gray-500 text-gray-300 hover:bg-gray-800 hover:text-white text-lg py-6 shadow-none font-bold transition-colors rounded-xl">
                  <X className="w-5 h-5 mr-2" />
                  ЗАКРИТИ ПОРІВНЯННЯ
                </Button>
              )}
            </div>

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

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
              {filteredProps.map(prop => (
                <div key={prop.id} onClick={() => setActiveCardId(prop.id)} className={`bg-[#141414] border ${activeCardId === prop.id ? 'border-blue-400 bg-[#1A1A1A]' : 'border-gray-border'} rounded-2xl p-6 cursor-pointer hover:border-orange-brand transition-all`}>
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
          </div>
        )}
      </div>

      {isCompareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#1A1A1A] border border-gray-border rounded-2xl p-6 max-w-md w-full shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white-text">Оберіть об'єкт з історії</h3>
              <button onClick={() => setIsCompareModalOpen(false)} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <X className="w-6 h-6 text-gray-500"/>
              </button>
            </div>
            
            {historyItems.length === 0 ? (
              <p className="text-gray-text text-center py-8">Ваша історія порожня.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {historyItems.map((item, idx) => (
                  <div 
                    key={item._id || idx} 
                    onClick={() => { setCompareItem(item); setIsComparing(true); setIsCompareModalOpen(false); }} 
                    className="bg-[#141414] p-4 rounded-xl border border-gray-border hover:border-blue-400 cursor-pointer transition-all flex justify-between items-center group"
                  >
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{new Date(item.date).toLocaleDateString('uk-UA')}</p>
                      <p className="font-bold text-white-text">{item.data?.district}</p>
                      <p className="text-sm text-gray-400">{item.data?.area} м² • {item.data?.rooms} кімн.</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-400 group-hover:text-blue-300">₴ {item.price?.toLocaleString('uk-UA')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}