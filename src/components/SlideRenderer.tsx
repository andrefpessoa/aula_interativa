import React from 'react';
import { SlideData, PresentationState } from '../types/presentation';
import { AppLogo } from './AppLogo';
import { votingEngine } from '../utils/votingEngine';
import { PollBarChart } from './widgets/PollBarChart';
import { WordCloudWidget } from './widgets/WordCloudWidget';
import { QuizWidget } from './widgets/QuizWidget';
import { ScaleRatingWidget } from './widgets/ScaleRatingWidget';
import { IdeaWallWidget } from './widgets/IdeaWallWidget';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Search,
  Sparkles,
  CheckCircle,
  ShieldAlert,
  GraduationCap,
  ExternalLink,
  MapPin,
  Compass,
  Globe,
  Navigation,
  QrCode,
  Smartphone,
  UserCheck,
  Users,
  FileText,
  Megaphone,
  ClipboardCheck,
  BookOpen,
  EyeOff,
  Building2,
  Landmark,
  type LucideIcon,
} from 'lucide-react';

// Icon registry for flow_diagram steps — referenced by name from deck data
// (e.g. step.icon = 'GraduationCap') so content authors pick a figure per role.
const FLOW_STEP_ICONS: Record<string, LucideIcon> = {
  GraduationCap,
  UserCheck,
  Users,
  FileText,
  Megaphone,
  ClipboardCheck,
  BookOpen,
  EyeOff,
  Building2,
  Landmark,
};

interface SlideRendererProps {
  slide: SlideData;
  state?: PresentationState;
  courseLabel?: string;
}

