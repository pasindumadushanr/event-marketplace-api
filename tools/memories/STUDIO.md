# Design Studio albums (separate from the localhost pilot)

Deploy the MemoryAlbum migration before enabling this feature. Grant the runtime role SELECT, INSERT, UPDATE on "MemoryAlbum" and the backup role SELECT. Protect backups: they contain guest capabilities and encrypted Google refresh credentials. Keep the key separately.

- R2: MEM_R2_ACCOUNT, MEM_R2_PRIVATE_BUCKET, MEM_R2_KEY, MEM_R2_SECRET. Create a dedicated bucket with public access disabled and no public domain or public Worker. Restrict the token to this bucket (HeadBucket, PutObject). The connection check verifies access, not privacy. Staff retrieve files from memories/<project UUID>/ in the private bucket for manual delivery.
- Drive: enable Drive API, configure Google web OAuth with drive.file scope, offline consent and exact callback MEM_API_ORIGIN/memories/callback. Set MEM_API_ORIGIN to the public HTTPS backend origin without trailing slash, MEM_GOOGLE_ID, MEM_GOOGLE_SECRET and MEM_TOKEN_KEY (32 cryptographically random bytes encoded as 64 hex characters). Never expose these values to the frontend. Redact URLs for connect/callback and authorization headers from access logs.
- Set NEXT_PUBLIC_API_URL on the frontend, open Studio on the public website (the QR uses its origin). Never print production cards from localhost or preview deployments.
- Save an order, verify destination, then activate R2 or privately share the 30-minute Drive link with the couple. Check connection and confirm folder ID with the couple before activating. Setup fixes the destination; pause stops new reservations but not uploads in flight. Pause after the wedding. No automatic deletion or transfer. Agree on retention and remove files manually. Couples can revoke Drive access via Google.
- JPG, PNG, WebP, MP4; 5 MiB per file, 100 MiB or 500 files per album. Treat files as untrusted; signature checks are not malware scanning. Test both providers with disposable orders, check folder isolation, pause and resume, and scan a printed card on another device before accepting real orders.

Offline test from backend: node tools/memories/studio-test.cjs
