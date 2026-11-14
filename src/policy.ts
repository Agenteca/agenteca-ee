/**
 * Politiques d'organisation au format `apm-policy.yml` (OpenAPM v0.1, §6).
 * Types seulement : le chargement, l'héritage et l'application ne sont pas implémentés.
 */

export type Enforcement = 'off' | 'warn' | 'block';

/** Liste à trois états (spec §6.5) : absente = sans avis, vide = rien, non vide = appliquée. */
export type TriStateList = string[] | undefined;

export interface OrgPolicy {
  name?: string;
  /** `org`, `propriétaire/dépôt` ou URL https ; cinq niveaux au plus (spec §6.4). */
  extends?: string;
  enforcement?: Enforcement;
  fetch_failure?: 'warn' | 'block';
  dependencies?: {
    allow?: TriStateList;
    deny?: TriStateList;
    require?: TriStateList;
    require_resolution?: 'policy-wins' | 'manifest-wins';
    max_depth?: number;
  };
  mcp?: {
    allow?: TriStateList;
    deny?: TriStateList;
    transport?: { allow?: TriStateList };
    self_defined?: 'allow' | 'deny';
    trust_transitive?: boolean;
  };
  manifest?: {
    required_fields?: string[];
    scripts?: 'allow' | 'deny';
  };
  unmanaged_files?: {
    action?: 'allow' | 'warn' | 'deny';
    directories?: string[];
  };
}

export interface PolicyViolation {
  rule: string;
  subject: string;
  message: string;
}

/** Moteur d'application d'une politique à une demande d'installation ou de publication. */
export interface PolicyEngine {
  /** Résout la politique effective : découverte, héritage, fusion qui ne peut que durcir (spec §6.4). */
  resolve(origin: string): Promise<OrgPolicy>;
  /** Évalue des dépendances et des serveurs MCP ; une liste vide signifie « conforme ». */
  evaluate(policy: OrgPolicy, input: { dependencies: string[]; mcpServers: string[] }): PolicyViolation[];
}
