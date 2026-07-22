# Classification Model
- **ClassificationRule**: Holds dynamic conditions (e.g., 'if brand == Apple') and actions ('classify as SmartPhone').
- **Constraints**: Maps specific validation checks to bound Attributes (e.g., 'brand' must exist in lookup table X).
- **AttributeTemplate**: A set of required/optional attributes inherited by products mapped to this taxonomy node.
- **Synonym/Canonical**: Normalizes ingested data (e.g., 'cellphone' -> 'Mobile Phone').\n