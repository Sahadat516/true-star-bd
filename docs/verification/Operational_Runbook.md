# Operational Runbook: Verification Domain

## Alert: High Queue Latency (Manual Review)
**Symptom**: Cases stuck in `PendingManualReview` > 24 hours.
**Action**: Check `manual-review` Queue sizes in DB. Increase reviewer assignment capacity or verify if the automated `WorkflowCoordinator` hook dropping cases into the queue is failing.

## Alert: Checkpoint Corruption (Workflow Engine)
**Symptom**: `CheckpointCorrupted` error in logs during workflow auto-advance.
**Action**: Manually call `RestoreWorkflow` via the Admin Support API to revert the workflow aggregate to the previous safe snapshot (`version - 1`).

## Provider Failures (Storage Layer)
**Symptom**: `StorageReferenceInvalid` errors spiking on document upload.
**Action**: Ensure S3/Blob presigned URL generator in the `StorageProvider` adapter has active, unexpired IAM credentials.
