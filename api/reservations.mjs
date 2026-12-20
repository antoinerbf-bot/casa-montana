// Fonction serverless Vercel : POST /api/reservations
import { runApi } from '../server/vercel-api.mjs';

export default function handler(req, res) {
  return runApi(req, res, '/api/reservations');
}
