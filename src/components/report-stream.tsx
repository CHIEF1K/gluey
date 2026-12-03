"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { reportReasons } from "@/lib/report-reasons";
import type { ReportReason } from "@/lib/report-reasons";
import { Icon } from "./icons";

type ReportServer = { id: string; name: string };

export function ReportStream({ slug, server }: { slug: string; server?: ReportServer }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reportedServer, setReportedServer] = useState<ReportServer>();
  const [reason, setReason] = useState<ReportReason | "">("");
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");

  function open() {
    setReason("");
    setError("");
    setStatus("ready");
    setReportedServer(server);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sent") {
      dialog.current?.close();
      return;
    }
    if (!reason || status === "sending") return;
    setStatus("sending");
    setError("");

    try {
      const response = await fetch(`/api/match/${encodeURIComponent(slug)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, server: reportedServer?.id ?? "" }),
      });
      if (response.ok) {
        setStatus("sent");
        return;
      }
      const data: { error?: string } = await response.json().catch(() => ({}));
      setError(data.error || "Could not send the report. Please try again.");
    } catch {
      setError("Could not send the report. Please try again.");
    }
    setStatus("ready");
  }

  return <>
    <button type="button" className="button report-stream-button" onClick={open}>
      <Icon name="flag" width="16" height="16" /> Report stream
    </button>
    <dialog className="report-stream-dialog" ref={dialog} aria-labelledby="report-stream-title" onCancel={(event) => {
      if (status === "sending") event.preventDefault();
    }}>
      <form onSubmit={submit} className="report-stream-form">
        <div className="report-stream-heading">
          <h2 id="report-stream-title">Report stream</h2>
          <button type="button" className="icon-button" aria-label="Close report" disabled={status === "sending"}
            onClick={() => dialog.current?.close()}><Icon name="close" width="18" height="18" /></button>
        </div>
        {status === "sent"
          ? <p className="report-stream-message" role="status">Report sent. Thanks for letting us know.</p>
          : <>
            {reportedServer && <p className="report-stream-server">Reporting {reportedServer.name}</p>}
            <fieldset className="report-stream-reasons" disabled={status === "sending"}>
              <legend>What went wrong?</legend>
              {Object.entries(reportReasons).map(([value, label]) => <label key={value}>
                <input type="radio" name="stream-reason" value={value} checked={reason === value}
                  onChange={() => setReason(value as ReportReason)} required /> {label}
              </label>)}
            </fieldset>
            {error && <p role="alert" className="report-stream-message">{error}</p>}
          </>}
        <button className="button report-stream-submit" type="submit" disabled={status !== "sent" && (!reason || status === "sending")}>
          {status === "sent" ? "Done" : status === "sending" ? "Sending…" : "Send report"}
        </button>
      </form>
    </dialog>
  </>;
}
