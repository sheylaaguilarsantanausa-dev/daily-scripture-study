export interface BibleCharacter {
  id: string;
  name: string;
  description: {
    en: string;
    pt: string;
  };
  searchTerms: string[]; // Terms to search for in verses
}

export const bibleCharacters: BibleCharacter[] = [
  {
    id: 'abraham',
    name: 'Abraham',
    description: {
      en: 'Father of faith, called by God to leave his homeland',
      pt: 'Pai da fé, chamado por Deus para deixar sua terra natal'
    },
    searchTerms: ['Abraham', 'Abram']
  },
  {
    id: 'moses',
    name: 'Moses',
    description: {
      en: 'Led Israel out of Egypt, received the Ten Commandments',
      pt: 'Liderou Israel para fora do Egito, recebeu os Dez Mandamentos'
    },
    searchTerms: ['Moses']
  },
  {
    id: 'david',
    name: 'David',
    description: {
      en: 'Shepherd boy who became king, writer of many Psalms',
      pt: 'Pastor que se tornou rei, escritor de muitos Salmos'
    },
    searchTerms: ['David']
  },
  {
    id: 'joseph',
    name: 'Joseph',
    description: {
      en: 'Sold by his brothers, became ruler of Egypt',
      pt: 'Vendido por seus irmãos, tornou-se governador do Egito'
    },
    searchTerms: ['Joseph']
  },
  {
    id: 'paul',
    name: 'Paul',
    description: {
      en: 'Apostle to the Gentiles, wrote many New Testament letters',
      pt: 'Apóstolo dos gentios, escreveu muitas cartas do Novo Testamento'
    },
    searchTerms: ['Paul', 'Saul']
  },
  {
    id: 'peter',
    name: 'Peter',
    description: {
      en: 'Fisherman called by Jesus, leader of the early church',
      pt: 'Pescador chamado por Jesus, líder da igreja primitiva'
    },
    searchTerms: ['Peter', 'Simon Peter', 'Cephas']
  },
  {
    id: 'elijah',
    name: 'Elijah',
    description: {
      en: 'Prophet who challenged the prophets of Baal',
      pt: 'Profeta que desafiou os profetas de Baal'
    },
    searchTerms: ['Elijah', 'Elias']
  },
  {
    id: 'daniel',
    name: 'Daniel',
    description: {
      en: 'Prophet in Babylon, survived the lion\'s den',
      pt: 'Profeta na Babilônia, sobreviveu à cova dos leões'
    },
    searchTerms: ['Daniel']
  },
  {
    id: 'samuel',
    name: 'Samuel',
    description: {
      en: 'Prophet and judge who anointed Israel\'s first kings',
      pt: 'Profeta e juiz que ungiu os primeiros reis de Israel'
    },
    searchTerms: ['Samuel']
  },
  {
    id: 'jacob',
    name: 'Jacob',
    description: {
      en: 'Son of Isaac, father of the twelve tribes of Israel',
      pt: 'Filho de Isaque, pai das doze tribos de Israel'
    },
    searchTerms: ['Jacob', 'Israel']
  },
  {
    id: 'ruth',
    name: 'Ruth',
    description: {
      en: 'Moabite woman who showed great loyalty, ancestor of David',
      pt: 'Mulher moabita que mostrou grande lealdade, ancestral de Davi'
    },
    searchTerms: ['Ruth']
  },
  {
    id: 'esther',
    name: 'Esther',
    description: {
      en: 'Queen who saved her people from destruction',
      pt: 'Rainha que salvou seu povo da destruição'
    },
    searchTerms: ['Esther']
  },
  {
    id: 'mary',
    name: 'Mary (Mother of Jesus)',
    description: {
      en: 'Virgin chosen to be the mother of Jesus',
      pt: 'Virgem escolhida para ser mãe de Jesus'
    },
    searchTerms: ['Mary']
  },
  {
    id: 'john-baptist',
    name: 'John the Baptist',
    description: {
      en: 'Prophet who prepared the way for Jesus',
      pt: 'Profeta que preparou o caminho para Jesus'
    },
    searchTerms: ['John the Baptist', 'Baptist']
  },
  {
    id: 'solomon',
    name: 'Solomon',
    description: {
      en: 'Wisest king of Israel, builder of the Temple',
      pt: 'Rei mais sábio de Israel, construtor do Templo'
    },
    searchTerms: ['Solomon']
  }
];
