import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, Loader2, User, Crown, Heart, Baby, ChevronDown, ChevronUp, ArrowDown, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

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

interface FamilyTreeDiagramProps {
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

const TreeNode = ({ 
  member, 
  onClick,
  isCenter = false
}: { 
  member: FamilyMember | { name: string; relationship: string; isInBible?: boolean }; 
  onClick: () => void;
  isCenter?: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-2 rounded-lg border transition-all",
        "hover:shadow-lg hover:border-primary hover:scale-105",
        isCenter 
          ? "bg-primary text-primary-foreground border-primary shadow-md min-w-[100px]" 
          : member.isInBible 
            ? "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700" 
            : "bg-muted/50 border-border"
      )}
    >
      <div className={cn(
        "p-2 rounded-full",
        isCenter 
          ? "bg-primary-foreground/20" 
          : member.isInBible 
            ? "bg-amber-200 dark:bg-amber-800" 
            : "bg-muted"
      )}>
        <RelationshipIcon relationship={member.relationship} />
      </div>
      <span className="text-xs font-medium text-center leading-tight max-w-[80px] truncate">
        {member.name}
      </span>
      <span className="text-[10px] text-muted-foreground truncate max-w-[80px]">
        {member.relationship}
      </span>
    </button>
  );
};

const TreeLevel = ({ 
  members, 
  label, 
  language,
  onSelectMember,
  showConnector = false 
}: { 
  members: FamilyMember[]; 
  label: string;
  language: string;
  onSelectMember: (member: FamilyMember) => void;
  showConnector?: boolean;
}) => {
  const [expanded, setExpanded] = useState(true);

  if (!members || members.length === 0) return null;

  return (
    <div className="flex flex-col items-center">
      {showConnector && (
        <div className="w-px h-4 bg-border" />
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground mb-2"
      >
        <span>{label}</span>
        <span className="bg-muted px-1.5 py-0.5 rounded-full text-[10px]">{members.length}</span>
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>
      {expanded && (
        <div className="flex flex-wrap justify-center gap-2 max-w-full">
          {members.map((member, idx) => (
            <TreeNode
              key={`${member.name}-${idx}`}
              member={member}
              onClick={() => onSelectMember(member)}
            />
          ))}
        </div>
      )}
      {showConnector && expanded && members.length > 0 && (
        <div className="flex flex-col items-center mt-2">
          <ArrowDown className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
};

const FamilyTreeDiagram = ({ genealogy, characterName, language, loading }: FamilyTreeDiagramProps) => {
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [memberStory, setMemberStory] = useState<string>('');
  const [loadingStory, setLoadingStory] = useState(false);
  const { speak, stop, isSpeaking } = useTextToSpeech({ language: language as 'en' | 'pt' });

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

  const handleReadStory = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(memberStory);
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
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {language === 'en' ? 'Family Tree' : 'Árvore Genealógica'}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'Click on a family member to learn more about their story'
              : 'Clique em um familiar para saber mais sobre sua história'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center py-4 space-y-2 overflow-x-auto">
            {/* Ancestors Level */}
            <TreeLevel
              members={genealogy.ancestors || []}
              label={language === 'en' ? 'Ancestors' : 'Ancestrais'}
              language={language}
              onSelectMember={handleSelectMember}
              showConnector={true}
            />

            {/* Parents Level */}
            <TreeLevel
              members={genealogy.parents || []}
              label={language === 'en' ? 'Parents' : 'Pais'}
              language={language}
              onSelectMember={handleSelectMember}
              showConnector={true}
            />

            {/* Siblings - displayed next to center */}
            <div className="flex items-center gap-4 flex-wrap justify-center">
              {/* Left Siblings */}
              {(genealogy.siblings?.length > 0) && (
                <div className="flex items-center">
                  <div className="flex flex-wrap gap-1">
                    {genealogy.siblings.slice(0, Math.ceil(genealogy.siblings.length / 2)).map((sibling, idx) => (
                      <TreeNode
                        key={`sibling-left-${idx}`}
                        member={sibling}
                        onClick={() => handleSelectMember(sibling)}
                      />
                    ))}
                  </div>
                  <div className="w-4 h-px bg-border mx-1" />
                </div>
              )}

              {/* Center Character */}
              <div className="flex flex-col items-center">
                <TreeNode
                  member={{ name: characterName, relationship: language === 'en' ? 'Main Character' : 'Personagem Principal', isInBible: true }}
                  onClick={() => {}}
                  isCenter={true}
                />
              </div>

              {/* Right side - Spouse */}
              {(genealogy.spouse?.length > 0) && (
                <div className="flex items-center">
                  <div className="w-4 h-px bg-border mx-1" />
                  <div className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-red-500 mx-1" />
                    <div className="flex flex-wrap gap-1">
                      {genealogy.spouse.map((spouse, idx) => (
                        <TreeNode
                          key={`spouse-${idx}`}
                          member={spouse}
                          onClick={() => handleSelectMember(spouse)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Remaining Siblings */}
              {(genealogy.siblings?.length > Math.ceil(genealogy.siblings.length / 2)) && (
                <div className="flex items-center">
                  <div className="w-4 h-px bg-border mx-1" />
                  <div className="flex flex-wrap gap-1">
                    {genealogy.siblings.slice(Math.ceil(genealogy.siblings.length / 2)).map((sibling, idx) => (
                      <TreeNode
                        key={`sibling-right-${idx}`}
                        member={sibling}
                        onClick={() => handleSelectMember(sibling)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Connector to children */}
            {(genealogy.children?.length > 0 || genealogy.descendants?.length > 0) && (
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            )}

            {/* Children Level */}
            <TreeLevel
              members={genealogy.children || []}
              label={language === 'en' ? 'Children' : 'Filhos'}
              language={language}
              onSelectMember={handleSelectMember}
              showConnector={genealogy.descendants?.length > 0}
            />

            {/* Descendants Level */}
            <TreeLevel
              members={genealogy.descendants || []}
              label={language === 'en' ? 'Notable Descendants' : 'Descendentes Notáveis'}
              language={language}
              onSelectMember={handleSelectMember}
            />
          </div>
        </CardContent>
      </Card>

      {/* Member Story Dialog */}
      <Dialog open={!!selectedMember} onOpenChange={() => { setSelectedMember(null); stop(); }}>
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
              <div className="space-y-3">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" onClick={handleReadStory}>
                    <Volume2 className="h-4 w-4 mr-1" />
                    {isSpeaking 
                      ? (language === 'en' ? 'Stop' : 'Parar') 
                      : (language === 'en' ? 'Read Aloud' : 'Ler em Voz Alta')}
                  </Button>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {memberStory.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="text-sm leading-relaxed mb-3 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FamilyTreeDiagram;
