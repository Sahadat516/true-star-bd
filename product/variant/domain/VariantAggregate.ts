import { VariantIdentity } from './VariantIdentity';
import { VariantProfile } from './VariantProfile';
import { VariantAttributeSelection } from './VariantAttributeSelection';
import { VariantConfiguration } from './VariantConfiguration';
import { VariantLifecycle } from './VariantLifecycle';
import { VariantVersion } from './VariantVersion';
import { VariantValidationService } from './VariantValidationService';

export class VariantAggregate {
  public futurePricing: Record<string, any> = {};
  public futureInventory: Record<string, any> = {};
  public futureFulfillment: Record<string, any> = {};
  public futureVariantImages: Record<string, any> = {};
  public futureBundles: Record<string, any> = {};

  constructor(
    public identity: VariantIdentity,
    public selections: VariantAttributeSelection[],
    public profile: VariantProfile,
    public configuration: VariantConfiguration,
    public lifecycle: VariantLifecycle,
    public version: VariantVersion,
    public isDeleted: boolean = false
  ) {
    VariantValidationService.validate(this.identity, this.selections);
  }

  updateProfile(newProfile: VariantProfile) {
    this.profile = newProfile;
    this.version.increment();
  }
  
  updateConfiguration(newConfig: VariantConfiguration) {
    this.configuration = newConfig;
    this.version.increment();
  }

  activate() {
    this.lifecycle.activate();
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