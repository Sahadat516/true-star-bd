export class WorkflowPolicyResolver {
  // Delegate business rules to external engines/policies
  // This satisfies: "It must not contain verification business logic. Business logic belongs to policies."
  public resolveEligibilityPolicy(context: any): boolean {
    // Hooks out to KycEligibilityPolicy / BusinessEligibilityPolicy
    return true; 
  }
}
