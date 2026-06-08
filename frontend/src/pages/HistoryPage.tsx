import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { History, ArrowLeft, Home, Trash2, AlertTriangle, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HistoryPage() {
  const { t } = useTranslation();
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    fetch("http://127.0.0.1:8000/api/history", {
      headers: { "Authorization": `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data)) setHistory(data);
      setIsLoading(false);
    })
    .catch(() => setIsLoading(false));
  }, [navigate]);

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    const token = localStorage.getItem("token");
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/history/${itemToDelete}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        setHistory(prev => prev.filter(item => item._id !== itemToDelete));
        showToast(t('history.item_deleted', 'Запис успішно видалено!'), 'success');
      } else {
        showToast(t('history.deleteError', 'Не вдалося видалити запис'), 'error');
      }
    } catch (error) {
      showToast(t('history.deleteError', 'Помилка сервера'), 'error');
    } finally {
      setItemToDelete(null); 
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] p-6 md:p-12 bg-dark-bg relative">
      <div className="max-w-4xl mx-auto">
        <Button onClick={() => navigate(-1)} className="mb-8 bg-transparent border border-gray-border text-gray-text hover:text-white-text hover:bg-[#1A1A1A] shadow-none">
          <ArrowLeft className="w-4 h-4 mr-2" /> {t('history.back')}
        </Button>
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-orange-brand/10 flex items-center justify-center">
            <History className="w-6 h-6 text-orange-brand" />
          </div>
          <h1 className="text-3xl font-bold text-white-text">{t('history.title')}</h1>
        </div>

        {isLoading ? (
          <p className="text-gray-text">{t('history.loading')}</p>
        ) : history.length === 0 ? (
          <div className="bg-[#1A1A1A] border border-gray-border rounded-2xl p-12 text-center">
            <p className="text-gray-text text-lg">{t('history.empty')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {history.map((item, i) => (
              <div 
                key={item._id || i} 
                className="bg-[#1A1A1A] p-6 rounded-2xl border border-gray-border flex flex-col md:flex-row justify-between md:items-center gap-4 hover:border-orange-brand transition-colors cursor-pointer relative group" 
                onClick={() => navigate('/result', { state: { ...item.data, isHistory: true, price: item.price, similar_properties: item.similar_properties || [] } })}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1 hidden sm:block"><Home className="w-5 h-5 text-gray-500" /></div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">{new Date(item.date).toLocaleString('uk-UA')}</p>
                    <p className="text-xl font-bold text-white-text">{item.data?.district || 'Невідомо'}</p>
                    <p className="text-sm text-gray-text mt-1">
                      {item.data?.area} м² • {item.data?.rooms} {t('valuation.rooms')} • {t('valuation.floor')} {item.data?.floor_current}/{item.data?.floor_total}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-left md:text-right border-t border-gray-border md:border-0 pt-4 md:pt-0">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{t('result.estimatedValue')}</p>
                    <p className="text-2xl font-bold text-orange-brand">₴ {item.price?.toLocaleString('uk-UA')}</p>
                  </div>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); setItemToDelete(item._id); }}
                    className="p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title={t('history.delete', 'Видалити')}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1A1A1A] border border-gray-border rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-white-text">Підтвердження</h3>
            </div>
            <p className="text-gray-text mb-6">{t('history.confirmDelete', 'Ви впевнені, що хочете видалити цю оцінку?')}</p>
            <div className="flex gap-3 justify-end">
              <Button onClick={() => setItemToDelete(null)} className="bg-transparent border border-gray-border text-white-text hover:bg-gray-800">
                Скасувати
              </Button>
              <Button onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white shadow-none">
                Видалити
              </Button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border transition-all animate-in slide-in-from-bottom-5 ${toast.type === 'success' ? 'bg-[#1A1A1A] border-green-500/30 text-green-400' : 'bg-[#1A1A1A] border-red-500/30 text-red-400'}`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <X className="w-5 h-5" />}
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}
    </div>
  );
}