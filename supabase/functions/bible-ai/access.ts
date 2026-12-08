export const DAILY_LIMIT = 20;

export const dailyLimitMessage = (language: string) => language === 'pt'
  ? 'Você atingiu o limite de 20 pedidos de IA de hoje. Tente novamente amanhã. Você ainda pode ler a Bíblia e ouvir a leitura em voz alta.'
  : "You've reached today's limit of 20 AI requests. Please try again tomorrow. You can still read the Bible and listen aloud.";

interface AccessDependencies {
  verifyUser: (token: string) => Promise<string | null>;
  reserve: (userId: string) => Promise<boolean>;
}

export async function authorizeRequest(
  authorization: string | null,
  dependencies: AccessDependencies,
) {
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!match) return null;
  // Verification must go through the auth server, never a decoded JWT alone.
  return dependencies.verifyUser(match[1]);
}

export async function reserveRequest(type: string, userId: string, dependencies: AccessDependencies) {
  return type === 'verse-passage' || await dependencies.reserve(userId);
}