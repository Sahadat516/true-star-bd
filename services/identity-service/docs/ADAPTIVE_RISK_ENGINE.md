# Adaptive Risk Engine (Sprint 02.13)

## Overview
A dynamic risk scoring platform that intercepts authentication and critical actions to determine if a request should be `ALLOW`, `CHALLENGE` (Require MFA), `DENY`, or `FLAG`. 

## Architecture Pipeline
1. **Signal Aggregation**: Context parameters (New IP, New Device, Impossible Travel, Geo-Location) are mapped to heuristic scores (e.g., Impossible Travel = +80 risk).
2. **Dynamic Policy Evaluation**: `RiskPolicy` entities are queried in descending priority order. If a contextual `condition` matches a policy, the policy `action` is applied.
3. **Threshold Enforcement**: Hard-coded thresholds intercept total scores (e.g., `score >= 80 -> DENY`, `score >= 40 -> CHALLENGE`).
4. **Assessment Persistence**: Outcomes are immutably logged into `RiskAssessment` for SOC investigation.

## Security Posture (STRIDE)
- **Spoofing**: Risk context is derived server-side via Edge request metadata (IP, TLS Fingerprinting, ASN) to prevent client-side context spoofing.
- **Elevation of Privilege**: The risk API is prefixed with `/internal/` ensuring external actors cannot manually seed benign assessments.
- **Repudiation**: The engine inherently enforces audit trails via `RiskAssessmentStartedEvent` and `RiskAssessmentCompletedEvent`.

## MFA Orchestration
When `CHALLENGE` is returned, the Orchestrator will redirect the user to the `MfaMethod` verification prompt, proving possession before issuing the `IdToken` / `RefreshToken`.
