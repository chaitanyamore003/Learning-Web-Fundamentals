import BrandIcon from "./BrandIcon";
export default function AuthFrame({ register = false, children }) {
  return (
    <div className="bl-container bl-auth-grid">
      <div className="bl-auth-form-area">
        <div className="bl-auth-form-inner">{children}</div>
      </div>
      <aside
        className="bl-auth-visual"
        aria-label="Blissora brand introduction"
      >
        <div className="bl-auth-visual-copy">
          <p className="bl-eyebrow">
            <BrandIcon name="sparkle" size={17} /> YOUR BLISSORA SPACE
          </p>
          <h2>
            {register ? "Start something" : "Welcome to your"}
            <br />
            <em>{register ? "beautiful." : "moment."}</em>
          </h2>
          <p>
            {register
              ? "Make time for the things that make you feel good."
              : "A space for your everyday beauty and wellness rituals."}
          </p>
        </div>
        <img
          src={`${import.meta.env.BASE_URL || "/"}blissora/hero.svg`}
          alt=""
          width="720"
          height="560"
        />
        <span className="bl-auth-visual-index">
          BLISSORA / THE ART OF SELF-CARE
        </span>
      </aside>
    </div>
  );
}
