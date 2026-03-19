import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Smartphone, Check } from "lucide-react";
import { motion } from "framer-motion";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const Install = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 pb-20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-center"
      >
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl gradient-sporty">
          <Smartphone className="h-10 w-10 text-primary-foreground" />
        </div>
        <h1 className="font-display text-2xl text-foreground">Instalar Partidas</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Adiciona a app ao teu telemóvel para acesso rápido
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-sm"
      >
        <Card className="p-6">
          {isInstalled ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="font-medium text-foreground">App já instalada!</p>
              <p className="text-sm text-muted-foreground">Abre a app a partir do ecrã inicial.</p>
            </div>
          ) : isIOS ? (
            <div className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                No Safari, toca em{" "}
                <span className="font-medium text-foreground">Partilhar</span> (ícone ↑) e depois{" "}
                <span className="font-medium text-foreground">"Adicionar ao ecrã principal"</span>.
              </p>
            </div>
          ) : deferredPrompt ? (
            <Button
              onClick={handleInstall}
              className="w-full gap-2 gradient-sporty border-0 text-primary-foreground"
              size="lg"
            >
              <Download className="h-5 w-5" />
              Instalar App
            </Button>
          ) : (
            <div className="space-y-3 text-center">
              <p className="text-sm text-muted-foreground">
                Abre esta página no browser do telemóvel e usa o menu para{" "}
                <span className="font-medium text-foreground">"Instalar app"</span> ou{" "}
                <span className="font-medium text-foreground">"Adicionar ao ecrã principal"</span>.
              </p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
};

export default Install;
