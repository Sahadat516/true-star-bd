import { SynonymId } from './ValueObjects';
export class SynonymDefinition {
  constructor(
    public readonly id: SynonymId,
    public targetName: string,
    public aliases: string[] = []
  ) {}
}\n