import { FieldMappingId } from './ValueObjects';
export class FieldMapping {
  constructor(
    public readonly id: FieldMappingId,
    public sourceField: string,
    public targetField: string,
    public isRequired: boolean = false
  ) {}
}\n