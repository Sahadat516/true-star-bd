import { ConflictId } from './ValueObjects';
export class ConflictReport {
  constructor(
    public readonly id: ConflictId,
    public issueType: string,
    public description: string,
    public data: any
  ) {}
}\n