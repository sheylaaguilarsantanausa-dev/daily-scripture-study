import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { BookOpen, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

type Language = 'en' | 'pt';
type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

const getInitialLanguage = (): Language => {
  const saved = localStorage.getItem('bible-language');
  if (saved === 'pt' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
};

const getAuthSchema = (language: Language, passwordRequired: boolean) => z.object({
  email: z.string().email(language === 'pt' ? 'Digite um e-mail válido' : 'Please enter a valid email address'),
  password: passwordRequired
    ? z.string().min(6, language === 'pt' ? 'A senha deve ter pelo menos 6 caracteres' : 'Password must be at least 6 characters')
    : z.string()
});

const localizedAuthError = (message: string, language: Language) => {
  if (language === 'en') return message;
  if (message.includes('User already registered')) return 'Este e-mail já está cadastrado. Entre com sua senha.';
  if (message.includes('Invalid login credentials')) return 'E-mail ou senha inválidos. Tente novamente.';
  if (message.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (message.toLowerCase().includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
  return 'Não foi possível concluir. Verifique os dados e tente novamente.';
};

const Auth = () => {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [mode, setMode] = useState<AuthMode>(() =>
    new URLSearchParams(window.location.search).get('recovery') === 'true' ? 'reset' : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp, resetPassword, updatePassword, user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const pt = language === 'pt';

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset');
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!loading && user && mode !== 'reset') navigate('/');
  }, [user, loading, mode, navigate]);

  const changeLanguage = (value: Language) => {
    setLanguage(value);
    localStorage.setItem('bible-language', value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validation = getAuthSchema(language, mode !== 'forgot').safeParse({ email, password });
      if (!validation.success) {
        toast({
          title: pt ? 'Verifique os dados' : 'Validation Error',
          description: validation.error.errors[0].message,
          variant: 'destructive'
        });
        return;
      }

      if (mode === 'forgot') {
        const { error } = await resetPassword(email);
        if (error) throw error;
        toast({
          title: pt ? 'Verifique seu e-mail' : 'Check your email',
          description: pt
            ? 'Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.'
            : 'If this email is registered, you will receive a link to reset your password.'
        });
        setMode('login');
        return;
      }

      if (mode === 'reset') {
        const { error } = await updatePassword(password);
        if (error) throw error;
        toast({
          title: pt ? 'Senha atualizada' : 'Password updated',
          description: pt ? 'Sua nova senha foi salva com sucesso.' : 'Your new password has been saved successfully.'
        });
        navigate('/');
        return;
      }

      const { error } = mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password);

      if (error) {
        toast({
          title: pt ? 'Erro' : 'Error',
          description: localizedAuthError(error.message, language),
          variant: 'destructive'
        });
      } else if (mode === 'signup') {
        toast({
          title: pt ? 'Conta criada!' : 'Account created!',
          description: pt ? 'Agora você pode entrar com seus dados.' : 'You can now sign in with your credentials.'
        });
        setMode('login');
      }
    } catch (err) {
      toast({
        title: pt ? 'Erro' : 'Error',
        description: err instanceof Error
          ? localizedAuthError(err.message, language)
          : (pt ? 'Algo deu errado. Tente novamente.' : 'Something went wrong. Please try again.'),
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const title = pt ? 'Jornada Bíblica' : 'Daily Bible Journey';
  const description = mode === 'login'
    ? (pt ? 'Entre para continuar sua jornada' : 'Sign in to continue your journey')
    : mode === 'signup'
      ? (pt ? 'Crie uma conta para começar a ler' : 'Create an account to start reading')
      : mode === 'forgot'
        ? (pt ? 'Informe seu e-mail para recuperar o acesso' : 'Enter your email to recover your account')
        : (pt ? 'Escolha uma nova senha para sua conta' : 'Choose a new password for your account');
  const submitLabel = mode === 'login'
    ? (pt ? 'Entrar' : 'Sign In')
    : mode === 'signup'
      ? (pt ? 'Criar Conta' : 'Create Account')
      : mode === 'forgot'
        ? (pt ? 'Enviar link de recuperação' : 'Send recovery link')
        : (pt ? 'Salvar nova senha' : 'Save new password');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-3 p-5 sm:p-6">
          <div className="flex justify-center">
            <div className="bg-primary/10 p-4 rounded-full">
              <BookOpen className="h-10 w-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {pt
              ? 'Leia a Bíblia em um ano, acompanhe seu progresso e guarde suas reflexões em um só lugar.'
              : 'Read the Bible in a year, track your progress, and keep your reflections in one place.'}
          </p>
          <div className="flex justify-center gap-2 pt-1" aria-label={pt ? 'Idioma' : 'Language'}>
            <Button type="button" variant={language === 'pt' ? 'default' : 'outline'} size="sm" aria-pressed={language === 'pt'} onClick={() => changeLanguage('pt')}>Português</Button>
            <Button type="button" variant={language === 'en' ? 'default' : 'outline'} size="sm" aria-pressed={language === 'en'} onClick={() => changeLanguage('en')}>English</Button>
          </div>
        </CardHeader>
        <CardContent className="p-5 pt-0 sm:p-6 sm:pt-0">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder={pt ? 'voce@exemplo.com' : 'you@example.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            {mode !== 'forgot' && (
              <div className="space-y-2">
                <Label htmlFor="password">{pt ? (mode === 'reset' ? 'Nova senha' : 'Senha') : (mode === 'reset' ? 'New password' : 'Password')}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                />
              </div>
            )}
            {mode === 'login' && (
              <div className="text-right">
                <button type="button" onClick={() => setMode('forgot')} className="text-sm text-primary hover:underline">
                  {pt ? 'Esqueci minha senha' : 'Forgot my password'}
                </button>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {submitLabel}
            </Button>
          </form>
          <div className="mt-5 text-center">
            {(mode === 'login' || mode === 'signup') ? (
              <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-sm text-primary hover:underline">
                {mode === 'login'
                  ? (pt ? 'Não tem uma conta? Cadastre-se' : "Don't have an account? Sign up")
                  : (pt ? 'Já tem uma conta? Entre' : 'Already have an account? Sign in')}
              </button>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="text-sm text-primary hover:underline">
                {pt ? 'Voltar para o login' : 'Back to sign in'}
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
