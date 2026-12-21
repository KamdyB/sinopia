// frontend/src/CheckinPage.tsx
// The athlete-facing page. No accounts, no navigation, four taps per
// question, mobile first. Reached by a link the coach shared.
import { useEffect, useState } from "react";
import { CheckinPayload } from "./types";
import { submitCheckin, validateCheckinToken } from "./api";

const LEGAL_BASE_URL = (import.meta.env.VITE_LEGAL_BASE_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5174")).replace(/\/$/, "");

type AnswerKey = "sleep" | "energy" | "soreness" | "stress";

const QUESTIONS: { key: AnswerKey; label: string; low: string; high: string }[] = [
  { key: "sleep", label: "How did you sleep?", low: "Very badly", high: "Very well" },
  { key: "energy", label: "How is your energy today?", low: "Empty", high: "Full of energy" },
  { key: "soreness", label: "How sore are your muscles?", low: "Very sore", high: "Not sore" },
  { key: "stress", label: "How stressed do you feel?", low: "Very stressed", high: "Very calm" },
];

const AREAS = [
  "Head",
  "Shoulder",
  "Chest or back",
  "Hip or groin",
  "Thigh",
  "Knee",
  "Ankle or foot",
  "Other",
];

export function CheckinPage({ token }: { token: string }) {
  const [linkValid, setLinkValid] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [sessionDate, setSessionDate] = useState<string | null>(null);
  const [sessionDuration, setSessionDuration] = useState<number | null>(null);
  const [rpe, setRpe] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<AnswerKey, number>>({
    sleep: 0,
    energy: 0,
    soreness: 0,
    stress: 0,
  });
  const [pain, setPain] = useState(false);
  const [painArea, setPainArea] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    validateCheckinToken(token)
      .then((context) => {
        if (!cancelled) {
          setLinkValid(context.valid);
          setSessionOpen(context.session_open);
          setSessionDate(context.session_date);
          setSessionDuration(context.session_duration_minutes);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError("This check-in link is not valid.");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const ready = QUESTIONS.every((q) => answers[q.key] > 0) && (!sessionOpen || rpe !== null);

  const handleSubmit = async () => {
    if (!ready) {
      setSubmitError("Answer all four questions and rate the session effort if prompted.");
      return;
    }
    if (pain && !painArea) {
      setSubmitError("Tap where it hurts.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    const payload: CheckinPayload = {
      token,
      ...(sessionOpen && rpe !== null ? { rpe } : {}),
      ...answers,
      pain,
      ...(pain ? { pain_area: painArea } : {}),
    };
    try {
      await submitCheckin(payload);
      setDone(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not send the check-in.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="checkin">
        <a className="checkin-brand" href="/" aria-label="Sinopia home"><img src="/sinopia-lockup.svg" alt="Sinopia" /></a>
        <h1>Thank you</h1>
        <p>Your check-in reached your coach. You can close this page.</p>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="checkin">
        <h1>Link not valid</h1>
        <p>{loadError}</p>
      </div>
    );
  }
  if (!linkValid) {
    return (
      <div className="checkin">
        <h1>Loading check-in</h1>
        <p>Please wait.</p>
      </div>
    );
  }
  return (
    <div className="checkin">
      <h1>Check in for today</h1>
      <p className="checkin__sub">
        Takes under 20 seconds. Your coach can see these answers, including any pain report.
        Only continue if your coach has explained why this information is being collected.
        For questions or a deletion request, contact your coach.
      </p>
      {sessionOpen && (
        <fieldset className="checkin__question">
          <legend>How hard did the session feel? (0–10)</legend>
          <p className="checkin__ends">{sessionDate ? `Session date: ${sessionDate}` : "Your team session is open"}{sessionDuration ? ` · ${sessionDuration} minutes` : ""}</p>
          <p className="checkin__ends">0 = rest, 10 = hardest effort</p>
          <div className="checkin__scale">
            {Array.from({ length: 11 }, (_, value) => value).map((value) => (
              <button type="button" key={value} className={rpe === value ? "checkin__pick is-chosen" : "checkin__pick"} onClick={() => setRpe(value)}>{value}</button>
            ))}
          </div>
        </fieldset>
      )}

      {QUESTIONS.map((q) => (
        <fieldset className="checkin__question" key={q.key}>
          <legend>{q.label}</legend>
          <div className="checkin__scale">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                type="button"
                key={value}
                className={
                  answers[q.key] === value
                    ? "checkin__pick is-chosen"
                    : "checkin__pick"
                }
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [q.key]: value }))
                }
              >
                {value}
              </button>
            ))}
          </div>
          <div className="checkin__ends">
            <span>{q.low}</span>
            <span>{q.high}</span>
          </div>
        </fieldset>
      ))}
      <fieldset className="checkin__question">
        <legend>Any pain today?</legend>
        <div className="checkin__scale">
          <button
            type="button"
            className={pain ? "checkin__pick" : "checkin__pick is-chosen"}
            onClick={() => setPain(false)}
          >
            No
          </button>
          <button
            type="button"
            className={pain ? "checkin__pick is-chosen" : "checkin__pick"}
            onClick={() => setPain(true)}
          >
            Yes
          </button>
        </div>
      </fieldset>
      {pain && (
        <fieldset className="checkin__question">
          <legend>Where does it hurt?</legend>
          <div className="checkin__areas">
            {AREAS.map((area) => (
              <button
                type="button"
                key={area}
                className={
                  painArea === area
                    ? "checkin__pick is-chosen"
                    : "checkin__pick"
                }
                onClick={() => setPainArea(area)}
              >
                {area}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <button
        type="button"
        className="checkin__submit"
        onClick={handleSubmit}
        disabled={!ready || submitting}
      >
        {submitting ? "Sending..." : "Send check-in"}
      </button>
      {submitError && <p className="checkin__error">{submitError}</p>}
      <p className="checkin__sub">
        <a href={LEGAL_BASE_URL + "/privacy"}>Privacy</a>{" · "}
        <a href={LEGAL_BASE_URL + "/terms"}>Terms</a>{" · "}
        <a href={LEGAL_BASE_URL + "/delete-account"}>Deletion requests</a>
      </p>
    </div>
  );
}
