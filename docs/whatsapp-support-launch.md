# Launch Nakathata WhatsApp customer replies

## Human takeover (requires the matching backend release)

Keep `messages` enabled and also subscribe to `smb_message_echoes` for the connected WhatsApp Business app. Confirm actual delivery with a staff-owned conversation before relying on it. A received manual echo cancels unclaimed replies for that chat and starts a 24-hour pause from the message timestamp. Another manual reply renews it. Only an explicit customer `MENU` restarts during this pause. No message is sent just because the pause expires. A missing echo cannot trigger takeover, and a reply already sent or claimed cannot be recalled.

Unrecognized text during language/menu/design selection now hands off once. Repeated same-step commands within 10 seconds are suppressed; an unclaimed prompt is replaced by a newer selection. The queue waits at least three seconds before claiming a reply. No schema change is needed. No automated handoff notification is sent to staff; monitor the business inbox.

This is the production bot, not the old PowerShell test bot or Cloudflare quick tunnel. It only sends plain-text replies to recent inbound customer texts, including WhatsApp users identified by a business-scoped user ID rather than a phone number. It never sends broadcasts, templates, or order confirmations. It guides customers in Sinhala and English and stops automatically after a handoff until they ask for `MENU` or `LANGUAGE`. People continue reading and replying in the WhatsApp Business app. Media-only messages are left for manual support.

1. Use a release containing only the intended backend files. The existing production database is not baselined in Prisma migration history. With the verified production connection configured privately, run `node scripts/rollout-whatsapp-support.cjs` for a read-only preflight. After authorizing the additive schema change, run `node scripts/rollout-whatsapp-support.cjs --apply-whatsapp-support`. It creates only the three WhatsApp tables in one transaction, leaves existing application data and migration history alone, and refuses partial or unexpected schemas. Do not run `prisma migrate deploy` with historical migrations against this database. The bot remains off unless explicitly enabled.
2. In the Nakathata.lk portfolio, use a dedicated Meta system user with access to the existing `Nakathata Support` app and the live WhatsApp asset. Generate a server token scoped to that app and asset with `whatsapp_business_management` and `whatsapp_business_messaging`. Check it in Meta's debugger before using it. The dashboard User Token is temporary and must not be relied on for continuous operation. Never share a token, app secret, or verify token in a chat or screenshot.
3. Add these settings privately on the existing Render backend service. Do not put credentials in Git.

   | Key | Value |
   | --- | --- |
   | `WA_SUPPORT_ACCOUNT_ID` | `2061103627924183` (Messaging account ID) |
   | `WA_SUPPORT_PHONE_NUMBER_ID` | `1355375747667834` (number ending 2353) |
   | `WA_SUPPORT_GRAPH_VERSION` | `v27.0` |
   | `WA_SUPPORT_MONTHLY_LIMIT` | `1000` or a lower limit |
   | `WA_SUPPORT_APP_SECRET` | App secret from Nakathata Support, never from a screenshot |
   | `WA_SUPPORT_ACCESS_TOKEN` | Live server token for the account above |
   | `WA_SUPPORT_VERIFY_TOKEN` | Your own randomly generated secret (24–128 letters, digits, underscores or hyphens) |
   | `WA_SUPPORT_ENABLED` | `true` after the database migration and configuration are ready |

4. Deploy the backend. In Meta **Nakathata Support → WhatsApp → Configuration**, set the callback to the live backend origin plus `/whatsapp/webhook` (for the existing Render hostname: `https://event-marketplace-api.onrender.com/whatsapp/webhook`). Set the same verify token, verify and save, and make sure the **messages** field is subscribed. Do not keep the `trycloudflare.com` callback for the live business account.
5. With the live account token in Meta Graph API Explorer, subscribe the app once using **POST** `2061103627924183/subscribed_apps`. Expect `{"success": true}`. **GET** on the same path should then list `Nakathata Support`. The POST enables delivery of new account events to this backend; do not run it before verifying the live callback.
6. After enabling for customers, check from another phone by sending `Hi` to the existing 2353 number. Verify the language menu and one help option. Keep normal WhatsApp Business app access and follow up manually after handoff. The WhatsApp app currently requests opening it at least every 14 days to keep its platform connection active.

Keep payment details unset for a no-card setup. Meta's first 1,000 monthly service replies per phone number are free under the current schedule; without a payment method, Meta stops supplying additional service replies. The bot also counts its own queued reply attempts and caps them independently, per month in Asia/Colombo and at 20 per sender per day. Do not rely on the bot to monitor usage made by another sender or platform. The app's state and duplicate keys expire; it does not store incoming message text, and clears delivery details when claiming replies. Ambiguous delivery errors are logged without recipient, text or secrets and are not resent.

Rollback: set `WA_SUPPORT_ENABLED=false` and restart the backend. The bot stops replying; do not remove the phone number, WhatsApp Business account or payment settings. If later removing the app's webhook subscription, target the live Messaging account and confirm the app first.

- [Meta system user tokens](https://developers.facebook.com/docs/business-management-apis/system-users/install-apps-and-generate-tokens/)
- [Meta account subscription API](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-account/subscribed-apps-api/)
- [Meta service message free tier](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing#free-tier-of-monthly-service-messages)
- [Render environment settings](https://render.com/docs/configure-environment-variables)
