import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandIcon from "../components/brand/BrandIcon";
import TreatmentExplorer from "../components/discovery/TreatmentExplorer";
import LandingPreloader from "../components/landing/LandingPreloader";

const questions = [
  [
    "What is Blissora?",
    "Blissora is a salon appointment booking application being built to make beauty and wellness discovery and booking easier.",
  ],
  [
    "Can I book an appointment now?",
    "You can currently create an account, sign in and manage your profile. Live salon availability and appointment booking are not connected in this frontend yet.",
  ],
  [
    "Do I need an account to explore?",
    "No. You can explore the treatment guide without signing in. Create an account to access your personal account space.",
  ],
  [
    "How do I manage my account?",
    "Sign in and open My account to update your personal details or change your password.",
  ],
];

export default function LandingPage() {
  const auth = useAuth();
  const signedIn = Boolean(
    auth?.user || auth?.accessToken || auth?.isAuthenticated === true,
  );
  const next = signedIn ? "/account" : "/register";

  return (
    <>
      <LandingPreloader />
      <TreatmentExplorer signedIn={signedIn} />

      <section className="bl-features" id="features">
        <div className="bl-container bl-section">
          <div className="bl-section-head">
            <div>
              <p className="bl-eyebrow">BUILT AROUND YOU</p>
              <h2>Less fuss. More you.</h2>
              <p className="bl-section-description">
                A simple experience for every self-care ritual.
              </p>
            </div>
          </div>

          <div className="bl-feature-grid">
            {[
              [
                "search",
                "01",
                "Explore your options",
                "Browse treatment categories and find ideas for your next self-care moment.",
              ],
              [
                "user",
                "02",
                "Make it personal",
                "Create your own account and keep your personal information in one place.",
              ],
              [
                "calendar",
                "03",
                "Your next appointment",
                "The upcoming booking experience will bring service selection and scheduling together.",
              ],
            ].map(([icon, number, title, description]) => (
              <article className="bl-feature" key={number}>
                <div className="bl-feature-top">
                  <span className="bl-icon-tile">
                    <BrandIcon name={icon} size={24} />
                  </span>
                  <span className="bl-feature-number">{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bl-container bl-editorial-wrap">
        <div className="bl-editorial">
          <div>
            <p className="bl-eyebrow">YOUR PERSONAL SPACE</p>
            <h2>
              Make a little time
              <br />
              <em>for yourself.</em>
            </h2>
            <p>
              One account for your beauty and wellness journey. Start by setting
              up your Blissora profile.
            </p>
            <Link className="bl-btn bl-btn-primary" to={next}>
              {signedIn ? "Open my account" : "Create your account"}{" "}
              <BrandIcon name="arrow" size={18} />
            </Link>
          </div>
          <img
            src={`${import.meta.env.BASE_URL || "/"}blissora/spa.svg`}
            alt=""
            loading="lazy"
            width="560"
            height="360"
          />
        </div>
      </section>

      <section className="bl-container bl-section bl-faq" id="faq">
        <div>
          <p className="bl-eyebrow">A FEW THINGS TO KNOW</p>
          <h2>Good to know.</h2>
          <p className="bl-section-description">
            Everything you need to get started.
          </p>
        </div>
        <div className="bl-faq-list">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <BrandIcon name="plus" size={20} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
