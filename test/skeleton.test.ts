import {
  createApp,
  defaultAccessPolicy,
  defaultExtensions,
  immediatePublishGate,
  loadExtensions,
  openDb,
} from '@agenteca/server';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  ApprovalWorkflow,
  FineGrainedAccessPolicy,
  PersistentAuditSink,
  register,
  ScimProvisioning,
  SsoAuthProvider,
} from '../src/index.js';

const MODULE = fileURLToPath(new URL('../dist/index.js', import.meta.url));
const catalog = { id: 1, slug: 'default', visibility: 'public' as const };
const request = (scanBlocked: boolean) => ({
  catalog,
  packageName: 'p',
  source: 'acme/p',
  actor: { id: 1, email: 'e', role: 'editor' as const },
  scanBlocked,
});

describe('squelette premium', () => {
  it('se charge par le point d’extension du serveur sans changer aucune décision d’accès', async () => {
    const ext = await loadExtensions(MODULE);
    expect(ext.edition).toBe('enterprise-skeleton');
    expect(ext.accessPolicy).toBe(defaultAccessPolicy);
    expect(ext.publishGate).toBe(immediatePublishGate);
    expect(ext.authProviders).toEqual([]);

    const app = createApp({ db: openDb(':memory:'), extensions: ext });
    expect(await (await app.request('/healthz')).json()).toMatchObject({
      status: 'ok',
      edition: 'enterprise-skeleton',
    });
    expect((await app.request('/api/v1/me')).status).toBe(401);
    expect(register(defaultExtensions())).toEqual({ edition: 'enterprise-skeleton' });
  });

  it('laisse le serveur fonctionner sans le module', () => {
    // Dans un vrai processus Node (l'import d'un module absent n'a pas le même code d'erreur sous vitest).
    const script =
      "import('@agenteca/server').then((m) => m.loadExtensions('@agenteca/module-absent')).then((e) => console.log(e.edition))";
    expect(
      execFileSync(process.execPath, ['-e', script], {
        encoding: 'utf8',
        cwd: fileURLToPath(new URL('..', import.meta.url)),
      }).trim(),
    ).toBe('community');
  });

  it('SSO non implémenté : rend la main, n’authentifie personne', async () => {
    const sso = new SsoAuthProvider({ groupMappings: [], disableLocalLogin: false });
    expect(
      await sso.authenticate(new Request('http://x', { headers: { authorization: 'Bearer nimporte-quoi' } })),
    ).toBeUndefined();
  });

  it('droits fins non implémentés : strictement la politique de base', () => {
    const policy = new FineGrainedAccessPolicy(defaultAccessPolicy, {
      roles: [{ name: 'tout', actions: ['package.delete'] }],
      teams: [],
      bindings: [{ subject: { kind: 'user', email: 'e' }, role: 'tout', scope: { kind: 'global' } }],
    });
    const reader = { id: 1, email: 'e', role: 'reader' as const };
    // Une attribution déclarée mais non évaluée n'accorde rien.
    expect(policy.can(reader, 'package.delete', catalog)).toBe(false);
    expect(policy.can(reader, 'package.read', catalog)).toBe(true);
    expect(policy.can(null, 'package.publish', catalog)).toBe(false);
  });

  it('SCIM non implémenté : répond 501 au lieu de faire semblant', async () => {
    const ext = { ...defaultExtensions(), provisioning: [new ScimProvisioning()] };
    const app = createApp({ db: openDb(':memory:'), extensions: ext });
    const res = await app.request('/scim/v2/Users');
    expect(res.status).toBe(501);
    expect(((await res.json()) as { schemas: string[] }).schemas).toEqual([
      'urn:ietf:params:scim:api:messages:2.0:Error',
    ]);
  });

  it('validation avant publication : rejette un scan bloquant, met le reste en attente', async () => {
    const flow = new ApprovalWorkflow([
      { requiredApprovals: 1, approverRoles: ['admin'], rejectOnBlockedScan: true },
    ]);
    expect(await flow.review(request(true))).toMatchObject({ decision: 'reject' });
    expect(await flow.review(request(false))).toEqual({ decision: 'pending' });
    expect(await new ApprovalWorkflow([]).review(request(true))).toEqual({ decision: 'publish' });
    expect(
      await new ApprovalWorkflow([
        { catalog: 'autre', requiredApprovals: 2, approverRoles: [], rejectOnBlockedScan: false },
      ]).review(request(false)),
    ).toEqual({ decision: 'publish' });
  });

  it('journal d’audit : sans magasin, rien n’est perdu', async () => {
    const seen: string[] = [];
    const stored: string[] = [];
    const event = { at: '2026-11-14T00:00:00Z', actor: 'a', action: 'x', outcome: 'success' as const };
    await new PersistentAuditSink({ record: (e) => void seen.push(e.action) }).record(event);
    await new PersistentAuditSink(
      { record: (e) => void seen.push(e.action) },
      {
        append: async (e) => void stored.push(e.action),
        query: async () => [],
        export: async function* () {},
      },
    ).record(event);
    expect([seen, stored]).toEqual([['x'], ['x']]);
  });
});
