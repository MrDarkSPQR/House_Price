import { useState } from "react";
import { X, Mail, Lock, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", confirmPassword: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-dark-bg/95 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-card border border-gray-border rounded-[15px] p-8 max-w-md w-full mx-4 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-text hover:text-white-text transition-colors cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-semibold text-white-text text-center mb-6">
          {t('auth.welcome')}
        </h2>

        <div className="flex mb-8 border-b border-gray-border">
          <button onClick={() => setActiveTab("signin")} className={`flex-1 pb-3 text-sm font-medium tracking-wide transition-colors cursor-pointer ${activeTab === "signin" ? "text-orange-brand border-b-2 border-orange-brand" : "text-gray-text hover:text-white-text"}`}>
            {t('auth.signIn')}
          </button>
          <button onClick={() => setActiveTab("register")} className={`flex-1 pb-3 text-sm font-medium tracking-wide transition-colors cursor-pointer ${activeTab === "register" ? "text-orange-brand border-b-2 border-orange-brand" : "text-gray-text hover:text-white-text"}`}>
            {t('auth.register')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {activeTab === "register" && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
              <input type="text" value={formData.name} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} placeholder={t('auth.fullName')} className="w-full pl-12 pr-4 py-3 bg-dark-bg border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <input type="email" value={formData.email} onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))} placeholder={t('auth.email')} className="w-full pl-12 pr-4 py-3 bg-dark-bg border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
            <input type="password" value={formData.password} onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))} placeholder={t('auth.password')} className="w-full pl-12 pr-4 py-3 bg-dark-bg border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          {activeTab === "register" && (
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-brand" />
              <input type="password" value={formData.confirmPassword} onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))} placeholder={t('auth.confirmPassword')} className="w-full pl-12 pr-4 py-3 bg-dark-bg border border-gray-border text-white-text placeholder:text-gray-text text-sm rounded-[15px] focus:outline-none focus:border-orange-brand transition-colors" />
            </div>
          )}

          <Button type="submit" className="w-full mt-4 py-4">
            {activeTab === "signin" ? t('auth.signIn') : t('auth.createAccount')}
          </Button>
        </form>
      </div>
    </div>
  );
}