export const SlideRenderer: React.FC<SlideRendererProps> = ({ slide, state, courseLabel = 'Sua Instituição' }) => {
  const { content, category, title } = slide;
  const slideIndex = slide.id - 1;
  const currentState = state || votingEngine.getState();
  const widget = slide.widget;
  const studentJoinUrl =
    typeof window !== 'undefined'
      ? (() => {
          const url = new URL(window.location.href);
          url.searchParams.set('view', 'student');
          return url.toString();
        })()
      : 'https://menti.ifpe.br?view=student';

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-3 md:p-6 relative overflow-hidden">
      {/* Subtle Geometric Background Glow (Terminal HUD Theme) */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-accent-primary/5 rounded-full -mr-28 -mt-28 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-glow/5 rounded-full -ml-28 -mb-28 pointer-events-none"></div>

      {/* Slide Content Outer Card */}
      <div className="w-full h-full max-w-[1600px] bg-bg-surface border border-border-subtle rounded-3xl p-8 md:p-12 shadow-sm flex flex-col justify-between relative z-10 overflow-y-auto">

        {/* Header Ribbon for Category */}
        <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-accent-primary inline-block animate-pulse"></span>
            <span className="text-xs font-bold text-accent-primary uppercase tracking-widest font-heading">
              {category}
            </span>
          </div>
          <div className="text-xs font-bold text-text-secondary font-mono">
            SLIDE {slide.id}
          </div>
        </div>

        {/* Dynamic Body Content according to Payload Type */}
        <div className="flex-1 flex flex-col justify-center my-auto">
          {/* 1. COVER / HEADING SLIDE */}
          {content.type === 'cover' && (
            <div className="flex flex-col md:flex-row items-center justify-between gap-10 my-auto">
              <div className="flex-1 text-left space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-primary/10 text-accent-primary font-extrabold text-xs uppercase tracking-wider">
                  <GraduationCap className="w-4 h-4" />
                  {courseLabel}
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-text-primary leading-[1.15] tracking-tight font-heading">
                  {title}
                </h1>
                {slide.subtitle && (
                  <p className="text-lg md:text-xl font-semibold text-text-secondary">
                    {slide.subtitle}
                  </p>
                )}
                <div className="pt-4 border-t border-border-subtle flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent-primary text-text-on-accent flex items-center justify-center font-bold text-lg shadow-md">
                    PR
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-text-primary">
                      {content.author || 'Professor(a)'}
                    </div>
                    <div className="text-xs font-semibold text-accent-primary">
                      {content.institution || 'Sua Instituição'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-80 bg-accent-primary/5 p-5 rounded-3xl border border-accent-primary/20 flex flex-col items-center justify-center text-center shadow-xs space-y-3">
                <AppLogo variant="dark" className="scale-100" />

                {/* QR Code generator box for cover — kept on a solid white plate:
                    scan reliability on projectors/phones needs real light/dark
                    contrast, not the dark theme's palette. */}
                <div className="bg-white p-3 rounded-2xl border border-accent-glow/40 shadow-[0_0_16px_oklch(78%_0.17_195_/_0.15)] flex flex-col items-center w-full">
                  <QRCodeSVG
                    value={studentJoinUrl}
                    size={220}
                    bgColor={"#ffffff"}
                    fgColor={"#00913f"}
                    level={"H"}
                    includeMargin={false}
                  />
                  <div className="mt-2 text-[11px] font-extrabold text-[#00913f] flex items-center gap-1 uppercase tracking-wider">
                    <Smartphone className="w-3.5 h-3.5" /> Visão Estudante
                  </div>
                  <div className="mt-1.5 pt-1.5 border-t border-slate-200 w-full text-center text-[10px] font-mono font-bold text-slate-500 break-all">
                    {studentJoinUrl}
                  </div>
                </div>

                <div className="text-xs text-text-secondary font-semibold">
                  {content.instruction || 'Interactive Lesson & Real-Time Student Polls'}
                </div>
              </div>
            </div>
          )}

          {/* 2. CONTENT WITH IMAGE / MAP HIGHLIGHT */}
          {content.type === 'content_image' && (
            <div className="flex flex-col md:flex-row items-center gap-8 my-auto">
              <div className="flex-1 space-y-4">
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">{title}</h2>
                {slide.subtitle && (
                  <p className="text-sm font-bold text-accent-primary">{slide.subtitle}</p>
                )}
                <ul className="space-y-3">
                  {content.bullets?.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-text-secondary font-medium text-base">
                      <span className="w-2.5 h-2.5 rounded-full bg-accent-primary mt-1.5 shrink-0"></span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="w-full md:w-96 flex flex-col items-center gap-2">
                <div className="relative w-full h-64 rounded-3xl overflow-hidden shadow-lg border border-border-subtle bg-bg-base group">
                  <img
                    src={content.imageUrl}
                    alt={title}
                    className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Map Pin Target Indicator (Active for Slide 4 or highlighted pins) */}
                  {(content.highlightPin || slide.id === 4) && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-4 flex flex-col justify-between">
                      {/* Top Header Badge */}
                      <div className="flex justify-between items-start">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-text-primary text-[11px] font-mono border border-accent-glow/30">
                          <Compass className="w-3.5 h-3.5 text-accent-glow" />
                          00.0000° N, 00.0000° W
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-primary text-text-on-accent text-[10px] font-bold uppercase tracking-wider shadow-sm">
                          <Globe className="w-3 h-3" /> Região
                        </span>
                      </div>

                      {/* Pulsing pin target over the highlighted location on the map */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                        <div className="relative flex items-center justify-center">
                          <span className="absolute w-16 h-16 rounded-full bg-accent-alert/40 animate-ping"></span>
                          <span className="absolute w-10 h-10 rounded-full bg-accent-glow/50 animate-pulse"></span>
                          <div className="w-11 h-11 rounded-full bg-accent-alert border-2 border-white shadow-2xl flex items-center justify-center text-white z-10 animate-bounce">
                            <MapPin className="w-6 h-6 fill-white text-white" />
                          </div>
                        </div>
                      </div>

                      {/* Bottom Callout Badge */}
                      <div className="bg-bg-surface/95 backdrop-blur-md rounded-2xl p-3 shadow-xl border border-border-subtle flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-accent-alert/15 text-accent-alert flex items-center justify-center shrink-0">
                          <Navigation className="w-5 h-5 fill-accent-alert" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-extrabold text-text-primary truncate flex items-center gap-1.5">
                            <span>📍 {content.highlightPin?.title || "Local em destaque"}</span>
                          </div>
                          <div className="text-[11px] text-accent-primary font-semibold truncate">
                            {content.highlightPin?.subtitle || "Descrição do local"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {content.imageCaption && (
                  <span className="text-xs text-text-secondary font-semibold text-center mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-accent-alert inline" /> {content.imageCaption}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 3. CONTENT WITH TOPICS */}
          {content.type === 'content_topics' && (
            <div className="max-w-4xl mx-auto my-auto space-y-6 w-full">
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">{title}</h2>
                {slide.subtitle && <p className="text-base font-semibold text-accent-primary">{slide.subtitle}</p>}
              </div>
              {content.instruction && (
                <p className="text-sm md:text-base text-text-primary font-medium bg-accent-primary/10 p-4 rounded-2xl border border-accent-primary/25">
                  {content.instruction}
                </p>
              )}
              <div className="space-y-3">
                {content.topics?.map((top: string, i: number) => (
                  <div key={i} className="p-4 bg-bg-surface-alt border border-border-subtle rounded-2xl flex items-start gap-3 shadow-2xs">
                    <CheckCircle className="w-5 h-5 text-accent-primary shrink-0 mt-0.5" />
                    <span className="text-text-primary font-bold text-sm md:text-base">{top}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. 2X2 GRID */}
          {content.type === 'grid_2x2' && (
            <div className="space-y-6 my-auto w-full">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">{title}</h2>
                {slide.subtitle && <p className="text-sm font-bold text-accent-primary">{slide.subtitle}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
                {content.quadrants?.map((q: any, i: number) => (
                  <div key={i} className={`p-6 rounded-3xl border shadow-xs space-y-2 ${q.color || 'bg-bg-surface-alt border-border-subtle text-text-primary'}`}>
                    <div className="text-base font-extrabold font-heading flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-accent-primary"></span>
                      {q.title}
                    </div>
                    <p className="text-xs md:text-sm font-medium leading-relaxed opacity-95">
                      {q.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4b. PARAGRAPH BREAKDOWN (COLOR-CODED TOPIC/DEVELOPMENT/CONCLUSION) */}
          {content.type === 'paragraph_breakdown' && (
            <div className="max-w-4xl mx-auto my-auto space-y-6 w-full">
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">{title}</h2>
                {slide.subtitle && <p className="text-base font-semibold text-accent-primary">{slide.subtitle}</p>}
              </div>
              {content.source && (
                <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">{content.source}</p>
              )}
              <div className="space-y-2">
                {content.parts?.map((p: any, i: number) => (
                  <p
                    key={i}
                    className={`p-4 rounded-2xl border leading-relaxed text-sm md:text-base font-medium ${p.className || 'bg-bg-surface-alt border-border-subtle text-text-primary'}`}
                  >
                    {p.text}
                  </p>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {content.parts?.map((p: any, i: number) => (
                  <span
                    key={i}
                    className={`text-xs font-extrabold px-3 py-1 rounded-full border ${p.className || 'bg-bg-surface-alt border-border-subtle text-text-primary'}`}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 4c. FLOW DIAGRAM (HORIZONTAL STEP SEQUENCE WITH ARROWS) */}
          {content.type === 'flow_diagram' && (
            <div className="max-w-6xl mx-auto my-auto space-y-6 w-full">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">{title}</h2>
                {slide.subtitle && <p className="text-sm font-bold text-accent-primary">{slide.subtitle}</p>}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {content.steps?.map((step: any, i: number, arr: any[]) => {
                  const StepIcon = step.icon ? FLOW_STEP_ICONS[step.icon] : undefined;
                  return (
                    <React.Fragment key={i}>
                      <div className="w-40 md:w-44 p-4 bg-bg-surface-alt border border-border-subtle rounded-2xl shadow-xs text-center space-y-1.5">
                        {StepIcon && (
                          <div className="w-11 h-11 rounded-2xl bg-accent-primary/10 text-accent-primary flex items-center justify-center mx-auto">
                            <StepIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="text-sm font-extrabold text-text-primary leading-snug">{step.label}</div>
                        {step.sublabel && (
                          <div className="text-[11px] text-accent-primary font-semibold">{step.sublabel}</div>
                        )}
                      </div>
                      {i < arr.length - 1 && <ArrowRight className="w-5 h-5 text-accent-primary shrink-0" />}
                    </React.Fragment>
                  );
                })}
              </div>
              {content.caption && (
                <p className="text-center text-xs font-semibold text-text-secondary max-w-xl mx-auto">
                  {content.caption}
                </p>
              )}
            </div>
          )}

          {/* 5. INTERACTIVE WIDGET (IF PRESENT) OR GENERIC FALLBACK */}
          {widget ? (
            <div className="w-full my-auto flex items-center justify-center py-2">
              {widget.type === 'poll' && (
                <PollBarChart
                  question={widget.question}
                  options={widget.options}
                  votesMap={currentState.votes[slideIndex] || {}}
                />
              )}
              {widget.type === 'wordcloud' && (
                <WordCloudWidget
                  question={widget.question}
                  wordMap={currentState.wordCloudResponses[slideIndex] || {}}
                />
              )}
              {widget.type === 'quiz' && (
                <QuizWidget
                  question={widget.question}
                  options={widget.options}
                  explanation={widget.explanation}
                  answersMap={currentState.quizAnswers[slideIndex] || {}}
                />
              )}
              {widget.type === 'scale' && (
                <ScaleRatingWidget
                  question={widget.question}
                  minLabel={widget.minLabel}
                  maxLabel={widget.maxLabel}
                  statements={widget.statements}
                  ratingsMap={currentState.scaleRatings[slideIndex] || {}}
                />
              )}
              {widget.type === 'ideawall' && (
                <IdeaWallWidget
                  question={widget.question}
                  ideas={currentState.ideaWall[slideIndex] || []}
                  placeholder={widget.placeholder}
                />
              )}
            </div>
          ) : (
            (content.type === 'interactive_prompt' ||
              ![
                'cover',
                'content_image',
                'content_topics',
                'grid_2x2',
                'paragraph_breakdown',
                'flow_diagram',
              ].includes(content.type)) && (
              <div className="max-w-3xl mx-auto my-auto text-center space-y-6">
                <div className="w-16 h-16 rounded-3xl bg-accent-primary/10 text-accent-primary flex items-center justify-center mx-auto shadow-sm">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-extrabold text-text-primary font-heading">
                  {title}
                </h2>
                {slide.subtitle && (
                  <p className="text-lg font-semibold text-accent-primary">
                    {slide.subtitle}
                  </p>
                )}
                {content.description && (
                  <p className="text-sm md:text-base text-text-secondary font-medium leading-relaxed bg-bg-surface-alt p-6 rounded-2xl border border-border-subtle">
                    {content.description}
                  </p>
                )}
              </div>
            )
          )}
        </div>

        {/* Footer Credit Tag */}
        <div className="pt-4 border-t border-border-subtle flex items-center justify-between text-xs font-semibold text-text-secondary">
          <span>{content.author || 'Professor(a)'} • {courseLabel}</span>
          <span className="hidden sm:inline">{courseLabel}</span>
        </div>
      </div>
    </div>
  );
};
