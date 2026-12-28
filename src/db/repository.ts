import { and, desc, eq, or } from 'drizzle-orm';
import { db } from './index.ts';
import { messages, orders, providers, users, userStates } from './schema.ts';

function wrapDbError(context: string, error: unknown): never {
  console.error(`${context}:`, error);
  throw new Error('Une erreur de base de données est survenue. Veuillez réessayer.', {
    cause: error,
  });
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const [row] = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
        nom: users.nom,
        tel: users.tel,
        q: users.q,
        idType: users.idType,
        hasIdPhoto: users.hasIdPhoto,
      });
    return row;
  } catch (error) {
    wrapDbError('Database user upsert failed', error);
  }
}

export async function updateUserProfile(
  uid: string,
  payload: {
    role?: string;
    nom?: string;
    tel?: string;
    q?: string;
    idType?: string | null;
    idNumber?: string | null;
    hasIdPhoto?: boolean;
  },
) {
  try {
    const [updated] = await db
      .update(users)
      .set({
        ...(payload.role === 'c' || payload.role === 'p' ? { role: payload.role } : {}),
        ...(typeof payload.nom === 'string' ? { nom: payload.nom.slice(0, 120) } : {}),
        ...(typeof payload.tel === 'string' ? { tel: payload.tel.slice(0, 40) } : {}),
        ...(typeof payload.q === 'string' ? { q: payload.q.slice(0, 160) } : {}),
        ...(payload.idType !== undefined ? { idType: payload.idType } : {}),
        ...(payload.idNumber !== undefined ? { idNumber: payload.idNumber } : {}),
        ...(typeof payload.hasIdPhoto === 'boolean' ? { hasIdPhoto: payload.hasIdPhoto } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
        nom: users.nom,
        tel: users.tel,
        q: users.q,
        idType: users.idType,
        hasIdPhoto: users.hasIdPhoto,
      });
    return updated ?? null;
  } catch (error) {
    wrapDbError('Database user profile update failed', error);
  }
}

export async function deleteUserAccountByUid(uid: string) {
  try {
    await db.delete(users).where(eq(users.uid, uid));
  } catch (error) {
    wrapDbError('Database user delete failed', error);
  }
}

export async function listPublicProviders() {
  try {
    return await db
      .select({
        id: providers.id,
        nom: providers.nom,
        metier: providers.metier,
        quartier: providers.quartier,
        tel: providers.tel,
        wa: providers.wa,
        bio: providers.bio,
        services: providers.services,
        distanceM: providers.distanceM,
        yearsExp: providers.yearsExp,
        prix: providers.prix,
        idType: providers.idType,
        hasIdPhoto: providers.hasIdPhoto,
        hasCv: providers.hasCv,
        imgUrl: providers.imgUrl,
        coverImgUrl: providers.coverImgUrl,
        posterImgUrl: providers.posterImgUrl,
        subscriptionActive: providers.subscriptionActive,
        lastSeenAt: providers.lastSeenAt,
      })
      .from(providers)
      .orderBy(desc(providers.updatedAt))
      .limit(100);
  } catch (error) {
    wrapDbError('Database listPublicProviders failed', error);
  }
}

export async function upsertProviderProfile(
  uid: string,
  email: string,
  input: {
    nom: string;
    metier: string;
    quartier: string;
    tel: string;
    wa?: string | null;
    bio?: string;
    services?: string;
    yearsExp?: number;
    prix?: number;
    idType?: string | null;
    hasIdPhoto?: boolean;
    hasCv?: boolean;
    imgUrl?: string | null;
    coverImgUrl?: string | null;
    posterImgUrl?: string | null;
    subscriptionActive?: boolean;
    subscriptionMethod?: string | null;
    subscriptionRef?: string | null;
  },
) {
  const user = await getOrCreateUser(uid, email);
  try {
    const [row] = await db
      .insert(providers)
      .values({
        ownerUserId: user.id,
        nom: input.nom.slice(0, 120),
        metier: input.metier.slice(0, 80),
        quartier: input.quartier.slice(0, 160),
        tel: input.tel.slice(0, 40),
        wa: input.wa ? input.wa.slice(0, 40) : null,
        bio: (input.bio || '').slice(0, 1200),
        services: (input.services || '').slice(0, 600),
        yearsExp: Number.isFinite(input.yearsExp) ? Math.max(0, Math.floor(input.yearsExp!)) : 0,
        prix: Number.isFinite(input.prix) ? Math.max(0, Math.floor(input.prix!)) : 0,
        idType: input.idType ?? null,
        hasIdPhoto: Boolean(input.hasIdPhoto),
        hasCv: Boolean(input.hasCv),
        imgUrl: input.imgUrl ?? null,
        coverImgUrl: input.coverImgUrl ?? null,
        posterImgUrl: input.posterImgUrl ?? null,
        subscriptionActive: Boolean(input.subscriptionActive),
        subscriptionMethod: input.subscriptionMethod ?? null,
        subscriptionRef: input.subscriptionRef ?? null,
        lastSeenAt: new Date(),
      })
      .onConflictDoUpdate({
        target: providers.ownerUserId,
        set: {
          nom: input.nom.slice(0, 120),
          metier: input.metier.slice(0, 80),
          quartier: input.quartier.slice(0, 160),
          tel: input.tel.slice(0, 40),
          wa: input.wa ? input.wa.slice(0, 40) : null,
          bio: (input.bio || '').slice(0, 1200),
          services: (input.services || '').slice(0, 600),
          yearsExp: Number.isFinite(input.yearsExp) ? Math.max(0, Math.floor(input.yearsExp!)) : 0,
          prix: Number.isFinite(input.prix) ? Math.max(0, Math.floor(input.prix!)) : 0,
          idType: input.idType ?? null,
          hasIdPhoto: Boolean(input.hasIdPhoto),
          hasCv: Boolean(input.hasCv),
          subscriptionActive: Boolean(input.subscriptionActive),
          subscriptionMethod: input.subscriptionMethod ?? null,
          subscriptionRef: input.subscriptionRef ?? null,
          lastSeenAt: new Date(),
          updatedAt: new Date(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('Database provider upsert failed', error);
  }
}

export async function getOrdersForUid(uid: string) {
  try {
    return await db
      .select({
        id: orders.id,
        providerId: orders.providerId,
        status: orders.status,
        clientName: orders.clientName,
        note: orders.note,
        comment: orders.comment,
        proofPlace: orders.proofPlace,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .innerJoin(users, eq(orders.clientUserId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(orders.createdAt));
  } catch (error) {
    wrapDbError('Database getOrdersForUid failed', error);
  }
}

export async function createOrderForUid(
  uid: string,
  email: string,
  providerId: number,
  clientName: string,
) {
  const user = await getOrCreateUser(uid, email);
  try {
    const [row] = await db
      .insert(orders)
      .values({
        clientUserId: user.id,
        providerId,
        status: 0,
        clientName: clientName.slice(0, 120),
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('Database createOrder failed', error);
  }
}

export async function updateOrderForUid(
  uid: string,
  orderId: number,
  patch: { status?: number; note?: number; comment?: string; proofPlace?: string },
) {
  try {
    const [owner] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);
    if (!owner) return null;

    const [updated] = await db
      .update(orders)
      .set({
        ...(typeof patch.status === 'number' ? { status: patch.status } : {}),
        ...(typeof patch.note === 'number' ? { note: Math.min(5, Math.max(1, Math.round(patch.note))) } : {}),
        ...(typeof patch.comment === 'string' ? { comment: patch.comment.slice(0, 800) } : {}),
        ...(typeof patch.proofPlace === 'string' ? { proofPlace: patch.proofPlace.slice(0, 200) } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(orders.id, orderId), eq(orders.clientUserId, owner.id)))
      .returning();
    return updated ?? null;
  } catch (error) {
    wrapDbError('Database updateOrder failed', error);
  }
}

function sanitizeAvatarUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 260_000) return null;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function getMessagesForUid(uid: string, threadProviderId?: number) {
  try {
    const [currentUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);
    if (!currentUser) return [];

    const [ownedProvider] = await db
      .select({ id: providers.id })
      .from(providers)
      .where(eq(providers.ownerUserId, currentUser.id))
      .limit(1);

    const ownershipFilter = ownedProvider
      ? or(
          eq(messages.senderUserId, currentUser.id),
          eq(messages.clientUserId, currentUser.id),
          eq(messages.threadProviderId, ownedProvider.id),
        )
      : or(
          eq(messages.senderUserId, currentUser.id),
          eq(messages.clientUserId, currentUser.id),
        );

    const whereClause =
      typeof threadProviderId === 'number'
        ? and(eq(messages.threadProviderId, threadProviderId), ownershipFilter)
        : ownershipFilter;

    return await db
      .select({
        id: messages.id,
        threadProviderId: messages.threadProviderId,
        clientUserId: messages.clientUserId,
        senderRole: messages.senderRole,
        senderName: messages.senderName,
        senderAvatar: messages.senderAvatar,
        kind: messages.kind,
        body: messages.body,
        fileName: messages.fileName,
        fileMime: messages.fileMime,
        fileSize: messages.fileSize,
        durationSec: messages.durationSec,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(whereClause)
      .orderBy(messages.createdAt);
  } catch (error) {
    wrapDbError('Database getMessages failed', error);
  }
}

export async function createMessageForUid(
  uid: string,
  email: string,
  input: {
    threadProviderId: number;
    senderRole: 'c' | 'p';
    senderName: string;
    senderAvatar?: string | null;
    kind?: string;
    body: string;
    fileName?: string | null;
    fileMime?: string | null;
    fileSize?: number | null;
    durationSec?: number | null;
  },
) {
  const user = await getOrCreateUser(uid, email);
  try {
    let clientUserId: number | null = null;
    if (input.senderRole === 'c') {
      clientUserId = user.id;
    } else {
      const [ownedProvider] = await db
        .select({ id: providers.id })
        .from(providers)
        .where(eq(providers.ownerUserId, user.id))
        .limit(1);
      if (ownedProvider && ownedProvider.id === input.threadProviderId) {
        const [latestClientMsg] = await db
          .select({ clientUserId: messages.clientUserId })
          .from(messages)
          .where(
            and(
              eq(messages.threadProviderId, input.threadProviderId),
              eq(messages.senderRole, 'c'),
            ),
          )
          .orderBy(desc(messages.createdAt))
          .limit(1);
        clientUserId = latestClientMsg?.clientUserId ?? null;
      }
    }

    const [row] = await db
      .insert(messages)
      .values({
        threadProviderId: input.threadProviderId,
        clientUserId,
        senderUserId: user.id,
        senderRole: input.senderRole,
        senderName: input.senderName.slice(0, 120),
        senderAvatar: sanitizeAvatarUrl(input.senderAvatar),
        kind: (input.kind || 'text').slice(0, 20),
        body: input.body.slice(0, 2000),
        fileName: input.fileName ? input.fileName.slice(0, 120) : null,
        fileMime: input.fileMime ? input.fileMime.slice(0, 80) : null,
        fileSize: typeof input.fileSize === 'number' ? Math.max(0, Math.floor(input.fileSize)) : null,
        durationSec: typeof input.durationSec === 'number' ? Math.max(0, Math.floor(input.durationSec)) : null,
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('Database createMessage failed', error);
  }
}

export async function getUserStateByUid(uid: string) {
  try {
    const [row] = await db
      .select({
        stateJson: userStates.stateJson,
        updatedAt: userStates.updatedAt,
      })
      .from(userStates)
      .innerJoin(users, eq(userStates.userId, users.id))
      .where(eq(users.uid, uid))
      .limit(1);
    return row ?? null;
  } catch (error) {
    wrapDbError('Database getUserState failed', error);
  }
}

export async function saveUserStateByUid(
  uid: string,
  email: string,
  stateJson: Record<string, unknown>,
) {
  const user = await getOrCreateUser(uid, email);
  try {
    const [row] = await db
      .insert(userStates)
      .values({
        userId: user.id,
        stateJson,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userStates.userId,
        set: { stateJson, updatedAt: new Date() },
      })
      .returning({ updatedAt: userStates.updatedAt });
    return row;
  } catch (error) {
    wrapDbError('Database saveUserState failed', error);
  }
}
