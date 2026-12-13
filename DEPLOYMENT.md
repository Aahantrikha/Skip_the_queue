# Free demo deployment

`render.yaml` creates one free web service. Connect it to a new, isolated PostgreSQL database through `DATABASE_URL`. Render generates `SESSION_SECRET`; the app refuses to start without a secret of at least 32 characters. The start command applies the checked-in migrations before serving requests.

The demo starts with sample menu items, no owner account, and no tables. Sign up with an account you control, then promote only that account in the new demo database:

```sql
UPDATE users SET role = 'owner' WHERE email = 'YOUR_SIGNUP_EMAIL';
```

Log out and log in again, then add a table in the owner dashboard. Never run the old public default-owner credential on a live deployment.

The free demo accepts pay-at-counter orders. Online payment is hidden and its API returns 503 until Razorpay keys are configured and `VITE_ENABLE_ONLINE_PAYMENTS=true` is set for the build. Only use sandbox payment keys for a demo. Render free services sleep when idle; the external database keeps orders across restarts.
