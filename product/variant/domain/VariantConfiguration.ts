export class VariantConfiguration {
  constructor(
    public isPhysical: boolean = true,
    public weightGrams: number = 0,
    public dimensions: { length: number; width: number; height: number; unit: string } = { length: 0, width: 0, height: 0, unit: 'cm' }
  ) {}
}\n