export interface BibleCharacter {
  id: string;
  name: string;
  description: {
    en: string;
    pt: string;
  };
  searchTerms: string[];
  category: CharacterCategory;
}

export type CharacterCategory = 
  | 'jesus'
  | 'disciples'
  | 'apostles'
  | 'patriarchs'
  | 'prophets'
  | 'kings'
  | 'judges'
  | 'women'
  | 'other';

export const categoryLabels: Record<CharacterCategory, { en: string; pt: string }> = {
  jesus: { en: 'Jesus Christ', pt: 'Jesus Cristo' },
  disciples: { en: 'The Twelve Disciples', pt: 'Os Doze Discípulos' },
  apostles: { en: 'Apostles & Early Church', pt: 'Apóstolos e Igreja Primitiva' },
  patriarchs: { en: 'Patriarchs', pt: 'Patriarcas' },
  prophets: { en: 'Prophets', pt: 'Profetas' },
  kings: { en: 'Kings', pt: 'Reis' },
  judges: { en: 'Judges', pt: 'Juízes' },
  women: { en: 'Women of Faith', pt: 'Mulheres de Fé' },
  other: { en: 'Other Key Figures', pt: 'Outras Figuras-Chave' }
};

export const bibleCharacters: BibleCharacter[] = [
  // Jesus Christ
  {
    id: 'jesus',
    name: 'Jesus Christ',
    description: {
      en: 'The Son of God, Savior of the world, central figure of Christianity',
      pt: 'O Filho de Deus, Salvador do mundo, figura central do cristianismo'
    },
    searchTerms: ['Jesus', 'Christ', 'Son of God', 'Son of Man', 'Messiah'],
    category: 'jesus'
  },
  
  // The Twelve Disciples
  {
    id: 'peter',
    name: 'Peter',
    description: {
      en: 'Fisherman called by Jesus, leader of the early church',
      pt: 'Pescador chamado por Jesus, líder da igreja primitiva'
    },
    searchTerms: ['Peter', 'Simon Peter', 'Cephas'],
    category: 'disciples'
  },
  {
    id: 'andrew',
    name: 'Andrew',
    description: {
      en: 'Fisherman, brother of Peter, first called by Jesus',
      pt: 'Pescador, irmão de Pedro, primeiro chamado por Jesus'
    },
    searchTerms: ['Andrew'],
    category: 'disciples'
  },
  {
    id: 'james-zebedee',
    name: 'James (son of Zebedee)',
    description: {
      en: 'Apostle, brother of John, one of the inner three',
      pt: 'Apóstolo, irmão de João, um dos três íntimos'
    },
    searchTerms: ['James the son of Zebedee', 'James'],
    category: 'disciples'
  },
  {
    id: 'john-apostle',
    name: 'John (Apostle)',
    description: {
      en: 'Beloved disciple, wrote Gospel of John and Revelation',
      pt: 'Discípulo amado, escreveu o Evangelho de João e Apocalipse'
    },
    searchTerms: ['John'],
    category: 'disciples'
  },
  {
    id: 'philip',
    name: 'Philip',
    description: {
      en: 'Apostle from Bethsaida, brought Nathanael to Jesus',
      pt: 'Apóstolo de Betsaida, trouxe Natanael a Jesus'
    },
    searchTerms: ['Philip'],
    category: 'disciples'
  },
  {
    id: 'bartholomew',
    name: 'Bartholomew (Nathanael)',
    description: {
      en: 'Apostle whom Jesus saw under the fig tree',
      pt: 'Apóstolo que Jesus viu debaixo da figueira'
    },
    searchTerms: ['Bartholomew', 'Nathanael'],
    category: 'disciples'
  },
  {
    id: 'matthew',
    name: 'Matthew',
    description: {
      en: 'Tax collector who became an apostle, wrote a Gospel',
      pt: 'Cobrador de impostos que se tornou apóstolo, escreveu um Evangelho'
    },
    searchTerms: ['Matthew', 'Levi'],
    category: 'disciples'
  },
  {
    id: 'thomas',
    name: 'Thomas',
    description: {
      en: 'Apostle who doubted, later confessed Jesus as Lord',
      pt: 'Apóstolo que duvidou, depois confessou Jesus como Senhor'
    },
    searchTerms: ['Thomas', 'Didymus'],
    category: 'disciples'
  },
  {
    id: 'james-alphaeus',
    name: 'James (son of Alphaeus)',
    description: {
      en: 'Apostle also known as James the Less',
      pt: 'Apóstolo também conhecido como Tiago Menor'
    },
    searchTerms: ['James the son of Alphaeus', 'James the Less'],
    category: 'disciples'
  },
  {
    id: 'thaddaeus',
    name: 'Thaddaeus (Judas son of James)',
    description: {
      en: 'Apostle also called Lebbaeus',
      pt: 'Apóstolo também chamado Lebeu'
    },
    searchTerms: ['Thaddaeus', 'Lebbaeus', 'Judas son of James'],
    category: 'disciples'
  },
  {
    id: 'simon-zealot',
    name: 'Simon the Zealot',
    description: {
      en: 'Apostle known for his zeal',
      pt: 'Apóstolo conhecido por seu zelo'
    },
    searchTerms: ['Simon the Zealot', 'Simon the Canaanite'],
    category: 'disciples'
  },
  {
    id: 'judas-iscariot',
    name: 'Judas Iscariot',
    description: {
      en: 'Apostle who betrayed Jesus for thirty pieces of silver',
      pt: 'Apóstolo que traiu Jesus por trinta moedas de prata'
    },
    searchTerms: ['Judas Iscariot'],
    category: 'disciples'
  },

  // Apostles & Early Church
  {
    id: 'paul',
    name: 'Paul the Apostle',
    description: {
      en: 'Apostle to the Gentiles, wrote many New Testament letters',
      pt: 'Apóstolo dos gentios, escreveu muitas cartas do Novo Testamento'
    },
    searchTerms: ['Paul', 'Saul of Tarsus'],
    category: 'apostles'
  },
  {
    id: 'matthias',
    name: 'Matthias',
    description: {
      en: 'Chosen to replace Judas as an apostle',
      pt: 'Escolhido para substituir Judas como apóstolo'
    },
    searchTerms: ['Matthias'],
    category: 'apostles'
  },
  {
    id: 'barnabas',
    name: 'Barnabas',
    description: {
      en: 'Encourager who traveled with Paul on missionary journeys',
      pt: 'Encorajador que viajou com Paulo em viagens missionárias'
    },
    searchTerms: ['Barnabas'],
    category: 'apostles'
  },
  {
    id: 'timothy',
    name: 'Timothy',
    description: {
      en: 'Young disciple mentored by Paul',
      pt: 'Jovem discípulo orientado por Paulo'
    },
    searchTerms: ['Timothy'],
    category: 'apostles'
  },

  // Patriarchs
  {
    id: 'abraham',
    name: 'Abraham',
    description: {
      en: 'Father of faith, called by God to leave his homeland',
      pt: 'Pai da fé, chamado por Deus para deixar sua terra natal'
    },
    searchTerms: ['Abraham', 'Abram'],
    category: 'patriarchs'
  },
  {
    id: 'isaac',
    name: 'Isaac',
    description: {
      en: 'Son of Abraham, father of Jacob and Esau',
      pt: 'Filho de Abraão, pai de Jacó e Esaú'
    },
    searchTerms: ['Isaac'],
    category: 'patriarchs'
  },
  {
    id: 'jacob',
    name: 'Jacob',
    description: {
      en: 'Son of Isaac, father of the twelve tribes of Israel',
      pt: 'Filho de Isaque, pai das doze tribos de Israel'
    },
    searchTerms: ['Jacob', 'Israel'],
    category: 'patriarchs'
  },
  {
    id: 'joseph',
    name: 'Joseph',
    description: {
      en: 'Sold by his brothers, became ruler of Egypt',
      pt: 'Vendido por seus irmãos, tornou-se governador do Egito'
    },
    searchTerms: ['Joseph'],
    category: 'patriarchs'
  },
  {
    id: 'noah',
    name: 'Noah',
    description: {
      en: 'Built the ark and saved his family from the flood',
      pt: 'Construiu a arca e salvou sua família do dilúvio'
    },
    searchTerms: ['Noah'],
    category: 'patriarchs'
  },
  {
    id: 'moses',
    name: 'Moses',
    description: {
      en: 'Led Israel out of Egypt, received the Ten Commandments',
      pt: 'Liderou Israel para fora do Egito, recebeu os Dez Mandamentos'
    },
    searchTerms: ['Moses'],
    category: 'patriarchs'
  },

  // Prophets
  {
    id: 'elijah',
    name: 'Elijah',
    description: {
      en: 'Prophet who challenged the prophets of Baal',
      pt: 'Profeta que desafiou os profetas de Baal'
    },
    searchTerms: ['Elijah', 'Elias'],
    category: 'prophets'
  },
  {
    id: 'isaiah',
    name: 'Isaiah',
    description: {
      en: 'Prophet who foretold the coming Messiah',
      pt: 'Profeta que predisse a vinda do Messias'
    },
    searchTerms: ['Isaiah'],
    category: 'prophets'
  },
  {
    id: 'jeremiah',
    name: 'Jeremiah',
    description: {
      en: 'Weeping prophet who warned Judah of destruction',
      pt: 'Profeta choroso que alertou Judá sobre a destruição'
    },
    searchTerms: ['Jeremiah'],
    category: 'prophets'
  },
  {
    id: 'ezekiel',
    name: 'Ezekiel',
    description: {
      en: 'Prophet who saw visions of God\'s glory',
      pt: 'Profeta que teve visões da glória de Deus'
    },
    searchTerms: ['Ezekiel'],
    category: 'prophets'
  },
  {
    id: 'daniel',
    name: 'Daniel',
    description: {
      en: 'Prophet in Babylon, survived the lion\'s den',
      pt: 'Profeta na Babilônia, sobreviveu à cova dos leões'
    },
    searchTerms: ['Daniel'],
    category: 'prophets'
  },
  {
    id: 'jonah',
    name: 'Jonah',
    description: {
      en: 'Prophet swallowed by a great fish',
      pt: 'Profeta engolido por um grande peixe'
    },
    searchTerms: ['Jonah'],
    category: 'prophets'
  },
  {
    id: 'samuel',
    name: 'Samuel',
    description: {
      en: 'Prophet and judge who anointed Israel\'s first kings',
      pt: 'Profeta e juiz que ungiu os primeiros reis de Israel'
    },
    searchTerms: ['Samuel'],
    category: 'prophets'
  },
  {
    id: 'john-baptist',
    name: 'John the Baptist',
    description: {
      en: 'Prophet who prepared the way for Jesus',
      pt: 'Profeta que preparou o caminho para Jesus'
    },
    searchTerms: ['John the Baptist', 'Baptist'],
    category: 'prophets'
  },

  // Kings
  {
    id: 'david',
    name: 'David',
    description: {
      en: 'Shepherd boy who became king, writer of many Psalms',
      pt: 'Pastor que se tornou rei, escritor de muitos Salmos'
    },
    searchTerms: ['David'],
    category: 'kings'
  },
  {
    id: 'solomon',
    name: 'Solomon',
    description: {
      en: 'Wisest king of Israel, builder of the Temple',
      pt: 'Rei mais sábio de Israel, construtor do Templo'
    },
    searchTerms: ['Solomon'],
    category: 'kings'
  },

  // Judges
  {
    id: 'joshua',
    name: 'Joshua',
    description: {
      en: 'Led Israel into the Promised Land after Moses',
      pt: 'Liderou Israel para a Terra Prometida após Moisés'
    },
    searchTerms: ['Joshua'],
    category: 'judges'
  },
  {
    id: 'gideon',
    name: 'Gideon',
    description: {
      en: 'Judge who defeated the Midianites with 300 men',
      pt: 'Juiz que derrotou os midianitas com 300 homens'
    },
    searchTerms: ['Gideon'],
    category: 'judges'
  },
  {
    id: 'samson',
    name: 'Samson',
    description: {
      en: 'Judge with supernatural strength',
      pt: 'Juiz com força sobrenatural'
    },
    searchTerms: ['Samson'],
    category: 'judges'
  },
  {
    id: 'deborah',
    name: 'Deborah',
    description: {
      en: 'Prophetess and judge who led Israel to victory',
      pt: 'Profetisa e juíza que liderou Israel à vitória'
    },
    searchTerms: ['Deborah'],
    category: 'judges'
  },

  // Women of Faith
  {
    id: 'mary',
    name: 'Mary (Mother of Jesus)',
    description: {
      en: 'Virgin chosen to be the mother of Jesus',
      pt: 'Virgem escolhida para ser mãe de Jesus'
    },
    searchTerms: ['Mary'],
    category: 'women'
  },
  {
    id: 'ruth',
    name: 'Ruth',
    description: {
      en: 'Moabite woman who showed great loyalty, ancestor of David',
      pt: 'Mulher moabita que mostrou grande lealdade, ancestral de Davi'
    },
    searchTerms: ['Ruth'],
    category: 'women'
  },
  {
    id: 'esther',
    name: 'Esther',
    description: {
      en: 'Queen who saved her people from destruction',
      pt: 'Rainha que salvou seu povo da destruição'
    },
    searchTerms: ['Esther'],
    category: 'women'
  },
  {
    id: 'hannah',
    name: 'Hannah',
    description: {
      en: 'Mother of Samuel who prayed faithfully for a child',
      pt: 'Mãe de Samuel que orou fielmente por um filho'
    },
    searchTerms: ['Hannah'],
    category: 'women'
  },
  {
    id: 'mary-magdalene',
    name: 'Mary Magdalene',
    description: {
      en: 'Devoted follower of Jesus, first to see Him risen',
      pt: 'Seguidora devota de Jesus, primeira a vê-Lo ressuscitado'
    },
    searchTerms: ['Mary Magdalene'],
    category: 'women'
  },
  {
    id: 'martha',
    name: 'Martha',
    description: {
      en: 'Sister of Mary and Lazarus, served Jesus faithfully',
      pt: 'Irmã de Maria e Lázaro, serviu Jesus fielmente'
    },
    searchTerms: ['Martha'],
    category: 'women'
  },

  // Other Key Figures
  {
    id: 'job',
    name: 'Job',
    description: {
      en: 'Righteous man who suffered but kept his faith',
      pt: 'Homem justo que sofreu mas manteve sua fé'
    },
    searchTerms: ['Job'],
    category: 'other'
  },
  {
    id: 'nehemiah',
    name: 'Nehemiah',
    description: {
      en: 'Rebuilt the walls of Jerusalem',
      pt: 'Reconstruiu os muros de Jerusalém'
    },
    searchTerms: ['Nehemiah'],
    category: 'other'
  },
  {
    id: 'lazarus',
    name: 'Lazarus',
    description: {
      en: 'Friend of Jesus raised from the dead',
      pt: 'Amigo de Jesus ressuscitado dos mortos'
    },
    searchTerms: ['Lazarus'],
    category: 'other'
  }
];

