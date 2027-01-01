# Lightsail release gates

The ci/lightsail-phase5 branches run checks only. Review the API changes against
release/studio-cover-20270101 (not the older main) and the web changes against
main. Verify the deployed revisions before merging: the existing hosts may deploy
immediately on merge. Never turn on both daily backup jobs at once.

1. Keep LIGHTSAIL_ENABLED unset initially. Confirm the two GHCR packages
   event-marketplace-api and event-marketplace-web are private and owned by
   pasindumadushanr. Allow only trusted maintainers to update the release
   branches and packages. Set frontend repository variables NEXT_PUBLIC_API_URL
   (HTTPS origin without trailing slash) and NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
   NEXT_PUBLIC_GA_ID and NEXT_PUBLIC_CARTO_API_KEY are optional and public.
2. Provision /etc/nakathata (root, 0700), web.env and api.env (0600, Docker
   env-file format). Set NEXT_PUBLIC_API_URL at runtime to the build value.
   Configure real API settings, including the existing encryption keys, verified
   RDS TLS and OAuth callbacks. Mount the minimum files readable by uid 1000
   in /etc/nakathata/api-secrets. If RDS_DAILY_BACKUP=true, include
   backup-db-password and sydney-root.pem and check pg_dump compatibility.
   Use external media storage; container files are ephemeral. No automatic
   schema migrations. Never put secrets in Git, image layers or build arguments.
3. Authenticate root Docker to ghcr.io using a read-only package credential
   via --password-stdin. Keep the Lightsail SSH key out of GitHub. Install the
   reviewed deploy.sh under /opt/nakathata and both units in /etc/systemd/system,
   owned by root. Run systemctl daemon-reload. Do not use a general-purpose
   self-hosted Actions runner on this host.
4. Set LIGHTSAIL_ENABLED=true individually before a reviewed release push.
   Wait for successful checks and image publication. Run bash /opt/nakathata/deploy.sh
   with api first and web second. Verify both loopback services, authentication,
   guest uploads, backups, Nginx/TLS and rollback before DNS cutover.
5. For automatic updates create /etc/nakathata/api.enabled and web.enabled
   and enable --now nakathata@api.timer and nakathata@web.timer with systemctl.
   Inspect journalctl -u nakathata@api -u nakathata@web. Stop the timers to
   pause deployments. During upgrades the prior container is stopped briefly;
   failed startup or health checks restart it, except on the initial install.
   A failed image ID is skipped until a new image arrives or an operator clears
   the corresponding .failed marker. Monitor disk space and retain rollback images.
