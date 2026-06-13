import type { ResolutionDetails } from "../types";

interface ResolutionPanelProps {
  resolution: ResolutionDetails | null;
  hasSession: boolean;
}

export function ResolutionPanel({ resolution, hasSession }: ResolutionPanelProps) {
  return (
    <section className="panel resolution-panel">
      <header className="panel-header">
        <div className="panel-icon resolution-icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7h16M4 12h10M4 17h16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="18" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        <div>
          <p className="panel-eyebrow">Screen 3</p>
          <h2>Airline Resolution</h2>
          <p className="panel-subtitle">EC261 &amp; duty of care</p>
        </div>
      </header>

      {!hasSession || !resolution ? (
        <div className="empty-state resolution-empty">
          <div className="resolution-placeholder">
            <span>€</span>
            <span>250</span>
          </div>
          <p>Resolution details will populate here after the assistant responds.</p>
          <p className="muted">Compensation, rebooking, vouchers, and hotel info.</p>
        </div>
      ) : (
        <div className="resolution-grid">
          <article className="resolution-card highlight">
            <h3>EC261 Eligibility</h3>
            <p className={`verdict ${resolution.eligible === true ? "yes" : resolution.eligible === false ? "no" : "unknown"}`}>
              {resolution.eligible === true
                ? "Eligible for compensation"
                : resolution.eligible === false
                  ? "Not eligible"
                  : "Pending assessment"}
            </p>
            {resolution.compensation && (
              <p className="compensation-amount">{resolution.compensation}</p>
            )}
          </article>

          <article className="resolution-card">
            <h3>Rebooking</h3>
            <p>{resolution.rebooking ?? "Awaiting confirmation from airline."}</p>
          </article>

          <article className="resolution-card">
            <h3>Duty of Care</h3>
            {resolution.dutyOfCare.length > 0 ? (
              <ul>
                {resolution.dutyOfCare.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="muted">No duty-of-care items detected yet.</p>
            )}
          </article>

          <article className="resolution-card summary-card">
            <h3>Passenger Summary</h3>
            <p>{resolution.summary}</p>
          </article>
        </div>
      )}
    </section>
  );
}