// Helper to get characters by category
export const getCharactersByCategory = (): Record<CharacterCategory, BibleCharacter[]> => {
  const grouped: Record<CharacterCategory, BibleCharacter[]> = {
    jesus: [],
    disciples: [],
    apostles: [],
    patriarchs: [],
    prophets: [],
    kings: [],
    judges: [],
    women: [],
    other: []
  };
  
  bibleCharacters.forEach(character => {
    grouped[character.category].push(character);
  });
  
  return grouped;
};

const characterNamesPt: Record<string, string> = {"jesus": "Jesus Cristo", "peter": "Pedro", "andrew": "André", "james-zebedee": "Tiago (filho de Zebedeu)", "john-apostle": "João (Apóstolo)", "philip": "Filipe", "bartholomew": "Bartolomeu (Natanael)", "matthew": "Mateus", "thomas": "Tomé", "james-alphaeus": "Tiago (filho de Alfeu)", "thaddaeus": "Tadeu (Judas, filho de Tiago)", "simon-zealot": "Simão, o Zelote", "judas-iscariot": "Judas Iscariotes", "paul": "Paulo, o Apóstolo", "matthias": "Matias", "barnabas": "Barnabé", "timothy": "Timóteo", "abraham": "Abraão", "isaac": "Isaque", "jacob": "Jacó", "joseph": "José", "noah": "Noé", "moses": "Moisés", "elijah": "Elias", "isaiah": "Isaías", "jeremiah": "Jeremias", "ezekiel": "Ezequiel", "daniel": "Daniel", "jonah": "Jonas", "samuel": "Samuel", "john-baptist": "João Batista", "david": "Davi", "solomon": "Salomão", "joshua": "Josué", "gideon": "Gideão", "samson": "Sansão", "deborah": "Débora", "mary": "Maria (Mãe de Jesus)", "ruth": "Rute", "esther": "Ester", "hannah": "Ana", "mary-magdalene": "Maria Madalena", "martha": "Marta", "job": "Jó", "nehemiah": "Neemias", "lazarus": "Lázaro"};
export const getCharacterName = (character: BibleCharacter, language: 'en' | 'pt') => language === 'pt' ? characterNamesPt[character.id] ?? character.name : character.name;
