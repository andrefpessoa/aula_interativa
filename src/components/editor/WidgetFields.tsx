import React from 'react';
import { InteractiveWidgetData, PollOption } from '../../types/presentation';
import { Field, TextInput, TextArea, NumberInput, Toggle, ArrayEditor } from './fields';

interface WidgetFieldsProps {
  widget: InteractiveWidgetData;
  onChange: (widget: InteractiveWidgetData) => void;
}

const newOptionId = () => Math.random().toString(36).slice(2, 7);

const OptionsEditor: React.FC<{
  options: PollOption[];
  onChange: (options: PollOption[]) => void;
  withCorrectFlag?: boolean;
}> = ({ options, onChange, withCorrectFlag }) => (
  <ArrayEditor<PollOption>
    items={options}
    onChange={onChange}
    minItems={2}
    newItem={() => ({ id: newOptionId(), label: 'Nova opção' })}
    addLabel="Adicionar opção"
    renderItem={(item, _i, setItem) => (
      <div className="flex items-center gap-2">
        {withCorrectFlag && (
          <button
            type="button"
            title="Marcar como correta"
            onClick={() => setItem({ ...item, isCorrect: !item.isCorrect })}
            className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer ${
              item.isCorrect ? 'bg-accent-primary border-accent-primary' : 'border-border-subtle'
            }`}
          >
            {item.isCorrect && <span className="w-1.5 h-1.5 rounded-full bg-text-on-accent" />}
          </button>
        )}
        <TextInput value={item.label} onChange={(v) => setItem({ ...item, label: v })} />
      </div>
    )}
  />
);

export const WidgetFields: React.FC<WidgetFieldsProps> = ({ widget, onChange }) => {
  const patch = (fields: Record<string, any>) => onChange({ ...widget, ...fields } as InteractiveWidgetData);

  return (
    <>
      <Field label="Pergunta">
        <TextArea value={widget.question} onChange={(v) => patch({ question: v })} rows={2} />
      </Field>

      {widget.type === 'poll' && (
        <>
          <Field label="Opções">
            <OptionsEditor options={widget.options} onChange={(options) => patch({ options })} />
          </Field>
          <Toggle
            label="Permitir múltiplas escolhas"
            checked={!!widget.allowMultiple}
            onChange={(v) => patch({ allowMultiple: v })}
          />
        </>
      )}

      {widget.type === 'quiz' && (
        <>
          <Field label="Opções (marque a(s) correta(s))">
            <OptionsEditor options={widget.options} onChange={(options) => patch({ options })} withCorrectFlag />
          </Field>
          <Field label="Explicação (mostrada após responder)">
            <TextArea value={widget.explanation || ''} onChange={(v) => patch({ explanation: v })} rows={2} />
          </Field>
        </>
      )}

      {widget.type === 'wordcloud' && (
        <Field label="Máximo de palavras por estudante">
          <NumberInput value={widget.maxWordsPerUser ?? 1} min={1} max={5} onChange={(v) => patch({ maxWordsPerUser: v })} />
        </Field>
      )}

      {widget.type === 'scale' && (
        <>
          <Field label="Rótulo mínimo (1)">
            <TextInput value={widget.minLabel} onChange={(v) => patch({ minLabel: v })} />
          </Field>
          <Field label="Rótulo máximo (5)">
            <TextInput value={widget.maxLabel} onChange={(v) => patch({ maxLabel: v })} />
          </Field>
          <Field label="Afirmações">
            <ArrayEditor
              items={widget.statements}
              onChange={(statements) => patch({ statements })}
              newItem={() => 'Nova afirmação'}
              addLabel="Adicionar afirmação"
              renderItem={(item, _i, setItem) => <TextArea value={item} onChange={setItem} rows={2} />}
            />
          </Field>
        </>
      )}

      {widget.type === 'ideawall' && (
        <Field label="Placeholder do campo de resposta">
          <TextInput value={widget.placeholder || ''} onChange={(v) => patch({ placeholder: v })} />
        </Field>
      )}
    </>
  );
};
