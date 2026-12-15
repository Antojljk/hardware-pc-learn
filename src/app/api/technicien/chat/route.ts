import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { canAccess } from '@/lib/plans';
import { consumeAiMessage, getAiUsage } from '@/lib/ai-quota';
import { checkRateLimit } from '@/lib/rate-limit';
import { tooManyRequests } from '@/lib/api-guard';
import { GoogleGenerativeAI } from '@google/generative-ai';

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(4000),
});

const ChatSchema = z
  .object({
    messages: z.array(MessageSchema).min(1).max(50),
    // Scénario fourni par le client : simple décor du jeu de rôle.
    // Sa taille sérialisée est bornée plus bas.
    scenario: z.unknown().optional(),
  })
  .refine((data) => data.messages[data.messages.length - 1].role === 'user', {
    message: 'Le dernier message doit venir du technicien (rôle user).',
  })
  .refine(
    (data) => data.messages.reduce((sum, m) => sum + m.content.length, 0) <= 24000,
    { message: 'Conversation trop longue.' },
  );

// Anti-abus : une clé par utilisateur authentifié.
const RATE_LIMIT = { limit: 20, windowMs: 10 * 60 * 1000 };

// Initialisation paresseuse : la route reste saine même si la clé manque.
function getGenAI(): GoogleGenerativeAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenerativeAI(key);
}

function boundedScenario(scenario: unknown): string {
  try {
    const json = JSON.stringify(scenario ?? '');
    return json.length > 1500 ? json.slice(0, 1500) : json;
  } catch {
    return 'null';
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Non connecté' }, { status: 401 });

  if (!canAccess(user.plan, 'mode_technicien', user.id)) {
    return NextResponse.json({ error: 'Accès réservé au mode technicien' }, { status: 403 });
  }

  const limited = checkRateLimit(`technicien:${user.id}`, RATE_LIMIT);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSeconds);

  const body = await req.json().catch(() => null);
  const parsed = ChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Requête invalide.' },
      { status: 400 },
    );
  }

  const genAI = getGenAI();
  if (!genAI) {
    console.error('GEMINI_API_KEY manquante');
    return NextResponse.json({ error: 'Assistant indisponible.' }, { status: 503 });
  }

  // Pré-contrôle du quota (lecture seule) : on ne paie pas un appel Gemini
  // si l'utilisateur a déjà épuisé son quota mensuel.
  const usage = await getAiUsage(user.id, user.plan);
  if (usage.used >= usage.limit) {
    return NextResponse.json(
      {
        error: 'Quota mensuel de messages IA atteint.',
        code: 'QUOTA_EXCEEDED',
        used: usage.used,
        limit: usage.limit,
      },
      { status: 429 },
    );
  }

  const { messages, scenario } = parsed.data;

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      systemInstruction: `Tu joues le rôle d'un client non-technique qui a un problème avec son PC.
Le scénario est : ${boundedScenario(scenario)}.
Tu décris tes symptômes en langage simple, tu réponds aux questions du technicien de façon réaliste.
Tu ne donnes pas la solution directement.
Quand le technicien a correctement identifié le problème et proposé la bonne solution, tu confirmes que ça a résolu le problème.`,
    });

    const rawHistory = messages.slice(0, -1).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    const filteredHistory = rawHistory.filter((m, idx) => {
      if (idx === 0) return m.role === 'user';
      return m.role !== rawHistory[idx - 1].role;
    });

    const chat = model.startChat({
      history: filteredHistory,
    });

    const lastMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(lastMessage);
    const response = await result.response;

    // Quota consommé seulement après un appel réussi.
    const quota = await consumeAiMessage(user.id, user.plan);
    if (!quota.ok) {
      return NextResponse.json(
        {
          error: 'Quota mensuel de messages IA atteint.',
          code: 'QUOTA_EXCEEDED',
          used: quota.used,
          limit: quota.limit,
        },
        { status: 429 },
      );
    }

    return NextResponse.json({
      text: response.text(),
      quota: { used: quota.used, limit: quota.limit, remaining: quota.remaining },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}