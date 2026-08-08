import React from 'react';
import { SlideData } from '../types/presentation';
import { AppLogo } from './AppLogo';
import {
  Printer,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Sparkles,
  ListChecks,
  Award,
} from 'lucide-react';

interface StudentSummaryPageProps {
  slides: SlideData[];
}

const WidgetSummary: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const widget = slide.widget;
  if (!widget) return null;

  if (widget.type === 'quiz') {
    const correct = widget.options.find((o) => o.isCorrect);
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-start gap-2 text-sm font-bold text-slate-800">
          <Award className="w-4 h-4 text-[#00913f] mt-0.5 shrink-0" />
          <span>{widget.question}</span>
        </div>
        <ul className="pl-6 space-y-1">
          {widget.options.map((opt) => (
            <li
              key={opt.id}
              className={`text-sm ${opt.isCorrect ? 'font-extrabold text-[#00913f]' : 'text-slate-600'}`}
            >
              {opt.isCorrect ? '✓ ' : '– '}
              {opt.label}
            </li>
          ))}
        </ul>
        {widget.explanation && (
          <p className="pl-6 text-xs text-slate-500 italic">{widget.explanation}</p>
        )}
        {!correct && null}
      </div>
    );
  }

  if (widget.type === 'poll') {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-start gap-2 text-sm font-bold text-slate-800">
          <ListChecks className="w-4 h-4 text-[#00913f] mt-0.5 shrink-0" />
          <span>{widget.question}</span>
        </div>
        <ul className="pl-6 space-y-1">
          {widget.options.map((opt) => (
            <li
              key={opt.id}
              className={`text-sm ${opt.isCorrect ? 'font-extrabold text-[#00913f]' : 'text-slate-600'}`}
            >
              {opt.isCorrect ? '✓ ' : '– '}
              {opt.label}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (widget.type === 'scale') {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-start gap-2 text-sm font-bold text-slate-800">
          <HelpCircle className="w-4 h-4 text-[#00913f] mt-0.5 shrink-0" />
          <span>{widget.question}</span>
        </div>
        <ul className="pl-6 space-y-1">
          {widget.statements.map((s, i) => (
            <li key={i} className="text-sm text-slate-600">
              – {s}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // wordcloud / ideawall — just the reflection prompt
  return (
    <div className="mt-3 flex items-start gap-2 text-sm font-bold text-slate-800">
      <MessageSquare className="w-4 h-4 text-[#00913f] mt-0.5 shrink-0" />
      <span>{widget.question}</span>
    </div>
  );
};

const ContentSummary: React.FC<{ slide: SlideData }> = ({ slide }) => {
  const { content } = slide;
  if (!content) return null;

  switch (content.type) {
    case 'content_topics':
      return (
        <div className="space-y-2">
          {content.instruction && (
            <p className="text-sm text-slate-700 font-medium">{content.instruction}</p>
          )}
          <ul className="space-y-1.5">
            {(content.topics as string[] | undefined)?.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#00913f] mt-0.5 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'content_image':
      return (
        <div className="space-y-1.5">
          <ul className="space-y-1.5">
            {(content.bullets as string[] | undefined)?.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00913f] mt-1.5 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          {content.imageCaption && (
            <p className="text-xs text-slate-400 italic">{content.imageCaption}</p>
          )}
        </div>
      );

    case 'grid_2x2':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(content.quadrants as Array<{ title: string; desc: string }> | undefined)?.map(
            (q, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-extrabold text-slate-900">{q.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{q.desc}</div>
              </div>
            )
          )}
        </div>
      );

    case 'paragraph_breakdown':
      return (
        <div className="space-y-2">
          {content.source && (
            <p className="text-xs text-slate-400 italic">{content.source}</p>
          )}
          {(
            content.parts as
              | Array<{ label: string; text: string; className?: string }>
              | undefined
          )?.map((p, i) => (
            <p key={i} className="text-sm text-slate-700">
              <span className="font-extrabold text-[#00913f]">{p.label}: </span>
              {p.text}
            </p>
          ))}
        </div>
      );

    case 'flow_diagram':
      return (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
            {(
              content.steps as Array<{ label: string; sublabel?: string }> | undefined
            )?.map((s, i, arr) => (
              <React.Fragment key={i}>
                <span className="font-bold text-slate-800">
                  {s.label}
                  {s.sublabel && <span className="font-normal text-slate-500"> ({s.sublabel})</span>}
                </span>
                {i < arr.length - 1 && <span className="text-[#00913f] font-bold">→</span>}
              </React.Fragment>
            ))}
          </div>
          {content.caption && (
            <p className="text-xs text-slate-400 italic">{content.caption}</p>
          )}
        </div>
      );

    case 'interactive_prompt':
      return content.description ? (
        <p className="text-sm text-slate-700 font-medium">{content.description}</p>
      ) : null;

    default:
      return null;
  }
};

export const StudentSummaryPage: React.FC<StudentSummaryPageProps> = ({ slides }) => {
  const cover = slides.find((s) => s.content?.type === 'cover');
  const rest = slides.filter((s) => s.content?.type !== 'cover');

  return (
    <div className="light-surface min-h-screen bg-slate-100 print:bg-white">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .summary-card { break-inside: avoid; box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Top bar (hidden when printing) */}
      <div className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-3xl mx-auto px-5 py-3 flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar à apresentação
          </a>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-[#00913f] hover:bg-[#007a35] text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" /> Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-8 space-y-5">
        {/* Header */}
        <div className="summary-card bg-white rounded-3xl border border-slate-200 p-8 border-t-8 border-t-[#00913f] shadow-sm">
          <AppLogo variant="full" />
          <h1 className="text-3xl font-extrabold text-slate-900 mt-6 font-heading leading-tight">
            {cover?.title || 'Resumo da Aula'}
          </h1>
          {cover?.subtitle && (
            <p className="text-base font-semibold text-slate-600 mt-1">{cover.subtitle}</p>
          )}
          <p className="text-xs font-bold text-[#00913f] mt-4 uppercase tracking-wide">
            {cover?.content?.institution || 'Sua Instituição'} — {cover?.content?.author || 'Professor(a)'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Material de apoio gerado a partir da apresentação interativa • {rest.length} tópicos
          </p>
        </div>

        {/* Slide-by-slide recap */}
        {rest.map((slide) => (
          <div
            key={slide.id}
            className="summary-card bg-white rounded-2xl border border-slate-200 p-6 shadow-xs"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[#00913f]" />
              <span className="text-[11px] font-extrabold text-[#00913f] uppercase tracking-wider">
                {slide.category}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 font-heading">{slide.title}</h2>
            {slide.subtitle && (
              <p className="text-sm font-semibold text-slate-500 mt-0.5">{slide.subtitle}</p>
            )}
            <div className="mt-3">
              <ContentSummary slide={slide} />
              <WidgetSummary slide={slide} />
            </div>
          </div>
        ))}

        <div className="no-print flex items-center justify-center gap-2 text-xs text-slate-400 font-semibold pt-4 pb-8">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gerado automaticamente a partir da apresentação interativa</span>
        </div>
      </div>
    </div>
  );
};
