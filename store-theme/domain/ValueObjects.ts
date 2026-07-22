export type ThemeId = string;
export type ThemeReference = string;
export type LayoutReference = string;
export type TokenReference = string;
export type VariableReference = string;

export class ThemeToken {
  constructor(
    public readonly tokenRef: TokenReference,
    public readonly value: string, // e.g. "2rem", "#000000"
    public readonly type: 'Spacing' | 'Typography' | 'Color' | 'Misc'
  ) {}
}

export class ThemeVariable {
  constructor(
    public readonly variableRef: VariableReference,
    public readonly mappedToken: TokenReference
  ) {}
}

export class ThemeLayout {
  constructor(
    public readonly layoutRef: LayoutReference,
    public readonly componentMapping: Record<string, string> = {}
  ) {}
}

export class ThemeConfiguration {
  constructor(
    public tokens: ThemeToken[] = [],
    public variables: ThemeVariable[] = [],
    public layouts: ThemeLayout[] = []
  ) {}
}

export class ThemeMetadata {
  constructor(
    public readonly name: string,
    public readonly description: string = '',
    public readonly isCustom: boolean = false
  ) {}
}

export class ThemeProfile {
  constructor(
    public readonly themeRef: ThemeReference, // Points to a marketplace template or custom base
    public configuration: ThemeConfiguration,
    public metadata: ThemeMetadata
  ) {}
}

export class ThemeVersion {
  constructor(
    public readonly versionId: number,
    public readonly changedAt: Date = new Date(),
    public readonly reason: string
  ) {}
}

export enum ThemeState {
  Draft = 'Draft',
  Active = 'Active',
  Archived = 'Archived'
}
