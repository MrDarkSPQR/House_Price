import { useState } from "react";
import { X, Mail, Lock, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (token: string, tokens: number, email: string) => void;
}

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    
    if (activeTab === "register" && password !== confirmPassword) {
      setErrorMsg(t('auth.mismatch'));
      return;
    }
    setIsLoading(true);

    try {
      if (activeTab === "register") {
        const res = await fetch("http://127.0.0.1:8000/api/register", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Error");
        setActiveTab("signin");
        setErrorMsg(t('auth.success'));
      }

      const res = await fetch("http://127.0.0.1:8000/api/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      
      onSuccess(data.access_token, data.tokens, data.email);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-dark-bg/95 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-[#141414] border border-gray-border rounded-[20px] p-8 max-w-md w-full mx-4 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-text hover:text-white-text transition-colors cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-white-text text-center mb-8">
          {activeTab === "signin" ? t('auth.welcome') : t('auth.createAccount')}
        </h2>

        <div className="flex mb-8 border-b border-gray-border">
          <button onClick={() => {setActiveTab("signin"); setErrorMsg("");}} className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-colors cursor-pointer ${activeTab === "signin" ? "text-orange-brand border-b-2 border-orange-brand" : "text-gray-text hover:text-white-text"}`}>
            {t('auth.signIn').toUpperCase()}
          </button>
          <button onClick={() => {setActiveTab("register"); setErrorMsg("");}} className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-colors cursor-pointer ${activeTab === "register" ? "text-orange-brand border-b-2 border-orange-brand" : "text-gray-text hover:text-white-text"}`}>
            {t('auth.register').toUpperCase()}
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-500 text-sm text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.email')} className="w-full pl-12 pr-4 py-4 bg-[#1A1A1A] border border-gray-border text-white-text placeholder:text-gray-500 text-sm rounded-xl focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.password')} className="w-full pl-12 pr-4 py-4 bg-[#1A1A1A] border border-gray-border text-white-text placeholder:text-gray-500 text-sm rounded-xl focus:outline-none focus:border-orange-brand transition-colors" />
          </div>

          {activeTab === "register" && (
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t('auth.confirmPassword')} className="w-full pl-12 pr-4 py-4 bg-[#1A1A1A] border border-gray-border text-white-text placeholder:text-gray-500 text-sm rounded-xl focus:outline-none focus:border-orange-brand transition-colors" />
            </div>
          )}

          <Button type="submit" disabled={isLoading} className="w-full mt-2 py-4 flex justify-center items-center gap-2 text-base font-bold">
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (activeTab === "signin" ? t('auth.signIn').toUpperCase() : t('auth.register').toUpperCase())}
          </Button>
        </form>
      </div>
    </div>
  );
}