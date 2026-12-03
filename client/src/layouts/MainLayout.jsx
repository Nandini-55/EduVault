import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export const MainLayout = ({ children }) => {
  const { toast, dismissToast } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FC]">
      <Navbar />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`glass-overlay flex items-start gap-3 rounded-[14px] border px-4 py-3 shadow-glass ${
              toast.type === 'error'
                ? 'border-rose-200 text-rose-800'
                : toast.type === 'info'
                ? 'border-[#A5A0D5] text-[#26334A]'
                : 'border-emerald-200 text-emerald-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            ) : toast.type === 'info' ? (
              <Info className="h-5 w-5 shrink-0 text-[#6C63B5] mt-0.5" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={dismissToast}
              className="ml-2 text-[#727B8C] hover:text-[#26334A]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
