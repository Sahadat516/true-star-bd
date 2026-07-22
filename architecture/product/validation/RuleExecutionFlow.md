# Rule Execution Flow
1. API receives ValidateProductRequest containing Target ID and the current payload graph.
2. The Application loads the ValidationAggregate.
3. The Pipeline checks all `dependencies` within the loaded `RuleSet`.
4. Rules evaluate the Context payload.
5. A `ValidationReport` is materialized and `isPublishReady` is evaluated based strictly on the absence of `SeverityLevel.BLOCKER` faults.\n