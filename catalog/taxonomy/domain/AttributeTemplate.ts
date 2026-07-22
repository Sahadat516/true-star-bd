import { TemplateId } from './ValueObjects';
export class AttributeTemplate {
  constructor(
    public readonly id: TemplateId,
    public name: string,
    public attributeCodes: string[] = []
  ) {}
}\n