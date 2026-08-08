import React, { useState } from 'react';
import { Slide } from '../types/presentation';
import { votingEngine } from '../utils/votingEngine';
import {
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  FileCode,
  CheckCircle2,
  AlertCircle,
  X,
  Copy,
  BookOpen,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TemplateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  slides: Slide[];
  onUpdateSlides?: (newSlides: Slide[]) => void;
}

export const TemplateManagerModal: React.FC<TemplateManagerModalProps> = ({
  isOpen,
  onClose,
  slides,
  onUpdateSlides,
}) => {
  const [copied, setCopied] = useState(false);
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle Export Template JSON
  const handleExportTemplate = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(slides, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `template_apresentacao_ifpe_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Handle Copy JSON Code to Clipboard
  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(slides, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Handle Import Custom Presentation JSON
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (onUpdateSlides) {
              onUpdateSlides(parsed);
              setImportStatus('Apresentação importada com sucesso!');
              setTimeout(() => setImportStatus(null), 3000);
            }
          } else {
            setImportStatus('Erro: O arquivo JSON deve conter um array de slides.');
          }
        } catch (err) {
          setImportStatus('Erro de sintaxe no arquivo JSON.');
        }
      };
    }
  };

  // Reset Session Voting Data
  const handleResetSessionData = () => {
    votingEngine.resetVotes();
    setResetConfirmed(true);
    setTimeout(() => setResetConfirmed(false), 3000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-bg-surface rounded-3xl shadow-2xl border border-border-subtle w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="px-6 py-5 bg-bg-surface-alt border-b border-border-subtle text-text-primary flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-accent-primary/15 flex items-center justify-center border border-accent-primary/30">
                <Layers className="w-5 h-5 text-accent-primary" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2 font-display">
                  Gerenciador de Template de Apresentação
                </h2>
                <p className="text-xs text-text-secondary font-medium">
                  Exporte, reutilize e personalize este modelo interativo
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-bg-base hover:bg-bg-surface-alt border border-border-subtle flex items-center justify-center text-text-primary transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-text-primary">

            {/* Status Feedback Banner */}
            {importStatus && (
              <div className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-bold ${
                importStatus.startsWith('Erro')
                  ? 'bg-accent-alert/10 border-accent-alert/30 text-accent-alert'
                  : 'bg-accent-primary/10 border-accent-primary/30 text-accent-primary'
              }`}>
                {importStatus.startsWith('Erro') ? (
                  <AlertCircle className="w-5 h-5 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                )}
                <span>{importStatus}</span>
              </div>
            )}

            {resetConfirmed && (
              <div className="p-4 rounded-2xl bg-accent-primary/10 border border-accent-primary/30 text-accent-primary flex items-center gap-3 text-xs font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Votações e perguntas zeradas! A apresentação está pronta para uma nova turma.</span>
              </div>
            )}

            {/* Template Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Card 1: Save Template JSON */}
              <div className="p-5 rounded-2xl bg-bg-surface-alt border border-border-subtle flex flex-col justify-between space-y-4 hover:border-accent-primary/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2.5 text-text-primary font-extrabold text-sm mb-1">
                    <Download className="w-4 h-4 text-accent-primary" />
                    <span>Baixar Modelo JSON</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Faça o download dos {slides.length} slides completos com todas as enquetes, nuvens de palavras e notas do apresentador em formato JSON.
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleExportTemplate}
                    className="flex-1 bg-accent-primary hover:brightness-110 text-text-on-accent font-extrabold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar JSON (.json)</span>
                  </button>

                  <button
                    onClick={handleCopyJson}
                    className="bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary font-bold p-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                    title="Copiar Código JSON"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-accent-primary" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Card 2: Import Custom Template */}
              <div className="p-5 rounded-2xl bg-bg-surface-alt border border-border-subtle flex flex-col justify-between space-y-4 hover:border-accent-primary/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2.5 text-text-primary font-extrabold text-sm mb-1">
                    <Upload className="w-4 h-4 text-accent-primary" />
                    <span>Carregar Nova Apresentação</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Importe um arquivo de template JSON para carregar uma nova estrutura de aula ou disciplinas alternativas.
                  </p>
                </div>

                <label className="bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary font-extrabold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                  <Upload className="w-4 h-4 text-accent-primary" />
                  <span>Selecionar Arquivo JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Card 3: Reset Classroom Session */}
              <div className="p-5 rounded-2xl bg-bg-surface-alt border border-border-subtle flex flex-col justify-between space-y-4 hover:border-accent-alert/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2.5 text-text-primary font-extrabold text-sm mb-1">
                    <RotateCcw className="w-4 h-4 text-accent-alert" />
                    <span>Zerar Votação & Interações</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Limpe todas as respostas da turma anterior (enquetes, nuvem de palavras, quizzes e Q&A) para reiniciar a aula limpa.
                  </p>
                </div>

                <button
                  onClick={handleResetSessionData}
                  className="bg-accent-alert hover:brightness-110 text-text-on-accent font-extrabold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Zerar Dados da Votação</span>
                </button>
              </div>

              {/* Card 4: Template Guidelines */}
              <div className="p-5 rounded-2xl bg-accent-primary/10 border border-accent-primary/25 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2.5 text-text-primary font-extrabold text-sm mb-1">
                    <BookOpen className="w-4 h-4 text-accent-primary" />
                    <span>Estrutura Padronizada</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Este modelo utiliza uma paleta institucional (verde/âmbar/ciano), grid construtivo e suporte a 5 tipos de interatividade em tempo real.
                  </p>
                </div>

                <div className="text-[11px] font-bold text-accent-primary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Pronto para Reuso Acadêmico</span>
                </div>
              </div>

            </div>

            {/* Template JSON Schema Spec Preview */}
            <div className="p-5 rounded-2xl bg-bg-base border border-border-subtle text-text-secondary space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between text-text-secondary font-sans text-xs border-b border-border-subtle pb-2">
                <span className="font-extrabold flex items-center gap-2 text-text-primary">
                  <FileCode className="w-4 h-4 text-accent-primary" />
                  Esquema dos Slides (JSON Schema)
                </span>
                <span>{slides.length} Slides Carregados</span>
              </div>
              <pre className="max-h-40 overflow-y-auto text-[11px] text-accent-primary leading-relaxed bg-bg-surface-alt p-3 rounded-xl border border-border-subtle">
{`[
  {
    "id": 1,
    "type": "title",
    "title": "METODOLOGIA DE PESQUISA",
    "subtitle": "Guia Prático para Trabalhos Acadêmicos",
    "section": "Abertura",
    "speakerNotes": "Boas-vindas à aula..."
  },
  {
    "id": 3,
    "type": "poll",
    "widget": {
      "type": "poll",
      "question": "Sua principal dificuldade?",
      "options": [{ "id": "1", "label": "Escolha do tema" }]
    }
  }
]`}
              </pre>
            </div>

          </div>

          {/* Footer Close Button */}
          <div className="px-6 py-4 bg-bg-surface-alt border-t border-border-subtle flex justify-end shrink-0">
            <button
              onClick={onClose}
              className="bg-bg-base hover:bg-bg-surface-alt border border-border-subtle text-text-primary font-extrabold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Concluir & Fechar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
