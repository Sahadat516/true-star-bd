import { ProductIdentity } from './ProductIdentity';
import { ProductProfile } from './ProductProfile';
import { ProductMetadata } from './ProductMetadata';
import { ProductConfiguration } from './ProductConfiguration';
import { ProductLifecycle } from './ProductLifecycle';
import { ProductVersion } from './ProductVersion';
import { ProductValidationService } from './ProductValidationService';

export class ProductAggregate {
  public futureProductTemplates: Record<string, any> = {};
  public futureAIProductAssistant: Record<string, any> = {};
  public futureProductClone: Record<string, any> = {};
  public futureMultiRegionProduct: Record<string, any> = {};

  constructor(
    public identity: ProductIdentity,
    public catalogId: string,
    public categoryId: string,
    public profile: ProductProfile,
    public metadata: ProductMetadata,
    public configuration: ProductConfiguration,
    public lifecycle: ProductLifecycle,
    public version: ProductVersion,
    public isDeleted: boolean = false
  ) {
    ProductValidationService.validate(this.identity, this.catalogId, this.categoryId);
  }

  updateProfile(newProfile: ProductProfile) {
    this.profile = newProfile;
    this.version.increment();
  }
  
  updateConfiguration(newConfig: ProductConfiguration) {
    this.configuration = newConfig;
    this.version.increment();
  }

  publish() {
    this.lifecycle.publish();
    this.version.increment();
  }

  archive() {
    this.lifecycle.archive();
    this.isDeleted = true;
    this.version.increment();
  }

  restore() {
    this.lifecycle.restore();
    this.isDeleted = false;
    this.version.increment();
  }
}\n