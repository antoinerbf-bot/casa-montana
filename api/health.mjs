// Fonction serverless Vercel : GET /api/health
import { runApi } from '../server/vercel-api.mjs';

export default function handler(req, res) {
  return runApi(req, res, '/api/health');
}
