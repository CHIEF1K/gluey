import { reportReasons } from "../src/lib/report-reasons.ts";
import { getStreamReportStore } from "../src/lib/stream-report-store.ts";

const reports = getStreamReportStore().list();
if (!reports.length) console.log("No stream reports yet.");
else console.table(reports.map((report) => ({
  Match: report.slug,
  Server: report.serverName,
  Reason: reportReasons[report.reason],
  Count: report.count,
  "Last reported (UTC)": new Date(report.lastReportedAt).toISOString(),
})));
