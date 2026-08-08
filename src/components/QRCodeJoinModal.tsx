import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, X, Copy, Check, Smartphone, ExternalLink, Sparkles, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QRCodeJoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  joinUrl?: string;
}

export const QRCodeJoinModal: React.FC<QRCodeJoinModalProps> = ({
  isOpen,
  onClose,
  joinUrl,
}) => {
  const [copied, setCopied] = useState(false);

  // Automatically construct student view URL with ?view=student parameter
  const getStudentUrl = () => {
    if (joinUrl) {
      try {
        const url = new URL(joinUrl);
        url.searchParams.set('view', 'student');
        return url.toString();
      } catch {
        return joinUrl;
      }
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'student');
      return url.toString();
    }
    return 'https://menti.ifpe.br?view=student';
  };

  const currentUrl = getStudentUrl();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-bg-surface border border-border-subtle rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden relative"
          >
            {/* Header */}
            <div className="bg-bg-surface-alt border-b border-border-subtle text-text-primary p-6 relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-accent-primary/15 border border-accent-primary/30 flex items-center justify-center text-accent-primary">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold font-display leading-tight">
                    Conectar Dispositivo Móvel
                  </h3>
                  <p className="text-xs font-semibold text-text-secondary">
                    Escaneie para participar ao vivo
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 flex flex-col items-center text-center space-y-6">
              {/* QR Code Container — kept on a solid white plate: scan reliability on
                  projectors/phones needs real light/dark contrast, not the dark theme's palette */}
              <div className="relative p-6 bg-white rounded-3xl border-2 border-accent-glow/40 shadow-[0_0_24px_oklch(78%_0.17_195_/_0.2)] flex items-center justify-center group">
                <div className="absolute -top-3 bg-accent-primary text-text-on-accent px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                  <Wifi className="w-3 h-3" /> Conexão Direta
                </div>

                <QRCodeSVG
                  value={currentUrl}
                  size={320}
                  bgColor={"#ffffff"}
                  fgColor={"#00913f"}
                  level={"H"}
                  includeMargin={true}
                />
              </div>

              {/* Direct Link — large and readable for students to type manually */}
              <div className="w-full bg-bg-surface-alt p-4 rounded-2xl border border-border-subtle space-y-2">
                <div className="text-[10px] font-extrabold text-text-secondary uppercase tracking-widest">
                  Ou digite o link no navegador:
                </div>
                <div className="font-display font-black text-accent-primary text-base md:text-lg break-all leading-snug">
                  {currentUrl}
                </div>
                <button
                  onClick={handleCopy}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl bg-accent-primary hover:brightness-110 text-text-on-accent font-extrabold text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copiar Link
                    </>
                  )}
                </button>
              </div>

              {/* Instructions */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bg-base border border-border-subtle text-text-primary font-bold text-xs">
                  <Smartphone className="w-4 h-4 text-accent-primary" />
                  Abra a câmera do celular para escanear
                </div>
                <p className="text-xs font-semibold text-text-secondary max-w-xs">
                  Os estudantes responderão às enquetes, nuvens de palavras e quiz diretamente no celular.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-bg-surface-alt border-t border-border-subtle flex items-center justify-between text-xs text-text-secondary font-semibold">
              <span className="flex items-center gap-1.5 text-accent-primary font-bold">
                <Sparkles className="w-4 h-4 text-accent-primary" /> Sessão Ativa
              </span>
              <button
                onClick={onClose}
                className="text-text-secondary hover:text-text-primary font-bold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
