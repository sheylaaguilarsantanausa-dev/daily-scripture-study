export interface BibleStory {
  id: string;
  name: {
    en: string;
    pt: string;
  };
  category: 'old-testament' | 'new-testament';
  shortDescription: {
    en: string;
    pt: string;
  };
}

export const bibleStories: BibleStory[] = [
  // Old Testament Stories
  {
    id: 'creation',
    name: { en: 'Creation of the World', pt: 'Criação do Mundo' },
    category: 'old-testament',
    shortDescription: { en: 'God creates the heavens and earth in six days', pt: 'Deus cria os céus e a terra em seis dias' }
  },
  {
    id: 'adam-eve',
    name: { en: 'Adam and Eve', pt: 'Adão e Eva' },
    category: 'old-testament',
    shortDescription: { en: 'The first humans and the fall in the Garden of Eden', pt: 'Os primeiros humanos e a queda no Jardim do Éden' }
  },
  {
    id: 'cain-abel',
    name: { en: 'Cain and Abel', pt: 'Caim e Abel' },
    category: 'old-testament',
    shortDescription: { en: 'The first murder between brothers', pt: 'O primeiro assassinato entre irmãos' }
  },
  {
    id: 'noah-ark',
    name: { en: "Noah's Ark", pt: 'Arca de Noé' },
    category: 'old-testament',
    shortDescription: { en: 'God saves Noah and animals from the flood', pt: 'Deus salva Noé e os animais do dilúvio' }
  },
  {
    id: 'tower-babel',
    name: { en: 'Tower of Babel', pt: 'Torre de Babel' },
    category: 'old-testament',
    shortDescription: { en: 'Humanity tries to build a tower to heaven', pt: 'A humanidade tenta construir uma torre até o céu' }
  },
  {
    id: 'abraham-isaac',
    name: { en: 'Abraham and Isaac', pt: 'Abraão e Isaque' },
    category: 'old-testament',
    shortDescription: { en: 'Abraham\'s test of faith with his son', pt: 'A prova de fé de Abraão com seu filho' }
  },
  {
    id: 'jacob-esau',
    name: { en: 'Jacob and Esau', pt: 'Jacó e Esaú' },
    category: 'old-testament',
    shortDescription: { en: 'Twin brothers and the stolen birthright', pt: 'Irmãos gêmeos e a primogenitura roubada' }
  },
  {
    id: 'joseph-brothers',
    name: { en: 'Joseph and His Brothers', pt: 'José e Seus Irmãos' },
    category: 'old-testament',
    shortDescription: { en: 'Joseph sold into slavery and rises to power in Egypt', pt: 'José vendido como escravo e sobe ao poder no Egito' }
  },
  {
    id: 'moses-exodus',
    name: { en: 'Moses and the Exodus', pt: 'Moisés e o Êxodo' },
    category: 'old-testament',
    shortDescription: { en: 'God delivers Israel from Egypt through Moses', pt: 'Deus liberta Israel do Egito através de Moisés' }
  },
  {
    id: 'red-sea',
    name: { en: 'Parting of the Red Sea', pt: 'Travessia do Mar Vermelho' },
    category: 'old-testament',
    shortDescription: { en: 'God parts the sea for Israel to escape', pt: 'Deus abre o mar para Israel escapar' }
  },
  {
    id: 'ten-commandments',
    name: { en: 'The Ten Commandments', pt: 'Os Dez Mandamentos' },
    category: 'old-testament',
    shortDescription: { en: 'God gives His law to Moses on Mount Sinai', pt: 'Deus dá Sua lei a Moisés no Monte Sinai' }
  },
  {
    id: 'david-goliath',
    name: { en: 'David and Goliath', pt: 'Davi e Golias' },
    category: 'old-testament',
    shortDescription: { en: 'Young David defeats the giant Philistine', pt: 'O jovem Davi derrota o gigante filisteu' }
  },
  {
    id: 'david-bathsheba',
    name: { en: 'David and Bathsheba', pt: 'Davi e Bate-Seba' },
    category: 'old-testament',
    shortDescription: { en: 'King David\'s sin and repentance', pt: 'O pecado e arrependimento do Rei Davi' }
  },
  {
    id: 'solomon-wisdom',
    name: { en: "Solomon's Wisdom", pt: 'Sabedoria de Salomão' },
    category: 'old-testament',
    shortDescription: { en: 'King Solomon receives wisdom from God', pt: 'O Rei Salomão recebe sabedoria de Deus' }
  },
  {
    id: 'elijah-prophets-baal',
    name: { en: 'Elijah and the Prophets of Baal', pt: 'Elias e os Profetas de Baal' },
    category: 'old-testament',
    shortDescription: { en: 'Elijah challenges the false prophets on Mount Carmel', pt: 'Elias desafia os falsos profetas no Monte Carmelo' }
  },
  {
    id: 'daniel-lions',
    name: { en: "Daniel in the Lions' Den", pt: 'Daniel na Cova dos Leões' },
    category: 'old-testament',
    shortDescription: { en: 'God protects Daniel from the lions', pt: 'Deus protege Daniel dos leões' }
  },
  {
    id: 'jonah-whale',
    name: { en: 'Jonah and the Whale', pt: 'Jonas e a Baleia' },
    category: 'old-testament',
    shortDescription: { en: 'Jonah runs from God and is swallowed by a great fish', pt: 'Jonas foge de Deus e é engolido por um grande peixe' }
  },
  {
    id: 'job-suffering',
    name: { en: 'The Story of Job', pt: 'A História de Jó' },
    category: 'old-testament',
    shortDescription: { en: 'Job\'s faithfulness through suffering', pt: 'A fidelidade de Jó através do sofrimento' }
  },
  
  // New Testament Stories
  {
    id: 'birth-jesus',
    name: { en: 'The Birth of Jesus', pt: 'O Nascimento de Jesus' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus is born in Bethlehem', pt: 'Jesus nasce em Belém' }
  },
  {
    id: 'wise-men',
    name: { en: 'The Visit of the Wise Men', pt: 'A Visita dos Reis Magos' },
    category: 'new-testament',
    shortDescription: { en: 'Magi follow a star to find baby Jesus', pt: 'Os magos seguem uma estrela para encontrar o menino Jesus' }
  },
  {
    id: 'jesus-baptism',
    name: { en: 'Baptism of Jesus', pt: 'Batismo de Jesus' },
    category: 'new-testament',
    shortDescription: { en: 'John baptizes Jesus in the Jordan River', pt: 'João batiza Jesus no Rio Jordão' }
  },
  {
    id: 'jesus-temptation',
    name: { en: 'Temptation of Jesus', pt: 'Tentação de Jesus' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus resists Satan in the wilderness', pt: 'Jesus resiste a Satanás no deserto' }
  },
  {
    id: 'sermon-mount',
    name: { en: 'Sermon on the Mount', pt: 'Sermão da Montanha' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus teaches the Beatitudes and core teachings', pt: 'Jesus ensina as Bem-aventuranças e ensinamentos centrais' }
  },
  {
    id: 'good-samaritan',
    name: { en: 'The Good Samaritan', pt: 'O Bom Samaritano' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus teaches about loving your neighbor', pt: 'Jesus ensina sobre amar o próximo' }
  },
  {
    id: 'prodigal-son',
    name: { en: 'The Prodigal Son', pt: 'O Filho Pródigo' },
    category: 'new-testament',
    shortDescription: { en: 'A parable of forgiveness and redemption', pt: 'Uma parábola de perdão e redenção' }
  },
  {
    id: 'feeding-5000',
    name: { en: 'Feeding of the 5000', pt: 'Alimentação dos 5000' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus multiplies loaves and fish', pt: 'Jesus multiplica pães e peixes' }
  },
  {
    id: 'walking-water',
    name: { en: 'Jesus Walks on Water', pt: 'Jesus Anda Sobre as Águas' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus walks on the Sea of Galilee', pt: 'Jesus anda sobre o Mar da Galileia' }
  },
  {
    id: 'lazarus-raised',
    name: { en: 'Raising of Lazarus', pt: 'Ressurreição de Lázaro' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus raises Lazarus from the dead', pt: 'Jesus ressuscita Lázaro dentre os mortos' }
  },
  {
    id: 'last-supper',
    name: { en: 'The Last Supper', pt: 'A Última Ceia' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus shares a final meal with disciples', pt: 'Jesus compartilha uma última refeição com os discípulos' }
  },
  {
    id: 'crucifixion',
    name: { en: 'The Crucifixion', pt: 'A Crucificação' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus dies on the cross for humanity', pt: 'Jesus morre na cruz pela humanidade' }
  },
  {
    id: 'resurrection',
    name: { en: 'The Resurrection', pt: 'A Ressurreição' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus rises from the dead on the third day', pt: 'Jesus ressuscita no terceiro dia' }
  },
  {
    id: 'ascension',
    name: { en: 'The Ascension', pt: 'A Ascensão' },
    category: 'new-testament',
    shortDescription: { en: 'Jesus ascends to heaven', pt: 'Jesus ascende ao céu' }
  },
  {
    id: 'pentecost',
    name: { en: 'Day of Pentecost', pt: 'Dia de Pentecostes' },
    category: 'new-testament',
    shortDescription: { en: 'The Holy Spirit comes upon the believers', pt: 'O Espírito Santo vem sobre os crentes' }
  },
  {
    id: 'paul-conversion',
    name: { en: "Paul's Conversion", pt: 'Conversão de Paulo' },
    category: 'new-testament',
    shortDescription: { en: 'Saul encounters Jesus on the road to Damascus', pt: 'Saulo encontra Jesus no caminho de Damasco' }
  }
];

export const storyCategories = {
  'old-testament': { en: 'Old Testament', pt: 'Antigo Testamento' },
  'new-testament': { en: 'New Testament', pt: 'Novo Testamento' }
};
