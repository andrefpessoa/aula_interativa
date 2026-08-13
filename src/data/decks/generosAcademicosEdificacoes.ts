import { SlideData } from '../../types/presentation';

// Módulo "Fundamentos da Comunicação" — Gêneros Acadêmicos + Arquitetura Textual Viva +
// Elaboração de Objetivos de Aprendizagem, reambientado para o Técnico em Edificações
// (IFPE Caruaru). Deck de layout 'canvas': cada bloco é um nó fixo no espaço (ver
// `canvasPosition`), visitado em sequência pela câmera do SpatialCanvas — a ordem no
// array abaixo é a ordem de navegação (Próximo/Anterior, arrow keys), então os ids
// precisam continuar 1..N sequenciais e alinhados à posição no array (SlideRenderer usa
// slide.id - 1 para indexar o estado de votos/enquetes).
//
// Três "zonas" no canvas, com bandas de y distintas para dar leitura espacial de mapa,
// não de trilho único: Letramento Acadêmico (y ~1500), Arquitetura Textual Viva (y ~1000,
// a camada conceitual de Bechara→Marcuschi entrelaçada), Elaboração de Objetivos (y ~2000).
export const GENEROS_ACADEMICOS_CANVAS_SIZE = { width: 43000, height: 3000 };

const emerald = 'bg-emerald-50 border-emerald-200 text-emerald-900';
const sky = 'bg-sky-50 border-sky-200 text-sky-900';
const amber = 'bg-amber-50 border-amber-200 text-amber-900';
const rose = 'bg-rose-50 border-rose-200 text-rose-900';

