import React from 'react';
import {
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
  LucideIcon,
} from 'lucide-react';
import { Field, TextInput, TextArea, ArrayEditor } from './fields';
import {
  ColorPreset,
  QUADRANT_COLOR_PRESETS,
  PART_COLOR_PRESETS,
  FLOW_ICON_NAMES,
} from '../../utils/deckEditing';

// Mirrors SlideRenderer's FLOW_STEP_ICONS registry exactly — importing the
// specific icons (rather than `import * as`) keeps them tree-shakeable.
const ICONS: Record<string, LucideIcon> = {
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

interface ContentFieldsProps {
  content: any;
  onChange: (content: any) => void;
}

const ColorPicker: React.FC<{ presets: ColorPreset[]; value: string; onChange: (classes: string) => void }> = ({
  presets,
  value,
  onChange,
}) => (
  <div className="flex flex-wrap gap-1.5">
    {presets.map((p) => {
      const active = value === p.classes;
      const bg = p.classes.match(/bg-(\S+)/)?.[0] || '';
      return (
        <button
          key={p.key}
          type="button"
          title={p.label}
          onClick={() => onChange(p.classes)}
          className={`w-6 h-6 rounded-full border-2 cursor-pointer ${bg} ${
            active ? 'border-accent-primary ring-2 ring-accent-glow' : 'border-border-subtle'
          }`}
        />
      );
    })}
  </div>
);

const IconPicker: React.FC<{ value: string; onChange: (icon: string) => void }> = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {FLOW_ICON_NAMES.map((name) => {
      const Icon = ICONS[name];
      const active = value === name;
      return (
        <button
          key={name}
          type="button"
          title={name}
          onClick={() => onChange(name)}
          className={`w-8 h-8 rounded-md border flex items-center justify-center cursor-pointer ${
            active
              ? 'bg-accent-primary/10 border-accent-primary text-accent-primary'
              : 'border-border-subtle text-text-secondary hover:border-accent-primary/40'
          }`}
        >
          <Icon className="w-4 h-4" />
        </button>
      );
    })}
  </div>
);

export const ContentFields: React.FC<ContentFieldsProps> = ({ content, onChange }) => {
  const patch = (fields: Record<string, any>) => onChange({ ...content, ...fields });

  switch (content.type) {
    case 'cover':
      return (
        <>
          <Field label="Autor(a)">
            <TextInput value={content.author || ''} onChange={(v) => patch({ author: v })} placeholder="Professor(a)" />
          </Field>
          <Field label="Instituição">
            <TextInput value={content.institution || ''} onChange={(v) => patch({ institution: v })} placeholder="Sua Instituição" />
          </Field>
          <Field label="Instrução (abaixo do QR code)">
            <TextInput
              value={content.instruction || ''}
              onChange={(v) => patch({ instruction: v })}
              placeholder="Participe da aula interativa..."
            />
          </Field>
        </>
      );

    case 'interactive_prompt':
      return (
        <Field label="Texto">
          <TextArea value={content.description || ''} onChange={(v) => patch({ description: v })} rows={6} />
        </Field>
      );

    case 'content_topics':
      return (
        <>
          <Field label="Instrução (opcional)">
            <TextArea value={content.instruction || ''} onChange={(v) => patch({ instruction: v })} rows={2} />
          </Field>
          <Field label="Tópicos">
            <ArrayEditor
              items={content.topics || []}
              onChange={(topics) => patch({ topics })}
              newItem={() => 'Novo tópico'}
              addLabel="Adicionar tópico"
              renderItem={(item, _i, setItem) => (
                <TextArea value={item} onChange={setItem} rows={2} />
              )}
            />
          </Field>
        </>
      );

    case 'grid_2x2':
      return (
        <Field label="Cartões">
          <ArrayEditor
            items={content.quadrants || []}
            onChange={(quadrants) => patch({ quadrants })}
            minItems={1}
            newItem={() => ({ title: 'Novo cartão', desc: '', color: QUADRANT_COLOR_PRESETS[0].classes })}
            addLabel="Adicionar cartão"
            renderItem={(item, _i, setItem) => (
              <div className="space-y-1.5 p-2.5 rounded-md border border-border-subtle bg-bg-base">
                <TextInput value={item.title} onChange={(v) => setItem({ ...item, title: v })} placeholder="Título" />
                <TextArea value={item.desc} onChange={(v) => setItem({ ...item, desc: v })} rows={2} placeholder="Descrição" />
                <ColorPicker presets={QUADRANT_COLOR_PRESETS} value={item.color} onChange={(v) => setItem({ ...item, color: v })} />
              </div>
            )}
          />
        </Field>
      );

    case 'paragraph_breakdown':
      return (
        <>
          <Field label="Fonte (opcional)">
            <TextInput value={content.source || ''} onChange={(v) => patch({ source: v })} placeholder="Ex.: NBR 6022:2018" />
          </Field>
          <Field label="Partes">
            <ArrayEditor
              items={content.parts || []}
              onChange={(parts) => patch({ parts })}
              minItems={1}
              newItem={() => ({ label: 'Nova parte', text: '', className: PART_COLOR_PRESETS[0].classes })}
              addLabel="Adicionar parte"
              renderItem={(item, _i, setItem) => (
                <div className="space-y-1.5 p-2.5 rounded-md border border-border-subtle bg-bg-base">
                  <TextInput value={item.label} onChange={(v) => setItem({ ...item, label: v })} placeholder="Rótulo" />
                  <TextArea value={item.text} onChange={(v) => setItem({ ...item, text: v })} rows={2} placeholder="Texto" />
                  <ColorPicker
                    presets={PART_COLOR_PRESETS}
                    value={item.className}
                    onChange={(v) => setItem({ ...item, className: v })}
                  />
                </div>
              )}
            />
          </Field>
        </>
      );

    case 'flow_diagram':
      return (
        <>
          <Field label="Legenda (opcional)">
            <TextArea value={content.caption || ''} onChange={(v) => patch({ caption: v })} rows={2} />
          </Field>
          <Field label="Etapas">
            <ArrayEditor
              items={content.steps || []}
              onChange={(steps) => patch({ steps })}
              minItems={2}
              newItem={() => ({ label: 'Nova etapa', sublabel: '', icon: 'FileText' })}
              addLabel="Adicionar etapa"
              renderItem={(item, _i, setItem) => (
                <div className="space-y-1.5 p-2.5 rounded-md border border-border-subtle bg-bg-base">
                  <TextInput value={item.label} onChange={(v) => setItem({ ...item, label: v })} placeholder="Rótulo" />
                  <TextInput value={item.sublabel} onChange={(v) => setItem({ ...item, sublabel: v })} placeholder="Sublinha" />
                  <IconPicker value={item.icon} onChange={(v) => setItem({ ...item, icon: v })} />
                </div>
              )}
            />
          </Field>
        </>
      );

    default:
      return (
        <p className="text-xs text-text-secondary">
          Este tipo de slide não tem edição visual disponível.
        </p>
      );
  }
};
