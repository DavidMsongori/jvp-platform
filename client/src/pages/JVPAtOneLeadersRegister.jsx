
import "./JVPAtOneLeadersRegister.css";

export default function JVPAtOneLeadersRegister() {
  return (
    <main className="leaders-registration-page">
      <section className="leaders-registration-container">
        <div className="leaders-registration-header">
          <span className="leaders-registration-label">
            JVP @ 1 ANNIVERSARY
          </span>

          <h1>Leaders Registration</h1>

          <p>
            Register your details as a leader attending the
            JVP @ 1 First Anniversary Celebration in Lamu County.
          </p>
        </div>

        <div
          className="registration-closed-notice"
          role="status"
        >
          <div className="registration-closed-icon">
            <span aria-hidden="true">✓</span>
          </div>

          <h2>Registration Closed</h2>

          <p>
            Leaders registration for the JVP @ 1 First Anniversary
            Celebration is officially closed.
          </p>

          <p>
            Thank you to all leaders who successfully submitted
            their registration details. We look forward to
            welcoming you to Lamu County.
          </p>
        </div>
      </section>
    </main>
  );
}
