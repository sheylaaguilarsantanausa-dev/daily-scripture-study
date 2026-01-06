export interface ApocryphalBook {
  id: string;
  name: {
    en: string;
    pt: string;
  };
  category: 'ancient' | 'gospel';
  description: {
    en: string;
    pt: string;
  };
  origin: string;
  period: string;
}

export const apocryphalBooks: ApocryphalBook[] = [
  // Ancient Apocryphal Books
  {
    id: 'tobit',
    name: { en: 'Tobit', pt: 'Tobias' },
    category: 'ancient',
    description: {
      en: 'A story about faith, family loyalty, and the guidance of angels.',
      pt: 'Uma história sobre fé, lealdade familiar e a orientação dos anjos.'
    },
    origin: 'Jewish',
    period: '3rd-2nd century BC'
  },
  {
    id: 'judith',
    name: { en: 'Judith', pt: 'Judite' },
    category: 'ancient',
    description: {
      en: 'The heroic tale of a Jewish widow who saves her people.',
      pt: 'O conto heroico de uma viúva judia que salva seu povo.'
    },
    origin: 'Jewish',
    period: '2nd century BC'
  },
  {
    id: 'wisdom',
    name: { en: 'Wisdom of Solomon', pt: 'Sabedoria de Salomão' },
    category: 'ancient',
    description: {
      en: 'Philosophical reflections on wisdom, righteousness, and immortality.',
      pt: 'Reflexões filosóficas sobre sabedoria, retidão e imortalidade.'
    },
    origin: 'Jewish-Hellenistic',
    period: '1st century BC'
  },
  {
    id: 'sirach',
    name: { en: 'Sirach (Ecclesiasticus)', pt: 'Eclesiástico (Sirácida)' },
    category: 'ancient',
    description: {
      en: 'Wisdom teachings on ethics, family, and religious duties.',
      pt: 'Ensinamentos de sabedoria sobre ética, família e deveres religiosos.'
    },
    origin: 'Jewish',
    period: '2nd century BC'
  },
  {
    id: 'baruch',
    name: { en: 'Baruch', pt: 'Baruc' },
    category: 'ancient',
    description: {
      en: 'Prayers and reflections attributed to Jeremiah\'s scribe.',
      pt: 'Orações e reflexões atribuídas ao escriba de Jeremias.'
    },
    origin: 'Jewish',
    period: '2nd-1st century BC'
  },
  {
    id: '1maccabees',
    name: { en: '1 Maccabees', pt: '1 Macabeus' },
    category: 'ancient',
    description: {
      en: 'Historical account of the Maccabean revolt against Greek rule.',
      pt: 'Relato histórico da revolta macabeia contra o domínio grego.'
    },
    origin: 'Jewish',
    period: '2nd century BC'
  },
  {
    id: '2maccabees',
    name: { en: '2 Maccabees', pt: '2 Macabeus' },
    category: 'ancient',
    description: {
      en: 'Theological interpretation of the Maccabean period.',
      pt: 'Interpretação teológica do período macabeu.'
    },
    origin: 'Jewish',
    period: '2nd-1st century BC'
  },
  {
    id: '1enoch',
    name: { en: '1 Enoch', pt: '1 Enoque' },
    category: 'ancient',
    description: {
      en: 'Apocalyptic visions attributed to the patriarch Enoch.',
      pt: 'Visões apocalípticas atribuídas ao patriarca Enoque.'
    },
    origin: 'Jewish',
    period: '3rd century BC - 1st century AD'
  },
  {
    id: 'jubilees',
    name: { en: 'Jubilees', pt: 'Jubileus' },
    category: 'ancient',
    description: {
      en: 'Retelling of Genesis and Exodus with additional details.',
      pt: 'Reconto de Gênesis e Êxodo com detalhes adicionais.'
    },
    origin: 'Jewish',
    period: '2nd century BC'
  },
  // Apocryphal Gospels
  {
    id: 'gospel-thomas',
    name: { en: 'Gospel of Thomas', pt: 'Evangelho de Tomé' },
    category: 'gospel',
    description: {
      en: 'Collection of 114 sayings attributed to Jesus.',
      pt: 'Coleção de 114 ditos atribuídos a Jesus.'
    },
    origin: 'Early Christian',
    period: '1st-2nd century AD'
  },
  {
    id: 'gospel-mary',
    name: { en: 'Gospel of Mary', pt: 'Evangelho de Maria' },
    category: 'gospel',
    description: {
      en: 'Gnostic text featuring Mary Magdalene\'s spiritual teachings.',
      pt: 'Texto gnóstico apresentando ensinamentos espirituais de Maria Madalena.'
    },
    origin: 'Gnostic Christian',
    period: '2nd century AD'
  },
  {
    id: 'gospel-judas',
    name: { en: 'Gospel of Judas', pt: 'Evangelho de Judas' },
    category: 'gospel',
    description: {
      en: 'Gnostic gospel presenting Judas as Jesus\' trusted disciple.',
      pt: 'Evangelho gnóstico apresentando Judas como discípulo de confiança de Jesus.'
    },
    origin: 'Gnostic Christian',
    period: '2nd century AD'
  },
  {
    id: 'gospel-peter',
    name: { en: 'Gospel of Peter', pt: 'Evangelho de Pedro' },
    category: 'gospel',
    description: {
      en: 'Fragment narrating Jesus\' passion and resurrection.',
      pt: 'Fragmento narrando a paixão e ressurreição de Jesus.'
    },
    origin: 'Early Christian',
    period: '2nd century AD'
  },
  {
    id: 'gospel-philip',
    name: { en: 'Gospel of Philip', pt: 'Evangelho de Filipe' },
    category: 'gospel',
    description: {
      en: 'Gnostic collection of sayings and theological reflections.',
      pt: 'Coleção gnóstica de ditos e reflexões teológicas.'
    },
    origin: 'Gnostic Christian',
    period: '3rd century AD'
  },
  {
    id: 'infancy-thomas',
    name: { en: 'Infancy Gospel of Thomas', pt: 'Evangelho da Infância de Tomé' },
    category: 'gospel',
    description: {
      en: 'Stories about the childhood of Jesus.',
      pt: 'Histórias sobre a infância de Jesus.'
    },
    origin: 'Early Christian',
    period: '2nd century AD'
  },
  {
    id: 'protevangelium-james',
    name: { en: 'Protevangelium of James', pt: 'Proto-Evangelho de Tiago' },
    category: 'gospel',
    description: {
      en: 'Account of Mary\'s birth and early life.',
      pt: 'Relato do nascimento e vida inicial de Maria.'
    },
    origin: 'Early Christian',
    period: '2nd century AD'
  }
];

export const getApocryphalByCategory = (category: 'ancient' | 'gospel') => {
  return apocryphalBooks.filter(book => book.category === category);
};

export const categoryNames = {
  ancient: {
    en: 'Ancient Apocryphal',
    pt: 'Apócrifos Antigos'
  },
  gospel: {
    en: 'Apocryphal Gospels',
    pt: 'Evangelhos Apócrifos'
  }
};
