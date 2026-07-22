# Collection Model
By wrapping `MediaAsset` inside a `MediaReference`, we cleanly separate the physical file identity (URL, Checksum, AssetId) from its contextual assignment (Primary Status, Display Order).
This allows the exact same physical image to be uploaded once, but assigned as `Primary` on Variant A, and `Secondary` (Order 2) on Variant B seamlessly.\n