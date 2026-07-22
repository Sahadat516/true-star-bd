# Locale Fallback Resolution Strategy
```mermaid
flowchart TD
    Request[Client requests fr-CA] --> Check[Check fr-CA in localizations]
    Check -- Not Found --> Map[Lookup FallbackPolicy]
    Map -- "Fallback: fr-FR" --> Check2[Check fr-FR in localizations]
    Check2 -- Not Found --> Map2[Lookup FallbackPolicy]
    Map2 -- "No specific fallback" --> Default[Return defaultLocale en-US]
```\n