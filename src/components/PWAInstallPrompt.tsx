
import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);

  useEffect(() => {
    // Détecte si l'application est déjà installée
    const checkIfInstalled = () => {
      // En mode standalone = déjà installé
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        return true;
      }
      return false;
    };

    // Vérifie au chargement
    if (checkIfInstalled()) return;

    // Capture l'événement d'installation avant qu'il ne soit affiché
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    // Détecte quand l'utilisateur installe la PWA
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
      toast.success("TopCenter a été installé avec succès !");
    };

    // Ajoute les écouteurs d'événements
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Nettoie les écouteurs d'événements
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') toast.success("Installation de TopCenter demandée.");
    } catch {
      toast.error("Le navigateur n’a pas pu ouvrir l’installation.");
    } finally {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  // Ne rien afficher si l'app est déjà installée ou n'est pas installable
  if (isInstalled || !isInstallable) return null;

  return (
    <div className="flex items-center">
      <Button 
        onClick={handleInstallClick}
        type="button"
        variant="outline"
        className="min-h-11 gap-2 border-slate-600 bg-transparent text-slate-200 hover:bg-slate-800 hover:text-white"
      >
        <Download className="h-4 w-4" />
        <span>Installer l'application</span>
      </Button>
    </div>
  );
};

export default PWAInstallPrompt;
