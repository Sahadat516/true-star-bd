export class ProductConfiguration {
  constructor(
    public isPhysical: boolean = true,
    public requiresShipping: boolean = true,
    public isTaxable: boolean = true
  ) {}
}\n