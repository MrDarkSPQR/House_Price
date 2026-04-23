import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapPin, Maximize, DoorOpen, Building, Paintbrush, ChevronDown, UploadCloud, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Valuation() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [formData, setFormData] = useState({
    district: "", area: "", rooms: "", floor: "", renovation: "",
  });
  
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/result', { state: formData });
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedPhoto(e.target.files[0]);
    }
  };

  const isFormValid = formData.district && formData.area && formData.rooms && formData.floor && (formData.renovation || selectedPhoto);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <button onClick={() => navigate('/')} className="text-xs uppercase tracking-wider text-gray-text hover:text-white-text transition-colors cursor-pointer">
            {t('valuation.back')}
          </button>
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-white-text mb-2 text-center">
          {t('valuation.title')}
        </h2>
        <p className="text-sm text-gray-text mb-8 text-center">
          {t('valuation.subtitle')}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
        <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <select value={formData.district} onChange={(e) => handleChange("district", e.target.value)} className="w-full pl-12 pr-10 py-4 bg-gray-card border border-gray-border text-white-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors appearance-none cursor-pointer">
              <option value="" disabled className="text-gray-text">{t('valuation.district')}</option>
              <option value="center">{t('valuation.distCenter')}</option>
              <option value="bam">{t('valuation.distBam')}</option>
              <option value="bozdosh">{t('valuation.distBozdosh')}</option>
              <option value="shahta">{t('valuation.distShahta')}</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-text pointer-events-none" />
          </div>

          <div className="relative">
            <Maximize className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <input type="number" value={formData.area} onChange={(e) => handleChange("area", e.target.value)} placeholder={t('valuation.area')} className="w-full pl-12 pr-4 py-4 bg-gray-card border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="relative">
            <DoorOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <input type="number" value={formData.rooms} onChange={(e) => handleChange("rooms", e.target.value)} placeholder={t('valuation.rooms')} className="w-full pl-12 pr-4 py-4 bg-gray-card border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="relative">
            <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <input type="number" value={formData.floor} onChange={(e) => handleChange("floor", e.target.value)} placeholder={t('valuation.floor')} className="w-full pl-12 pr-4 py-4 bg-gray-card border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="relative">
            <Paintbrush className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <select value={formData.renovation} onChange={(e) => handleChange("renovation", e.target.value)} className="w-full pl-12 pr-10 py-4 bg-gray-card border border-gray-border text-white-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors appearance-none cursor-pointer">
              <option value="" disabled className="text-gray-text">{t('valuation.renovation')}</option>
              <option value="new">{t('valuation.renoNew')}</option>
              <option value="renovated">{t('valuation.renoRenovated')}</option>
              <option value="good">{t('valuation.renoGood')}</option>
              <option value="needs-work">{t('valuation.renoNeedsWork')}</option>
              <option value="poor">{t('valuation.renoPoor')}</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-text pointer-events-none" />
          </div>

          <div className="relative border-2 border-dashed border-gray-border hover:border-orange-brand transition-colors rounded-[15px] bg-dark-bg p-6 text-center cursor-pointer overflow-hidden group">
            <input 
              type="file" 
              accept="image/*"
              onChange={handlePhotoUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
            />
            <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
              {selectedPhoto ? (
                <>
                  <ImageIcon className="w-8 h-8 text-orange-brand" />
                  <span className="text-sm text-white-text font-medium truncate max-w-[200px]">
                    {selectedPhoto.name}
                  </span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-gray-text group-hover:text-orange-brand transition-colors" />
                  <span className="text-sm text-white-text font-medium">
                    {t('valuation.uploadPhoto')}
                  </span>
                  <span className="text-xs text-gray-text">
                    {t('valuation.dragPhoto')}
                  </span>
                </>
              )}
            </div>
          </div>

          <Button type="submit" disabled={!isFormValid} className="w-full mt-2 py-4">
            {t('valuation.calculate')}
          </Button>
        </form>
      </div>
    </div>
  );
}