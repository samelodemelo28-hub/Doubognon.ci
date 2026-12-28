import { auth, authFetch } from './firebase';
import { ChatMessage, Order, Provider, ProxiState, UserAccount } from '../types/proxi';

function buildSafeCloudSnapshot(state: ProxiState): Record<string, unknown> {
  // Never transmit raw plaintext passwords, ID photos, or large data URLs in the JSON snapshot
  const safeUser = state.u
    ? {
        role: state.u.role,
        nom: state.u.nom,
        tel: state.u.tel,
        q: state.u.q,
        idType: state.u.idType,
        email: state.u.email,
      }
    : null;
  return {
    u: safeUser,
    fav: state.fav || [],
    likes: state.likes || [],
    cats: state.cats || [],
    mode: state.mode || 'pied',
    gps: Boolean(state.gps),
    autoLogoutMin: state.autoLogoutMin || 0,
    chatReadAt: state.chatReadAt || {},
    o: (state.o || []).map((o) => ({
      id: o.id,
      p: o.p,
      e: o.e,
      mine: o.mine,
      client: o.client,
      note: o.note,
      com: o.com,
      proofPlace: o.proofPlace,
    })),
  };
}

export async function syncUserProfileToCloud(user: UserAccount): Promise<boolean> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return false;
    const res = await authFetch('/api/me', {
      method: 'PUT',
      body: JSON.stringify({
        role: user.role,
        nom: user.nom,
        tel: user.tel,
        q: user.q,
        idType: user.idType,
        idNumber: user.cni,
        hasIdPhoto: Boolean(user.idPhoto),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncProviderProfileToCloud(pro: Provider): Promise<boolean> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return false;
    const res = await authFetch('/api/providers/me', {
      method: 'PUT',
      body: JSON.stringify({
        nom: pro.nom,
        metier: pro.m,
        quartier: pro.q,
        tel: pro.tel,
        wa: pro.wa,
        bio: pro.bio,
        services: pro.sv,
        yearsExp: pro.ans,
        prix: pro.prix,
        idType: pro.idType,
        hasIdPhoto: Boolean(pro.idPhoto),
        hasCv: Boolean(pro.cvUrl),
        subscriptionActive: Boolean(pro.subscriptionActive),
        subscriptionMethod: pro.subscriptionMethod,
        subscriptionRef: pro.subscriptionRef,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncStateSnapshotToCloud(state: ProxiState): Promise<boolean> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return false;
    const res = await authFetch('/api/state', {
      method: 'PUT',
      body: JSON.stringify({ state: buildSafeCloudSnapshot(state) }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchCloudStateSnapshot(): Promise<Partial<ProxiState> | null> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return null;
    const res = await authFetch('/api/state');
    if (!res.ok) return null;
    const data = (await res.json()) as { state?: Partial<ProxiState> | null };
    return data.state && typeof data.state === 'object' ? data.state : null;
  } catch {
    return null;
  }
}

export async function createCloudOrder(
  providerId: number,
  clientName: string,
): Promise<Order | null> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return null;
    const res = await authFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ providerId, clientName }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      order?: { id: number; providerId: number; status: number; clientName: string };
    };
    if (!data.order) return null;
    return {
      id: data.order.id,
      p: data.order.providerId,
      e: data.order.status,
      mine: true,
      client: data.order.clientName,
    };
  } catch {
    return null;
  }
}

export async function sendCloudMessage(input: {
  threadProviderId: number;
  senderRole: 'c' | 'p';
  senderName: string;
  senderAvatar?: string;
  kind?: string;
  body: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  durationSec?: number;
}): Promise<ChatMessage | null> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return null;
    const safeAvatar =
      input.senderAvatar && input.senderAvatar.length <= 260_000
        ? input.senderAvatar
        : undefined;
    const res = await authFetch('/api/messages', {
      method: 'POST',
      body: JSON.stringify({
        threadProviderId: input.threadProviderId,
        senderRole: input.senderRole,
        senderName: input.senderName,
        senderAvatar: safeAvatar,
        kind: input.kind || 'text',
        body: input.body,
        fileName: input.fileName,
        fileMime: input.fileMime,
        fileSize: input.fileSize,
        durationSec: input.durationSec,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      message?: {
        id: number;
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
        createdAt: string;
      };
    };
    const m = data.message;
    if (!m) return null;
    return {
      id: `db-${m.id}`,
      providerId: m.threadProviderId,
      sender: m.senderRole === 'p' ? 'p' : 'c',
      senderName: m.senderName,
      senderAvatar: m.senderAvatar || undefined,
      text: m.body,
      createdAt: new Date(m.createdAt).getTime(),
      kind: (m.kind as ChatMessage['kind']) || 'text',
      fileName: m.fileName || undefined,
      fileMime: m.fileMime || undefined,
      fileSize: m.fileSize ?? undefined,
      durationSec: m.durationSec ?? undefined,
    };
  } catch {
    return null;
  }
}

export async function fetchCloudMessages(
  threadProviderId?: number,
): Promise<ChatMessage[] | null> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return null;
    const url =
      typeof threadProviderId === 'number' && Number.isFinite(threadProviderId)
        ? `/api/messages?providerId=${encodeURIComponent(String(threadProviderId))}`
        : '/api/messages';
    const res = await authFetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      messages?: Array<{
        id: number;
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
        createdAt: string;
      }>;
    };
    if (!Array.isArray(data.messages)) return null;
    return data.messages.map((m) => ({
      id: `db-${m.id}`,
      providerId: m.threadProviderId,
      sender: m.senderRole === 'p' ? 'p' : 'c',
      senderName: m.senderName,
      senderAvatar: m.senderAvatar || undefined,
      text: m.body,
      createdAt: new Date(m.createdAt).getTime(),
      kind: (m.kind as ChatMessage['kind']) || 'text',
      fileName: m.fileName || undefined,
      fileMime: m.fileMime || undefined,
      fileSize: m.fileSize ?? undefined,
      durationSec: m.durationSec ?? undefined,
    }));
  } catch {
    return null;
  }
}

export async function deleteCloudAccount(): Promise<boolean> {
  try {
    await auth.authStateReady();
    if (!auth.currentUser) return false;
    const res = await authFetch('/api/me', { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}
