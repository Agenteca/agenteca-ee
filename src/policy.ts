/**
 * Organisation policies in the `apm-policy.yml` format (OpenAPM v0.1, §6).
 * Types only: loading, inheritance and enforcement are not implemented.
 */

export type Enforcement = 'off' | 'warn' | 'block';

/** Three-state list (spec §6.5): absent = no opinion, empty = nothing, non-empty = enforced. */
export type TriStateList = string[] | undefined;

export interface OrgPolicy {
  name?: string;
  /** `org`, `owner/repo` or https URL; five levels at most (spec §6.4). */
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

/** Engine that applies a policy to an installation or publication request. */
export interface PolicyEngine {
  /** Resolves the effective policy: discovery, inheritance, a merge that can only tighten (spec §6.4). */
  resolve(origin: string): Promise<OrgPolicy>;
  /** Evaluates dependencies and MCP servers; an empty list means "compliant". */
  evaluate(policy: OrgPolicy, input: { dependencies: string[]; mcpServers: string[] }): PolicyViolation[];
}
