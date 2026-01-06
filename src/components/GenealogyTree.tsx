import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, ChevronDown, ChevronUp, Loader2, User, Crown, Heart, Baby } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface FamilyMember {
  name: string;
  relationship: string;
  description: string;
  isInBible: boolean;
}

interface GenealogyData {
  parents: FamilyMember[];
  spouse: FamilyMember[];
  children: FamilyMember[];
  siblings: FamilyMember[];
  ancestors: FamilyMember[];
  descendants: FamilyMember[];
}

interface GenealogyTreeProps {
  genealogy: GenealogyData;
  characterName: string;
  language: string;
  loading?: boolean;
}

const RelationshipIcon = ({ relationship }: { relationship: string }) => {
  const rel = relationship.toLowerCase();
  if (rel.includes('spouse') || rel.includes('wife') || rel.includes('husband') || rel.includes('esposa') || rel.includes('marido')) {
    return <Heart className="h-3 w-3" />;
  }
  if (rel.includes('child') || rel.includes('son') || rel.includes('daughter') || rel.includes('filho') || rel.includes('filha')) {
    return <Baby className="h-3 w-3" />;
  }
  if (rel.includes('king') || rel.includes('rei')) {
    return <Crown className="h-3 w-3" />;
  }
  return <User className="h-3 w-3" />;
};

const FamilyMemberCard = ({ 
  member, 
  language,
  onSelect 
}: { 
  member: FamilyMember; 
  language: string;
  onSelect: (member: FamilyMember) => void;
}) => {
  return (
    <button
      onClick={() => onSelect(member)}
      className={cn(
        "flex items-center gap-2 p-3 rounded-lg border transition-all text-left w-full",
        "hover:shadow-md hover:border-primary/50 hover:bg-primary/5",
        member.isInBible 
          ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" 
          : "bg-muted/30 border-border"
      )}
    >
      <div className={cn(
        "p-2 rounded-full",
        member.isInBible 
          ? "bg-amber-100 dark:bg-amber-800 text-amber-700 dark:text-amber-200"
          : "bg-muted text-muted-foreground"
      )}>
        <RelationshipIcon relationship={member.relationship} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{member.name}</p>
        <p className="text-xs text-muted-foreground truncate">{member.relationship}</p>
      </div>
    </button>
  );
};

const FamilySection = ({ 
  title, 
  members, 
  language,
  icon: Icon,
  onSelectMember 
}: { 
  title: string; 
  members: FamilyMember[]; 
  language: string;
  icon: React.ElementType;
  onSelectMember: (member: FamilyMember) => void;
}) => {
  const [expanded, setExpanded] = useState(true);

  if (!members || members.length === 0) return null;

  return (
    <div className="space-y-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground w-full"
      >
        <Icon className="h-4 w-4" />
        <span>{title}</span>
        <span className="text-xs bg-muted px-1.5 py-0.5 rounded-full">{members.length}</span>
        {expanded ? <ChevronUp className="h-3 w-3 ml-auto" /> : <ChevronDown className="h-3 w-3 ml-auto" />}
      </button>
      {expanded && (
        <div className="grid gap-2 sm:grid-cols-2">
          {members.map((member, idx) => (
            <FamilyMemberCard
              key={`${member.name}-${idx}`}
              member={member}
              language={language}
              onSelect={onSelectMember}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const GenealogyTree = ({ genealogy, characterName, language, loading }: GenealogyTreeProps) => {
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [memberStory, setMemberStory] = useState<string>('');
  const [loadingStory, setLoadingStory] = useState(false);

  const handleSelectMember = async (member: FamilyMember) => {
    setSelectedMember(member);
    setMemberStory('');
    setLoadingStory(true);

    try {
      const { data, error } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'family-member-story',
          memberName: member.name,
          relationship: member.relationship,
          mainCharacter: characterName,
          language
        }
      });

      if (error) throw error;
      setMemberStory(data?.story || '');
    } catch (err) {
      console.error('Error fetching member story:', err);
      setMemberStory(language === 'en' 
        ? 'Unable to load story. Please try again.' 
        : 'Não foi possível carregar a história. Tente novamente.');
    } finally {
      setLoadingStory(false);
    }
  };

  const totalMembers = [
    ...(genealogy?.parents || []),
    ...(genealogy?.spouse || []),
    ...(genealogy?.children || []),
    ...(genealogy?.siblings || []),
    ...(genealogy?.ancestors || []),
    ...(genealogy?.descendants || []),
  ].length;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {language === 'en' ? 'Family Tree' : 'Árvore Genealógica'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {language === 'en' ? 'Building family tree...' : 'Construindo árvore genealógica...'}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (totalMembers === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {language === 'en' ? 'Family Tree' : 'Árvore Genealógica'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-4">
            {language === 'en' 
              ? 'No family information available for this character.'
              : 'Nenhuma informação familiar disponível para este personagem.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {language === 'en' ? 'Family Tree' : 'Árvore Genealógica'}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? `Click on a family member to learn more about their story`
              : `Clique em um familiar para saber mais sobre sua história`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Central character indicator */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full">
              <User className="h-4 w-4 text-primary" />
              <span className="font-semibold text-primary">{characterName}</span>
            </div>
          </div>

          <FamilySection
            title={language === 'en' ? 'Ancestors' : 'Ancestrais'}
            members={genealogy.ancestors}
            language={language}
            icon={Users}
            onSelectMember={handleSelectMember}
          />

          <FamilySection
            title={language === 'en' ? 'Parents' : 'Pais'}
            members={genealogy.parents}
            language={language}
            icon={Users}
            onSelectMember={handleSelectMember}
          />

          <FamilySection
            title={language === 'en' ? 'Siblings' : 'Irmãos'}
            members={genealogy.siblings}
            language={language}
            icon={Users}
            onSelectMember={handleSelectMember}
          />

          <FamilySection
            title={language === 'en' ? 'Spouse' : 'Cônjuge'}
            members={genealogy.spouse}
            language={language}
            icon={Heart}
            onSelectMember={handleSelectMember}
          />

          <FamilySection
            title={language === 'en' ? 'Children' : 'Filhos'}
            members={genealogy.children}
            language={language}
            icon={Baby}
            onSelectMember={handleSelectMember}
          />

          <FamilySection
            title={language === 'en' ? 'Notable Descendants' : 'Descendentes Notáveis'}
            members={genealogy.descendants}
            language={language}
            icon={Users}
            onSelectMember={handleSelectMember}
          />
        </CardContent>
      </Card>

      {/* Member Story Dialog */}
      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-lg max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {selectedMember?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedMember?.relationship} {language === 'en' ? 'of' : 'de'} {characterName}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {loadingStory ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading story...' : 'Carregando história...'}
                </span>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {memberStory.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GenealogyTree;
