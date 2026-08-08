import { SlideData } from '../../types/presentation';

// A small, fully fictional example lesson demonstrating every slide layout and
// every interactive widget type this app supports. Replace this file (and the
// registry entry in ./index.ts) with your own — see the README for the schema.
export const sampleLessonSlides: SlideData[] = [
  {
    id: 1,
    title: 'Bem-vindos à Aula Interativa',
    subtitle: 'Um exemplo de apresentação com todos os tipos de slide e widget',
    category: '1. Abertura',
    content: {
      type: 'cover',
      author: 'Professor(a)',
      institution: 'Sua Instituição',
      instruction: 'Escaneie o QR code para participar ao vivo pelo celular',
    },
  },
  {
    id: 2,
    title: 'O que você já sabe sobre o tema?',
    subtitle: 'Enquete de sondagem inicial',
    category: '2. Enquete',
    speakerNotes: 'Use esta enquete para levantar o conhecimento prévio da turma antes de começar.',
    content: {
      type: 'interactive_prompt',
      description: 'Os resultados aparecem ao vivo para toda a turma assim que os estudantes votarem.',
    },
    widget: {
      type: 'poll',
      question: 'Qual desses tópicos você já estudou antes?',
      options: [
        { id: '1', label: 'Nunca estudei' },
        { id: '2', label: 'Já ouvi falar' },
        { id: '3', label: 'Estudei uma vez' },
        { id: '4', label: 'Domino o assunto' },
      ],
    },
  },
  {
    id: 3,
    title: 'Tópicos de Hoje',
    subtitle: 'O que vamos cobrir nesta aula',
    category: '3. Conteúdo',
    content: {
      type: 'content_topics',
      instruction: 'Acompanhe os tópicos conforme avançamos na apresentação.',
      topics: [
        'Introdução ao tema e contexto',
        'Conceitos fundamentais',
        'Exemplos práticos e aplicações',
        'Prática guiada com a turma',
        'Encerramento e dúvidas',
      ],
    },
  },
  {
    id: 4,
    title: 'Quatro Perspectivas',
    subtitle: 'Comparando diferentes abordagens',
    category: '4. Comparação',
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'Perspectiva A', desc: 'Descrição breve do primeiro ponto de vista sobre o tema.', color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
        { title: 'Perspectiva B', desc: 'Descrição breve do segundo ponto de vista sobre o tema.', color: 'bg-sky-50 border-sky-200 text-sky-900' },
        { title: 'Perspectiva C', desc: 'Descrição breve do terceiro ponto de vista sobre o tema.', color: 'bg-amber-50 border-amber-200 text-amber-900' },
        { title: 'Perspectiva D', desc: 'Descrição breve do quarto ponto de vista sobre o tema.', color: 'bg-rose-50 border-rose-200 text-rose-900' },
      ],
    },
  },
  {
    id: 5,
    title: 'Nuvem de Palavras',
    subtitle: 'Participação coletiva em tempo real',
    category: '5. Nuvem de Palavras',
    content: {
      type: 'interactive_prompt',
      description: 'Cada palavra enviada pelos estudantes aparece na nuvem — quanto mais repetida, maior o destaque.',
    },
    widget: {
      type: 'wordcloud',
      question: 'Em uma palavra, o que vem à sua mente sobre o tema de hoje?',
    },
  },
  {
    id: 6,
    title: 'Estrutura de um Argumento',
    subtitle: 'Introdução, desenvolvimento e conclusão',
    category: '6. Estrutura',
    content: {
      type: 'paragraph_breakdown',
      source: 'Exemplo de texto estruturado',
      parts: [
        { label: 'Introdução', text: 'Este é um parágrafo de exemplo apresentando o tema e a tese principal.', className: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
        { label: 'Desenvolvimento', text: 'Este é um parágrafo de exemplo desenvolvendo os argumentos com evidências.', className: 'bg-sky-50 border-sky-200 text-sky-900' },
        { label: 'Conclusão', text: 'Este é um parágrafo de exemplo retomando a tese e fechando o raciocínio.', className: 'bg-amber-50 border-amber-200 text-amber-900' },
      ],
    },
  },
  {
    id: 7,
    title: 'Como Funciona o Fluxo',
    subtitle: 'Etapas de um processo em sequência',
    category: '7. Fluxo',
    content: {
      type: 'flow_diagram',
      steps: [
        { label: 'Planejamento', sublabel: 'Etapa 1', icon: 'FileText' },
        { label: 'Execução', sublabel: 'Etapa 2', icon: 'Users' },
        { label: 'Revisão', sublabel: 'Etapa 3', icon: 'ClipboardCheck' },
        { label: 'Entrega', sublabel: 'Etapa 4', icon: 'GraduationCap' },
      ],
      caption: 'Exemplo de fluxo genérico — adapte para o processo da sua disciplina.',
    },
  },
  {
    id: 8,
    title: 'Quiz Relâmpago',
    subtitle: 'Teste rápido de fixação',
    category: '8. Quiz',
    speakerNotes: 'A explicação aparece para a turma depois de revelar a resposta correta.',
    content: {
      type: 'interactive_prompt',
      description: 'Um cronômetro de 15 segundos incentiva respostas rápidas.',
    },
    widget: {
      type: 'quiz',
      question: 'Qual das opções abaixo é a resposta correta neste exemplo?',
      options: [
        { id: '1', label: 'Opção A', isCorrect: false },
        { id: '2', label: 'Opção B (correta)', isCorrect: true },
        { id: '3', label: 'Opção C', isCorrect: false },
        { id: '4', label: 'Opção D', isCorrect: false },
      ],
      explanation: 'Esta é a explicação de exemplo mostrada depois que o professor revela a resposta certa.',
    },
  },
  {
    id: 9,
    title: 'O Quanto Você Confia no Conteúdo?',
    subtitle: 'Escala de concordância',
    category: '9. Escala',
    content: {
      type: 'interactive_prompt',
      description: 'Cada estudante avalia de 1 a 5 e a média aparece ao vivo.',
    },
    widget: {
      type: 'scale',
      question: 'Avalie sua confiança nos temas cobertos até aqui:',
      minLabel: 'Nada confiante',
      maxLabel: 'Totalmente confiante',
      statements: ['Entendi os conceitos apresentados', 'Consigo aplicar o que foi ensinado'],
    },
  },
  {
    id: 10,
    title: 'Mural de Ideias',
    subtitle: 'Espaço aberto para dúvidas e sugestões',
    category: '10. Mural',
    content: {
      type: 'interactive_prompt',
      description: 'Estudantes enviam ideias/dúvidas e podem curtir as contribuições dos colegas.',
    },
    widget: {
      type: 'ideawall',
      question: 'Deixe uma dúvida, sugestão ou reflexão sobre a aula de hoje',
      placeholder: 'Escreva aqui...',
    },
  },
];
