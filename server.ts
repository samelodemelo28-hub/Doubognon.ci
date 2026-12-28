import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createMessageForUid,
  createOrderForUid,
  deleteUserAccountByUid,
  getMessagesForUid,
  getOrCreateUser,
  getOrdersForUid,
  getUserStateByUid,
  listPublicProviders,
  saveUserStateByUid,
  updateOrderForUid,
  updateUserProfile,
  upsertProviderProfile,
} from './src/db/repository.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env['PORT']) || 3000;
const isProd = process.env['NODE_ENV'] === 'production';

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Minimal health check (no DB probe on startup)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public provider catalog (never exposes private ID numbers or ID photos)
  app.get('/api/providers', async (_req, res) => {
    try {
      const rows = await listPublicProviders();
      res.json({ providers: rows });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Authenticated user profile sync
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const user = await getOrCreateUser(uid, email);
      res.json({ user });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateUser(uid, email);
      const body = req.body as Record<string, unknown>;
      const updated = await updateUserProfile(uid, {
        role: typeof body['role'] === 'string' ? body['role'] : undefined,
        nom: typeof body['nom'] === 'string' ? body['nom'] : undefined,
        tel: typeof body['tel'] === 'string' ? body['tel'] : undefined,
        q: typeof body['q'] === 'string' ? body['q'] : undefined,
        idType: typeof body['idType'] === 'string' ? body['idType'] : undefined,
        idNumber: typeof body['idNumber'] === 'string' ? body['idNumber'] : undefined,
        hasIdPhoto: typeof body['hasIdPhoto'] === 'boolean' ? body['hasIdPhoto'] : undefined,
      });
      res.json({ user: updated });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      await deleteUserAccountByUid(req.user!.uid);
      res.json({ deleted: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Synced per-user cloud snapshot (favorites, preferences, profile metadata)
  app.get('/api/state', requireAuth, async (req: AuthRequest, res) => {
    try {
      const row = await getUserStateByUid(req.user!.uid);
      res.json({ state: row?.stateJson ?? null, updatedAt: row?.updatedAt ?? null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/state', requireAuth, async (req: AuthRequest, res) => {
    try {
      const stateJson = req.body?.state;
      if (!stateJson || typeof stateJson !== 'object' || Array.isArray(stateJson)) {
        res.status(400).json({ error: 'Format de données invalide.' });
        return;
      }
      const saved = await saveUserStateByUid(
        req.user!.uid,
        req.user!.email ?? '',
        stateJson as Record<string, unknown>,
      );
      res.json({ saved: true, updatedAt: saved.updatedAt });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Provider self profile upsert
  app.put('/api/providers/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const nom = typeof body['nom'] === 'string' ? body['nom'].trim() : '';
      const metier = typeof body['metier'] === 'string' ? body['metier'].trim() : '';
      const quartier = typeof body['quartier'] === 'string' ? body['quartier'].trim() : '';
      const tel = typeof body['tel'] === 'string' ? body['tel'].trim() : '';
      if (!nom || !metier || !quartier || !tel) {
        res.status(400).json({ error: 'Champs obligatoires manquants.' });
        return;
      }
      const row = await upsertProviderProfile(req.user!.uid, req.user!.email ?? '', {
        nom,
        metier,
        quartier,
        tel,
        wa: typeof body['wa'] === 'string' ? body['wa'] : null,
        bio: typeof body['bio'] === 'string' ? body['bio'] : '',
        services: typeof body['services'] === 'string' ? body['services'] : '',
        yearsExp: typeof body['yearsExp'] === 'number' ? body['yearsExp'] : 0,
        prix: typeof body['prix'] === 'number' ? body['prix'] : 0,
        idType: typeof body['idType'] === 'string' ? body['idType'] : null,
        hasIdPhoto: Boolean(body['hasIdPhoto']),
        hasCv: Boolean(body['hasCv']),
        subscriptionActive: Boolean(body['subscriptionActive']),
        subscriptionMethod:
          typeof body['subscriptionMethod'] === 'string' ? body['subscriptionMethod'] : null,
        subscriptionRef:
          typeof body['subscriptionRef'] === 'string' ? body['subscriptionRef'] : null,
      });
      res.json({ provider: row });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Orders CRUD scoped to authenticated user
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await getOrdersForUid(req.user!.uid);
      res.json({ orders: rows });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const providerId = Number(req.body?.providerId);
      const clientName =
        typeof req.body?.clientName === 'string' ? req.body.clientName.trim() : 'Particulier';
      if (!Number.isFinite(providerId) || providerId <= 0) {
        res.status(400).json({ error: 'Prestataire invalide.' });
        return;
      }
      const row = await createOrderForUid(
        req.user!.uid,
        req.user!.email ?? '',
        providerId,
        clientName,
      );
      res.status(201).json({ order: row });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/orders/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const orderId = Number(req.params['id']);
      if (!Number.isFinite(orderId) || orderId <= 0) {
        res.status(400).json({ error: 'Identifiant de commande invalide.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      const updated = await updateOrderForUid(req.user!.uid, orderId, {
        status: typeof body['status'] === 'number' ? body['status'] : undefined,
        note: typeof body['note'] === 'number' ? body['note'] : undefined,
        comment: typeof body['comment'] === 'string' ? body['comment'] : undefined,
        proofPlace: typeof body['proofPlace'] === 'string' ? body['proofPlace'] : undefined,
      });
      if (!updated) {
        res.status(404).json({ error: 'Commande introuvable.' });
        return;
      }
      res.json({ order: updated });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Chat messages scoped to authenticated user
  app.get('/api/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rawProv = req.query['providerId'];
      const providerId = rawProv ? Number(rawProv) : undefined;
      const rows = await getMessagesForUid(
        req.user!.uid,
        providerId && Number.isFinite(providerId) ? providerId : undefined,
      );
      res.json({ messages: rows });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const threadProviderId = Number(body['threadProviderId']);
      const text = typeof body['body'] === 'string' ? body['body'].trim() : '';
      const senderRole = body['senderRole'] === 'p' ? 'p' : 'c';
      const senderName =
        typeof body['senderName'] === 'string' ? body['senderName'].trim() : 'Utilisateur';
      if (!Number.isFinite(threadProviderId) || threadProviderId <= 0 || !text) {
        res.status(400).json({ error: 'Message invalide.' });
        return;
      }
      const rawAvatar = typeof body['senderAvatar'] === 'string' ? body['senderAvatar'].trim() : '';
      const row = await createMessageForUid(req.user!.uid, req.user!.email ?? '', {
        threadProviderId,
        senderRole,
        senderName,
        senderAvatar: rawAvatar || null,
        kind: typeof body['kind'] === 'string' ? body['kind'] : 'text',
        body: text,
        fileName: typeof body['fileName'] === 'string' ? body['fileName'] : null,
        fileMime: typeof body['fileMime'] === 'string' ? body['fileMime'] : null,
        fileSize: typeof body['fileSize'] === 'number' ? body['fileSize'] : null,
        durationSec: typeof body['durationSec'] === 'number' ? body['durationSec'] : null,
      });
      res.status(201).json({ message: row });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur serveur.';
      res.status(500).json({ error: message });
    }
  });

  // Frontend serving: Vite middleware in development, static dist in production
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

if (process.env['VERCEL'] !== '1') {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
