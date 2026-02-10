 import { useMemo } from 'react';
 import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
 import { ScrollArea } from '@/components/ui/scroll-area';
 import { Badge } from '@/components/ui/badge';
 import { readingPlan } from '@/data/readingPlan';
 import { chronologicalPlan } from '@/data/chronologicalPlan';
 import { List, Clock } from 'lucide-react';
 
interface BookOrderListProps {
  planType: 'straight' | 'chronological';
  language: 'en' | 'pt';
  onBookClick?: (dayNumber: number) => void;
}
 
 // Book name translations
 const bookNameTranslations: Record<string, { en: string; pt: string }> = {
   'Genesis': { en: 'Genesis', pt: 'Gênesis' },
   'Exodus': { en: 'Exodus', pt: 'Êxodo' },
   'Leviticus': { en: 'Leviticus', pt: 'Levítico' },
   'Numbers': { en: 'Numbers', pt: 'Números' },
   'Deuteronomy': { en: 'Deuteronomy', pt: 'Deuteronômio' },
   'Joshua': { en: 'Joshua', pt: 'Josué' },
   'Judges': { en: 'Judges', pt: 'Juízes' },
   'Ruth': { en: 'Ruth', pt: 'Rute' },
   '1 Samuel': { en: '1 Samuel', pt: '1 Samuel' },
   '2 Samuel': { en: '2 Samuel', pt: '2 Samuel' },
   '1 Kings': { en: '1 Kings', pt: '1 Reis' },
   '2 Kings': { en: '2 Kings', pt: '2 Reis' },
   '1 Chronicles': { en: '1 Chronicles', pt: '1 Crônicas' },
   '2 Chronicles': { en: '2 Chronicles', pt: '2 Crônicas' },
   'Ezra': { en: 'Ezra', pt: 'Esdras' },
   'Nehemiah': { en: 'Nehemiah', pt: 'Neemias' },
   'Esther': { en: 'Esther', pt: 'Ester' },
   'Job': { en: 'Job', pt: 'Jó' },
   'Psalms': { en: 'Psalms', pt: 'Salmos' },
   'Proverbs': { en: 'Proverbs', pt: 'Provérbios' },
   'Ecclesiastes': { en: 'Ecclesiastes', pt: 'Eclesiastes' },
   'Song of Solomon': { en: 'Song of Solomon', pt: 'Cânticos' },
   'Isaiah': { en: 'Isaiah', pt: 'Isaías' },
   'Jeremiah': { en: 'Jeremiah', pt: 'Jeremias' },
   'Lamentations': { en: 'Lamentations', pt: 'Lamentações' },
   'Ezekiel': { en: 'Ezekiel', pt: 'Ezequiel' },
   'Daniel': { en: 'Daniel', pt: 'Daniel' },
   'Hosea': { en: 'Hosea', pt: 'Oséias' },
   'Joel': { en: 'Joel', pt: 'Joel' },
   'Amos': { en: 'Amos', pt: 'Amós' },
   'Obadiah': { en: 'Obadiah', pt: 'Obadias' },
   'Jonah': { en: 'Jonah', pt: 'Jonas' },
   'Micah': { en: 'Micah', pt: 'Miquéias' },
   'Nahum': { en: 'Nahum', pt: 'Naum' },
   'Habakkuk': { en: 'Habakkuk', pt: 'Habacuque' },
   'Zephaniah': { en: 'Zephaniah', pt: 'Sofonias' },
   'Haggai': { en: 'Haggai', pt: 'Ageu' },
   'Zechariah': { en: 'Zechariah', pt: 'Zacarias' },
   'Malachi': { en: 'Malachi', pt: 'Malaquias' },
   'Matthew': { en: 'Matthew', pt: 'Mateus' },
   'Mark': { en: 'Mark', pt: 'Marcos' },
   'Luke': { en: 'Luke', pt: 'Lucas' },
   'John': { en: 'John', pt: 'João' },
   'Acts': { en: 'Acts', pt: 'Atos' },
   'Romans': { en: 'Romans', pt: 'Romanos' },
   '1 Corinthians': { en: '1 Corinthians', pt: '1 Coríntios' },
   '2 Corinthians': { en: '2 Corinthians', pt: '2 Coríntios' },
   'Galatians': { en: 'Galatians', pt: 'Gálatas' },
   'Ephesians': { en: 'Ephesians', pt: 'Efésios' },
   'Philippians': { en: 'Philippians', pt: 'Filipenses' },
   'Colossians': { en: 'Colossians', pt: 'Colossenses' },
   '1 Thessalonians': { en: '1 Thessalonians', pt: '1 Tessalonicenses' },
   '2 Thessalonians': { en: '2 Thessalonians', pt: '2 Tessalonicenses' },
   '1 Timothy': { en: '1 Timothy', pt: '1 Timóteo' },
   '2 Timothy': { en: '2 Timothy', pt: '2 Timóteo' },
   'Titus': { en: 'Titus', pt: 'Tito' },
   'Philemon': { en: 'Philemon', pt: 'Filemom' },
   'Hebrews': { en: 'Hebrews', pt: 'Hebreus' },
   'James': { en: 'James', pt: 'Tiago' },
   '1 Peter': { en: '1 Peter', pt: '1 Pedro' },
   '2 Peter': { en: '2 Peter', pt: '2 Pedro' },
   '1 John': { en: '1 John', pt: '1 João' },
   '2 John': { en: '2 John', pt: '2 João' },
   '3 John': { en: '3 John', pt: '3 João' },
   'Jude': { en: 'Jude', pt: 'Judas' },
   'Revelation': { en: 'Revelation', pt: 'Apocalipse' },
 };
 
