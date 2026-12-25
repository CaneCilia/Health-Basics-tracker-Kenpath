import { getReport } from '../services/report.service.js'
import { parseReportQuery } from '../validators/report.validator.js'

export async function report(req, res) {
  const query = parseReportQuery(req.query)
  res.set('Cache-Control', 'no-store')
  res.json({ report: await getReport(req.user.id, query) })
}