export const generosAcademicosSlides: SlideData[] = [
  {
    id: 1,
    title: 'Fundamentos da Comunicação',
    subtitle: 'Gêneros acadêmicos, arquitetura do texto e objetivos de aprendizagem',
    category: 'Abertura',
    canvasPosition: { x: 0, y: 1500, zoom: 1 },
    content: {
      type: 'cover',
      author: 'Prof. André Pessoa',
      institution: 'Técnico em Edificações — IFPE Caruaru',
      instruction: 'Escaneie o QR code para participar ao vivo pelo celular',
    },
  },
  {
    id: 2,
    title: 'O que mais te deixa em dúvida na hora de escrever um texto acadêmico?',
    subtitle: 'Enquete de sondagem inicial',
    category: 'Sondagem Inicial',
    canvasPosition: { x: 1800, y: 1700, zoom: 1 },
    speakerNotes: 'Use os resultados para calibrar o ritmo: se a turma marcar muito "citação/ABNT", vale desacelerar naquele bloco.',
    content: {
      type: 'interactive_prompt',
      description: 'Os resultados aparecem ao vivo para toda a turma assim que vocês votarem.',
    },
    widget: {
      type: 'poll',
      question: 'O que mais te deixa em dúvida na hora de escrever um texto acadêmico?',
      options: [
        { id: '1', label: 'Não sei diferenciar os gêneros acadêmicos' },
        { id: '2', label: 'Tenho dificuldade com citação e normas da ABNT' },
        { id: '3', label: 'Não sei estruturar frase, período e parágrafo' },
        { id: '4', label: 'Não sei redigir um objetivo de aprendizagem claro' },
      ],
    },
  },
  {
    id: 3,
    title: 'O que são gêneros acadêmicos?',
    subtitle: 'Letramento acadêmico',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 3600, y: 1500, zoom: 1 },
    content: {
      type: 'content_topics',
      instruction:
        'Gêneros acadêmicos são as formas de texto que a comunidade científica e técnica usa para produzir, registrar e comunicar conhecimento. Num curso técnico em Edificações, dominar esses gêneros é o que separa "escrever alguma coisa" de produzir um documento técnico que engenheiros, fiscais e clientes confiam.',
      topics: [
        'Cada gênero tem uma função social própria — um memorial descritivo não serve para o mesmo fim que um artigo científico.',
        'Cada gênero tem uma estrutura relativamente estável, mesmo variando de autor para autor.',
        'Escrever bem em Edificações passa por saber qual gênero a situação exige: um relatório de inspeção, um projeto de pesquisa, um pôster de TCC.',
      ],
    },
  },
  {
    id: 4,
    title: 'Exemplos de Gêneros Acadêmicos',
    subtitle: 'Dez formas de texto que você vai encontrar no curso',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 5400, y: 1700, zoom: 1, h: 1020 },
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'Projeto de pesquisa', desc: 'Planejamento formal de uma investigação: problema, objetivos, metodologia, cronograma.', color: emerald },
        { title: 'Artigo científico', desc: 'Comunica resultados de uma pesquisa à comunidade acadêmica, em formato relativamente curto.', color: sky },
        { title: 'Monografia', desc: 'Trabalho de conclusão de curso que aprofunda um tema com rigor metodológico.', color: amber },
        { title: 'Dissertação', desc: 'Trabalho de mestrado, com investigação mais extensa que a monografia.', color: rose },
        { title: 'Tese', desc: 'Trabalho de doutorado, com contribuição original e aprofundada para a área.', color: emerald },
        { title: 'Relatório técnico', desc: 'Registra e analisa um processo — ex.: relatório de inspeção predial, relatório de ensaio de materiais.', color: sky },
        { title: 'Memorial descritivo', desc: 'Descreve materiais, método construtivo e especificações de um projeto de edificação.', color: amber },
        { title: 'Resumo', desc: 'Versão condensada de um trabalho maior: objetivo, método e principais resultados.', color: rose },
        { title: 'Ensaio acadêmico', desc: 'Texto reflexivo e argumentativo sobre um tema, com menos rigidez formal que o artigo.', color: emerald },
        { title: 'Pôster acadêmico', desc: 'Comunicação visual e sintética de uma pesquisa, apresentada em eventos científicos.', color: sky },
      ],
    },
  },
  {
    id: 5,
    title: 'Tipos de Fontes de Pesquisa',
    subtitle: 'Primárias, secundárias, terciárias — e como avaliar cada uma',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 7200, y: 1500, zoom: 1 },
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'Fontes primárias', desc: 'Dados originais, em primeira mão: normas técnicas da ABNT, laudos de ensaio, o projeto estrutural original.', color: emerald },
        { title: 'Fontes secundárias', desc: 'Análises e interpretações de fontes primárias: um artigo sobre patologias em concreto, um livro-texto de tecnologia das construções.', color: sky },
        { title: 'Fontes terciárias', desc: 'Compilam e organizam fontes secundárias: enciclopédias técnicas, catálogos de normas, bases de resumos.', color: amber },
        { title: 'Como avaliar uma fonte', desc: 'Autoria e credibilidade, atualidade, revisão por pares, coerência com as normas técnicas vigentes, relevância para o seu objeto de estudo.', color: rose },
      ],
    },
  },
  {
    id: 6,
    title: 'Ferramentas de Pesquisa',
    subtitle: 'Onde buscar fontes confiáveis',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 9000, y: 1700, zoom: 1, h: 900 },
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'Google Acadêmico', desc: 'Buscador amplo de literatura acadêmica de diversas áreas e idiomas.', color: emerald },
        { title: 'SciELO', desc: 'Biblioteca eletrônica de periódicos científicos, forte em produção latino-americana.', color: sky },
        { title: 'Oasisbr', desc: 'Portal brasileiro que agrega repositórios institucionais de acesso aberto.', color: amber },
        { title: 'Plataforma Sucupira', desc: 'Sistema da CAPES que avalia e classifica periódicos e programas de pós-graduação.', color: rose },
        { title: 'Attena (UFPE)', desc: 'Repositório institucional digital da Universidade Federal de Pernambuco.', color: emerald },
        { title: 'Repositório IFPE', desc: 'Reúne a produção acadêmica — TCCs, artigos, relatórios — da própria instituição.', color: sky },
        { title: 'Portal de Periódicos CAPES', desc: 'Acesso a milhares de periódicos e bases de dados científicas nacionais e internacionais.', color: amber },
      ],
    },
  },
  {
    id: 7,
    title: 'ABNT: as Duas Normas que Você Mais Vai Usar',
    subtitle: 'NBR 10520 e NBR 6023',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 10800, y: 1500, zoom: 1 },
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'NBR 10520', desc: 'Regula como CITAR no corpo do texto: citação direta (breve e longa) e citação indireta, com autor e ano.', color: emerald },
        { title: 'NBR 6023', desc: 'Regula como listar as REFERÊNCIAS no final do trabalho: todas as fontes efetivamente citadas, em ordem alfabética.', color: sky },
      ],
    },
  },
  {
    id: 8,
    title: 'Citação Direta e Indireta',
    subtitle: 'Três formas de trazer a voz de outro autor para o seu texto',
    category: 'Letramento Acadêmico',
    canvasPosition: { x: 12600, y: 1700, zoom: 1, h: 900 },
    content: {
      type: 'paragraph_breakdown',
      source: 'Exemplos aplicados a Edificações',
      parts: [
        {
          label: 'Citação direta breve (até 3 linhas, entre aspas)',
          text: 'Segundo Silva (2020, p. 45), "o controle de qualidade na execução de estruturas de concreto armado é determinante para a segurança das edificações."',
          className: emerald,
        },
        {
          label: 'Citação direta longa (mais de 3 linhas, recuo de 4cm, sem aspas)',
          text: 'A execução de fôrmas para concreto armado exige rigor técnico em todas as etapas, da montagem ao escoramento. Falhas no dimensionamento do escoramento, na estanqueidade das fôrmas ou no controle da cura do concreto comprometem diretamente a segurança da estrutura, podendo gerar patologias que só se manifestam anos depois da entrega da obra. Por isso, a fiscalização de cada etapa da concretagem deve seguir rigorosamente as normas técnicas vigentes. (Souza, 2019, p. 112)',
          className: sky,
        },
        {
          label: 'Citação indireta (com suas próprias palavras)',
          text: 'A análise de patologias construtivas é essencial para prever falhas em edificações, contribuindo para a manutenção preditiva e a segurança estrutural (Oliveira, 2021).',
          className: amber,
        },
      ],
    },
  },
  {
    id: 9,
    title: 'Checkpoint: Fontes e Normas',
    subtitle: 'Vamos testar o que ficou desse primeiro bloco',
    category: 'Checkpoint',
    canvasPosition: { x: 14400, y: 1500, zoom: 1 },
    speakerNotes: 'Conte 15s antes de revelar a resposta. A alternativa correta é a B.',
    content: {
      type: 'interactive_prompt',
      description: 'Um cronômetro de 15 segundos incentiva respostas rápidas. A explicação aparece depois de revelar a resposta.',
    },
    widget: {
      type: 'quiz',
      question: 'Qual das opções abaixo é um exemplo de FONTE PRIMÁRIA na área de Edificações?',
      options: [
        { id: '1', label: 'Um artigo que resume pesquisas sobre patologias em concreto', isCorrect: false },
        { id: '2', label: 'Um laudo de ensaio de compressão de corpos de prova, feito pelo próprio laboratório', isCorrect: true },
        { id: '3', label: 'Uma enciclopédia técnica de construção civil', isCorrect: false },
        { id: '4', label: 'Um livro didático de tecnologia das construções', isCorrect: false },
      ],
      explanation:
        'O laudo é um dado original, em primeira mão — por isso é fonte primária. O artigo e o livro já interpretam dados de outros (secundárias); a enciclopédia compila fontes secundárias (terciária).',
      timeLimitSeconds: 15,
    },
  },
  {
    id: 10,
    title: 'Arquitetura Textual Viva',
    subtitle: 'Do menor tijolo da língua ao texto inteiro',
    category: 'Arquitetura Textual Viva',
    canvasPosition: { x: 16200, y: 1100, zoom: 1 },
    content: {
      type: 'content_topics',
      instruction:
        'Assim como uma edificação é erguida em camadas — da fundação à cobertura —, um texto também se constrói em camadas, cada uma assentada sobre a anterior. É essa arquitetura que sustenta tanto a leitura de uma norma técnica quanto a escrita do seu próprio relatório.',
      topics: [
        'A "escada estrutural" de Evanildo Bechara descreve essas camadas, do menor pedaço de sentido até o texto completo.',
        'Entender essa escada ajuda a diagnosticar onde um texto quebra: às vezes o problema não é o parágrafo inteiro, é uma única oração mal construída.',
      ],
    },
  },
  {
    id: 11,
    title: 'A Escada Estrutural de Bechara',
    subtitle: 'Monema → palavra → grupo de palavras → cláusula → oração → texto',
    category: 'Arquitetura Textual Viva',
    canvasPosition: { x: 18300, y: 900, zoom: 1, w: 1750 },
    content: {
      type: 'flow_diagram',
      steps: [
        { label: 'Monema', sublabel: '"concret-" + "-eira"', icon: 'BookOpen' },
        { label: 'Palavra', sublabel: '"concreteira"', icon: 'FileText' },
        { label: 'Grupo de palavras', sublabel: '"a laje do 2º pavimento"', icon: 'Users' },
        { label: 'Cláusula', sublabel: '"o pedreiro assenta os blocos"', icon: 'ClipboardCheck' },
        { label: 'Oração', sublabel: '"O mestre de obras inspeciona a fôrma."', icon: 'Megaphone' },
        { label: 'Texto', sublabel: 'ex.: um diário de obra completo', icon: 'Landmark' },
      ],
      caption: 'Cada degrau se apoia no anterior — como fundação, alvenaria, laje e cobertura numa edificação.',
    },
  },
  {
    id: 12,
    title: 'Frase, Oração e Período',
    subtitle: 'Três unidades que se confundem — e não deveriam',
    category: 'Arquitetura Textual Viva',
    canvasPosition: { x: 20400, y: 1100, zoom: 1, h: 900 },
    content: {
      type: 'paragraph_breakdown',
      source: 'Definição + exemplo aplicado ao canteiro de obras',
      parts: [
        { label: 'Frase (sem verbo)', text: '"Cuidado! Risco de queda de material." — tem sentido completo, mas não se organiza em torno de um verbo.', className: emerald },
        { label: 'Oração (com verbo)', text: '"Os operários utilizam EPI." — uma estrutura organizada em torno de um único verbo.', className: sky },
        { label: 'Período simples (uma oração)', text: '"A fiscalização aprovou a concretagem." — um único verbo, uma única oração.', className: amber },
        { label: 'Período composto (duas ou mais orações)', text: '"O engenheiro liberou a concretagem porque os corpos de prova atingiram a resistência especificada." — duas orações, uma subordinada à outra.', className: rose },
      ],
    },
  },
  {
    id: 13,
    title: 'A Argamassa do Parágrafo',
    subtitle: 'O que liga uma frase à outra',
    category: 'Arquitetura Textual Viva',
    canvasPosition: { x: 22200, y: 900, zoom: 1 },
    content: {
      type: 'grid_2x2',
      quadrants: [
        { title: 'Parataxe (coordenação)', desc: 'Orações lado a lado, sem uma depender sintaticamente da outra. Ex.: "O pedreiro ergueu a parede e o eletricista passou a fiação."', color: emerald },
        { title: 'Hipotaxe (subordinação)', desc: 'Uma oração se subordina a outra, criando hierarquia de sentido. Ex.: "A obra atrasou porque o fornecedor não entregou o aço no prazo."', color: sky },
        { title: 'Antitaxe / coesão referencial', desc: 'A "argamassa" que liga frases por remissão — pronomes, retomadas, sinônimos — sem depender de conjunção. Ex.: "O engenheiro vistoriou a laje. Ele encontrou fissuras na região central. Essas rachaduras indicavam sobrecarga."', color: amber },
      ],
    },
  },
  {
    id: 14,
    title: 'Checkpoint: Classifique o Período',
    subtitle: 'Desafio rápido de classificação',
    category: 'Checkpoint',
    canvasPosition: { x: 24000, y: 1100, zoom: 1 },
    speakerNotes: 'Resposta correta: período composto por subordinação (a segunda oração — "porque atingiram..." — se subordina à primeira).',
    content: {
      type: 'interactive_prompt',
      description: 'Classifique o período abaixo antes de revelar a resposta.',
    },
    widget: {
      type: 'quiz',
      question:
        'Classifique: "A fiscalização aprovou a concretagem porque os corpos de prova atingiram a resistência especificada."',
      options: [
        { id: '1', label: 'Frase sem verbo', isCorrect: false },
        { id: '2', label: 'Oração única (período simples)', isCorrect: false },
        { id: '3', label: 'Período composto por subordinação', isCorrect: true },
        { id: '4', label: 'Período composto por coordenação', isCorrect: false },
      ],
      explanation:
        'Há duas orações (duas formas verbais: "aprovou" e "atingiram"), e a segunda explica/subordina-se à primeira pela conjunção "porque" — período composto por subordinação.',
      timeLimitSeconds: 20,
    },
  },
  {
    id: 15,
    title: 'A Virada para Marcuschi',
    subtitle: 'Tipos textuais x gêneros textuais',
    category: 'Arquitetura Textual Viva',
    canvasPosition: { x: 25800, y: 900, zoom: 1 },
    content: {
      type: 'content_topics',
      instruction:
        'Se Bechara explica a arquitetura interna do texto, Luiz Antônio Marcuschi explica como os textos circulam socialmente — e por que um mesmo texto raramente é "puro".',
      topics: [
        'Tipos textuais: sequências com traços linguísticos definidos — narração, descrição, dissertação/argumentação, exposição, injunção.',
        'Gêneros textuais: as formas concretas que circulam socialmente — um laudo técnico, uma ART, um memorial descritivo, um diário de obra.',
        'Domínios discursivos: as esferas sociais de comunicação — acadêmico, jurídico, jornalístico, técnico-profissional da construção civil.',
        'Heterogeneidade tipológica: um mesmo gênero mistura vários tipos — um laudo técnico descreve a fissura, narra a inspeção e argumenta sobre a causa.',
        'Hibridização: as fronteiras entre gêneros se misturam — um relatório de obra que incorpora trechos de memorial descritivo.',
      ],
    },
  },
  {
    id: 16,
    title: 'Checkpoint: Gênero e Domínio Discursivo',
    subtitle: 'Desafio rápido de associação',
    category: 'Checkpoint',
    canvasPosition: { x: 27600, y: 1100, zoom: 1 },
    speakerNotes: 'Resposta correta: técnico-profissional da construção civil.',
    content: {
      type: 'interactive_prompt',
      description: 'Associe o gênero ao domínio discursivo em que ele circula.',
    },
    widget: {
      type: 'quiz',
      question:
        'O "Diário de Obra", preenchido diariamente pelo mestre de obras com o registro do andamento da construção, pertence a qual domínio discursivo?',
      options: [
        { id: '1', label: 'Jornalístico', isCorrect: false },
        { id: '2', label: 'Jurídico', isCorrect: false },
        { id: '3', label: 'Técnico-profissional da construção civil', isCorrect: true },
        { id: '4', label: 'Literário', isCorrect: false },
      ],
      explanation:
        'Domínio discursivo é a esfera social em que um gênero circula e faz sentido — o Diário de Obra existe dentro da prática profissional da construção civil, com convenções próprias desse domínio.',
      timeLimitSeconds: 15,
    },
  },
  {
    id: 17,
    title: 'Elaboração de Objetivos de Aprendizagem',
    subtitle: 'Por que um verbo bem escolhido muda tudo',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 29400, y: 1900, zoom: 1 },
    content: {
      type: 'content_topics',
      instruction:
        'Um objetivo de aprendizagem bem redigido diz exatamente o que se espera que você seja capaz de fazer — e isso começa pela escolha do verbo.',
      topics: [
        'Verbo observável: "descrever", "executar", "avaliar" — algo que dá para verificar se aconteceu.',
        'Nível de exigência: o mesmo tema pode ser cobrado em níveis bem diferentes, do reconhecer ao criar.',
        'Nos próximos blocos, os cinco níveis usados neste curso — com verbos e exemplos aplicados a Edificações.',
      ],
    },
  },
  {
    id: 18,
    title: 'Nível: Conhecimento / Compreensão',
    subtitle: 'Reconhecer e explicar com as próprias palavras',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 31200, y: 2100, zoom: 1 },
    content: {
      type: 'paragraph_breakdown',
      parts: [
        { label: 'Verbos-chave', text: 'definir, identificar, descrever, listar, reconhecer, explicar', className: emerald },
        {
          label: 'Exemplo de objetivo',
          text: 'Descrever as propriedades mecânicas do concreto armado e do aço estrutural utilizados em edificações residenciais.',
          className: emerald,
        },
      ],
    },
  },
  {
    id: 19,
    title: 'Nível: Aplicação',
    subtitle: 'Colocar o conhecimento em prática, num procedimento conhecido',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 33000, y: 1900, zoom: 1 },
    content: {
      type: 'paragraph_breakdown',
      parts: [
        { label: 'Verbos-chave', text: 'aplicar, demonstrar, operar, executar, utilizar, empregar', className: sky },
        {
          label: 'Exemplo de objetivo',
          text: 'Operar equipamentos de topografia para o levantamento de um terreno destinado à construção de uma edificação.',
          className: sky,
        },
      ],
    },
  },
  {
    id: 20,
    title: 'Nível: Análise / Avaliação',
    subtitle: 'Examinar partes, comparar, julgar com critério',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 34800, y: 2100, zoom: 1 },
    content: {
      type: 'paragraph_breakdown',
      parts: [
        { label: 'Verbos-chave', text: 'analisar, comparar, avaliar, classificar, diagnosticar, examinar', className: amber },
        {
          label: 'Exemplo de objetivo',
          text: 'Avaliar patologias construtivas — fissuras, infiltrações — identificadas durante a inspeção preventiva de uma edificação, propondo hipóteses sobre suas causas.',
          className: amber,
        },
      ],
    },
  },
  {
    id: 21,
    title: 'Nível: Síntese / Criação',
    subtitle: 'Projetar algo novo a partir do que se sabe',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 36600, y: 1900, zoom: 1 },
    content: {
      type: 'paragraph_breakdown',
      parts: [
        { label: 'Verbos-chave', text: 'projetar, elaborar, planejar, propor, desenvolver, criar', className: rose },
        {
          label: 'Exemplo de objetivo',
          text: 'Elaborar, em modelagem BIM, o projeto estrutural e de instalações prediais de uma edificação residencial de pequeno porte.',
          className: rose,
        },
      ],
    },
  },
  {
    id: 22,
    title: 'Nível: Ações Práticas',
    subtitle: 'Executar com as próprias mãos, no mundo real',
    category: 'Elaboração de Objetivos',
    canvasPosition: { x: 38400, y: 2100, zoom: 1 },
    content: {
      type: 'paragraph_breakdown',
      parts: [
        { label: 'Verbos-chave', text: 'construir, montar, instalar, executar, testar, calibrar', className: emerald },
        {
          label: 'Exemplo de objetivo',
          text: 'Executar ensaio de compressão em corpos de prova de concreto, registrando e interpretando os resultados conforme a norma técnica aplicável.',
          className: emerald,
        },
      ],
    },
  },
  {
    id: 23,
    title: 'Checkpoint: Verbo e Nível',
    subtitle: 'Último desafio rápido antes do encerramento',
    category: 'Checkpoint',
    canvasPosition: { x: 40200, y: 1900, zoom: 1 },
    speakerNotes: 'Resposta correta: Análise/Avaliação.',
    content: {
      type: 'interactive_prompt',
      description: 'A que nível de objetivo de aprendizagem este verbo corresponde?',
    },
    widget: {
      type: 'quiz',
      question:
        'O verbo "AVALIAR" — como em "avaliar patologias construtivas identificadas numa inspeção" — corresponde a qual nível de objetivo de aprendizagem?',
      options: [
        { id: '1', label: 'Conhecimento/Compreensão', isCorrect: false },
        { id: '2', label: 'Aplicação', isCorrect: false },
        { id: '3', label: 'Análise/Avaliação', isCorrect: true },
        { id: '4', label: 'Síntese/Criação', isCorrect: false },
      ],
      explanation:
        '"Avaliar" pede julgamento com critério sobre algo já existente (as patologias identificadas) — é o nível de Análise/Avaliação, não apenas reconhecer (Conhecimento) nem criar algo novo (Síntese).',
      timeLimitSeconds: 15,
    },
  },
  {
    id: 24,
    title: 'O que você leva desta aula?',
    subtitle: 'Encerramento — nuvem de palavras e Q&A',
    category: 'Encerramento',
    canvasPosition: { x: 42000, y: 1500, zoom: 1 },
    speakerNotes: 'Convide a turma a também usar o botão de Q&A (ou tecla Q) para deixar perguntas que sobraram.',
    content: {
      type: 'interactive_prompt',
      description:
        'Em uma palavra, o que fica desta aula sobre gêneros acadêmicos, arquitetura do texto e objetivos de aprendizagem? E se sobrou alguma dúvida, use o botão de Q&A no rodapé.',
    },
    widget: {
      type: 'wordcloud',
      question: 'Em uma palavra, o que você leva desta aula?',
    },
  },
];