const BookOrderList = ({ planType, language, onBookClick }: BookOrderListProps) => {
  const { orderedBooks, bookFirstDay } = useMemo(() => {
    const plan = planType === 'chronological' ? chronologicalPlan : readingPlan;
    const seenBooks = new Set<string>();
    const books: string[] = [];
    const firstDay: Record<string, number> = {};
    
    for (const day of plan) {
      if (!seenBooks.has(day.book)) {
        seenBooks.add(day.book);
        books.push(day.book);
        firstDay[day.book] = day.day;
      }
    }
    
    return { orderedBooks: books, bookFirstDay: firstDay };
  }, [planType]);
 
   const getBookName = (book: string) => {
     return bookNameTranslations[book]?.[language] || book;
   };
 
   return (
     <Card>
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           {planType === 'chronological' ? (
             <Clock className="h-5 w-5" />
           ) : (
             <List className="h-5 w-5" />
           )}
           {language === 'en' ? 'Reading Order' : 'Ordem de Leitura'}
           <Badge variant="secondary" className="ml-2">
             {orderedBooks.length} {language === 'en' ? 'books' : 'livros'}
           </Badge>
         </CardTitle>
       </CardHeader>
       <CardContent>
         <p className="text-sm text-muted-foreground mb-4">
           {planType === 'chronological'
             ? (language === 'en' 
               ? 'Books ordered by historical timeline:'
               : 'Livros ordenados por linha do tempo histórica:')
             : (language === 'en'
               ? 'Books in traditional Bible order:'
               : 'Livros na ordem tradicional da Bíblia:')}
         </p>
         <ScrollArea className="h-64 rounded-md border p-4">
           <div className="flex flex-wrap gap-2">
             {orderedBooks.map((book, index) => (
                <Badge 
                  key={book} 
                  variant="outline"
                  className={`text-sm py-1 px-2 ${onBookClick ? 'cursor-pointer hover:bg-accent transition-colors' : ''}`}
                  onClick={() => onBookClick?.(bookFirstDay[book])}
                >
                  <span className="text-muted-foreground mr-1">{index + 1}.</span>
                  {getBookName(book)}
                </Badge>
             ))}
           </div>
         </ScrollArea>
       </CardContent>
     </Card>
   );
 };
 
 export default BookOrderList;