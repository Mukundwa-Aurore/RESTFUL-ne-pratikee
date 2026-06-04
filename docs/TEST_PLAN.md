# Test Plan — Fire Extinguisher Management System

## Automated tests (backend)

From the `backend` folder:

```bash
npm install
npm test
```

| Suite | File | What it verifies |
|-------|------|------------------|
| Validation | `tests/validation.test.js` | Email (`@` required), password, name, OTP, UUID |
| RBAC | `tests/authorize.test.js` | `authorize('ADMIN')` blocks INSPECTOR |
| OpenAPI | `tests/swagger.test.js` | All route groups documented; extinguisher POST is Admin only |
| API | `tests/api.test.js` | Health check; login/register validation; 401 without JWT |
| Password reset | `tests/passwordReset.test.js` | Forgot 404 if unknown email; OTP reset; password match |

## Manual demo checklist

1. **Health:** `GET http://localhost:5000/api/health` → `{ "status": "OK" }`
2. **Swagger:** Open `http://localhost:5000/api-docs` — Authentication, Users, Orders, Cart, Activity Logs tabs present
3. **Login:** Invalid email (no `@`) → validation error
4. **Forgot password:** Unknown email → error “No account found”; known email → OTP in email/console
5. **Reset password:** Enter OTP + new password + confirm → login with new password
4. **Admin:** Create extinguisher; Inspector cannot (403 if attempted via API)
5. **Export:** Reports → PDF download opens correctly

## Credentials (seed)

See [README.md](../README.md#default-login-credentials).
