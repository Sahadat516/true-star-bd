# Asset Reference Model

To decouple the domain logic from CDN paths (like Cloudflare or AWS CloudFront), the Branding domain purely stores `StorageReference` pointers.

The CDN URL resolution belongs purely in the Frontend Application or a BFF (Backend For Frontend) formatting layer.

**Database Value:**
`brandProfile.logo = "storage://bucket/logos/93j4k2.png"`

**BFF Resolution:**
`https://cdn.projecttitan.com/logos/93j4k2.png`

This ensures that if the infrastructure swaps from AWS to Azure, the domain models do not require a data migration.
