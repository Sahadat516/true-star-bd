import { AttributeSelectionId } from './ValueObjects';

export class VariantAttributeSelection {
  constructor(
    public readonly id: AttributeSelectionId,
    public readonly attributeCode: string,
    public readonly selectedValue: string
  ) {}
}\n