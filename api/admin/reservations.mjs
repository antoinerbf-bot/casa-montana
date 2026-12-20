// Fonction serverless Vercel : GET /api/admin/reservations (en-tête Authorization: Bearer ADMIN_TOKEN)
import { runApi } from '../../server/vercel-api.mjs';

export default function handler(req, res) {
  return runApi(req, res, '/api/admin/reservations');
}
