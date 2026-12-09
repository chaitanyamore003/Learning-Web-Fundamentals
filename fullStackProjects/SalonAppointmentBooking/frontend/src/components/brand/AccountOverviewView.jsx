import { Link } from "react-router-dom";
import BrandIcon from "./BrandIcon";
// Use ONLY in the existing customer branch of AccountPage. Preserve role checks.
export default function AccountOverviewView({ name }) {
  const firstName = typeof name === "string" ? name.trim().split(/\s+/)[0] : "";
  return (
    <section className="bl-overview" aria-labelledby="bl-overview-title">
      <p className="bl-eyebrow">YOUR PERSONAL SPACE</p>
      <h1 id="bl-overview-title">
        {firstName ? `Hello, ${firstName}.` : "Hello there."}
      </h1>
      <p className="bl-overview-subtitle">
        Everything about your Blissora account, in one place.
      </p>
      <div className="bl-account-spotlight">
        <div>
          <p className="bl-eyebrow">YOUR NEXT RITUAL</p>
          <h2>Make time for you.</h2>
          <p>
            Explore our treatment guide while the live booking experience is
            being prepared.
          </p>
          <Link className="bl-btn bl-btn-primary" to="/#categories">
            Explore treatments <BrandIcon name="arrow" size={18} />
          </Link>
        </div>
        <img
          src={`${import.meta.env.BASE_URL || "/"}blissora/spa.svg`}
          alt=""
          width="560"
          height="360"
        />
      </div>
      <div className="bl-account-heading">
        <h2>Account settings</h2>
        <p>Keep your personal details and security up to date.</p>
      </div>
      <div className="bl-account-cards">
        {[
          [
            "user",
            "Personal details",
            "Manage your profile and contact information.",
            "/account/profile",
          ],
          [
            "lock",
            "Password & security",
            "Update your password and keep your account secure.",
            "/account/password",
          ],
        ].map(([icon, title, desc, to]) => (
          <Link to={to} className="bl-settings-card" key={to}>
            <span className="bl-icon-tile">
              <BrandIcon name={icon} size={22} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
            <BrandIcon name="chevron" size={20} />
          </Link>
        ))}
      </div>
      <div className="bl-account-note">
        <BrandIcon name="info" size={20} />
        <div>
          <strong>Appointments are coming next</strong>
          <p>Live bookings and appointment history are not connected yet.</p>
        </div>
      </div>
    </section>
  );
}
