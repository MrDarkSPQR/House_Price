import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Camera, Home, ArrowRight, Loader2, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

const DISTRICTS = [
  "Центр", "Новий", "Боздош", "БАМ", "Садовий/Шахта", 
  "Радванка/Промислова", "Галагури", "Вокзал", "Минай", 
  "Аеропорт", "Дравці/Горяни/Доманинці", "Вербник/Свепомоц"
];

export default function Valuation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    district: "", area: "", rooms: "", floor_current: "", floor_total: "", year: "", renovation: ""
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    let finalRenovation = formData.renovation;
    const token = localStorage.getItem("token");

    if (!token) {
      alert(t('valuation.req_auth'));
      return;
    }

    setIsSubmitting(true);

    if (selectedFile) {
      setIsAnalyzing(true);
      const data = new FormData();
      data.append("file", selectedFile);

      try {
        const response = await fetch("http://127.0.0.1:8000/api/analyze-photo", {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` },
          body: data,
        });

        if (response.ok) {
          const result = await response.json();
          if (result.error) {
            alert(t('valuation.err_ai') + result.error);
            setIsAnalyzing(false);
            setIsSubmitting(false);
            return; 
          } else if (result.renovation) {
            finalRenovation = result.renovation;
          }
        } else {
          alert(t('valuation.err_tokens'));
          setIsAnalyzing(false);
          setIsSubmitting(false);
          return;
        }
      } catch (error) {
        alert(t('valuation.err_server'));
        setIsAnalyzing(false);
        setIsSubmitting(false);
        return;
      }
      setIsAnalyzing(false);
    }

    navigate("/result", { state: { ...formData, renovation: finalRenovation, isHistory: false } });
  };

  const renoOptions = [
    { id: "new", label: t('valuation.renoNew') },
    { id: "renovated", label: t('valuation.renoRenovated') },
    { id: "good", label: t('valuation.renoGood') },
    { id: "needs-work", label: t('valuation.renoNeedsWork') },
    { id: "poor", label: t('valuation.renoPoor') }
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-6 py-12 bg-dark-bg">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center justify-center gap-4 mb-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-orange-brand/10 flex items-center justify-center shrink-0">
            <Home className="w-7 h-7 text-orange-brand" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white-text">{t('valuation.title')}</h1>
            <p className="text-gray-text mt-2 text-sm">{t('valuation.subtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          <div>
            <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.district')}</label>
            <div className="relative">
              <select name="district" value={formData.district} onChange={handleInputChange} required className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 pr-12 text-white-text outline-none focus:border-orange-brand transition-colors appearance-none cursor-pointer">
                <option value="" disabled>{t('valuation.district_ph')}</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.area')}</label>
              <input type="number" name="area" value={formData.area} onChange={handleInputChange} required min="10" className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 text-white-text outline-none focus:border-orange-brand transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.rooms')}</label>
              <input type="number" name="rooms" value={formData.rooms} onChange={handleInputChange} required min="1" className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 text-white-text outline-none focus:border-orange-brand transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.floor')}</label>
              <input type="number" name="floor_current" value={formData.floor_current} onChange={handleInputChange} required min="1" className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 text-white-text outline-none focus:border-orange-brand transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.total_floors')}</label>
              <input type="number" name="floor_total" value={formData.floor_total} onChange={handleInputChange} required min="1" className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 text-white-text outline-none focus:border-orange-brand transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-text mb-2">{t('valuation.year')}</label>
            <input type="number" name="year" value={formData.year} onChange={handleInputChange} required min="1800" max="2030" className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 text-white-text outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="pt-2 border-t border-gray-border mt-6">
            <label className="block text-sm font-medium text-gray-text mb-3 mt-4">{t('valuation.renovation')}</label>
            <div className="mb-4">
              <input type="file" accept="image/*" id="ai-photo" className="hidden" onChange={handleFileChange} disabled={isAnalyzing || isSubmitting}/>
              <label htmlFor="ai-photo" className={`flex items-center justify-center gap-3 w-full p-4 rounded-xl border-2 border-dashed transition-all cursor-pointer ${selectedFile ? 'border-green-500 bg-green-500/5' : 'border-gray-border hover:border-orange-brand bg-[#1A1A1A]'}`}>
                {selectedFile ? (
                  <><Check className="w-5 h-5 text-green-500" /><span className="text-sm font-medium text-green-500">{t('valuation.dragPhoto')}</span></>
                ) : (
                  <><Camera className="w-5 h-5 text-gray-text" /><span className="text-sm font-medium text-gray-text">{t('valuation.uploadPhoto')}</span></>
                )}
              </label>
            </div>
            <div className="relative">
              <select name="renovation" value={selectedFile ? "" : formData.renovation} onChange={handleInputChange} required={!selectedFile} disabled={!!selectedFile} className="w-full bg-[#1A1A1A] border border-gray-border rounded-xl p-4 pr-12 text-white-text outline-none focus:border-orange-brand transition-colors appearance-none disabled:opacity-50">
                {selectedFile ? <option value="">{t('valuation.auto_det')}</option> : (
                  <><option value="" disabled>{t('valuation.reno_ph')}</option>{renoOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}</>
                )}
              </select>
              {!selectedFile && <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />}
            </div>
          </div>

          <div className="pt-6">
            <Button type="submit" disabled={isAnalyzing || isSubmitting} className="w-full py-4 text-base font-bold flex items-center justify-center gap-3 disabled:opacity-70">
              {isAnalyzing || isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" />{t('valuation.btn_loading')}</>
              ) : (
                <>{t('valuation.calculate')}<ArrowRight className="w-5 h-5" /></>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}