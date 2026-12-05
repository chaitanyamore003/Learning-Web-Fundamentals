import { Link } from "react-router-dom";
import Card from "../shared/Card";

export default function BookingMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:ml-auto animate-fade-in-up delay-200">
      {/* Soft glow behind the card */}
      <div className="absolute inset-0 -z-10 translate-x-4 translate-y-4 rounded-2xl bg-lavender/20 blur-lg" />

      <Card className="relative overflow-hidden border border-charcoal/10 p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
          <div>
            <p className="font-serif text-lg text-charcoal">Your next visit</p>
            <p className="text-sm text-charcoal/60">Friday, Oct 24 · 2:00 PM</p>
          </div>
          <img
            src="/BlissoraLogo.png"
            alt="Blissora"
            className="h-10 w-10 shrink-0 rounded-full"
          />
        </div>

        <div className="py-6 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-charcoal/5 flex items-center justify-center">
                {/* Abstract icon to replace images */}
                <svg
                  className="w-5 h-5 text-charcoal/40"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-charcoal">
                  Signature Facial
                </p>
                <p className="text-xs text-charcoal/60">60 min · with Sarah</p>
              </div>
            </div>
            <p className="text-sm font-medium text-charcoal">$120</p>
          </div>

          <div className="h-px w-full bg-charcoal/5"></div>

          <Link
            to="/login"
            className="block w-full rounded-lg bg-lavender/10 py-3 text-center text-sm font-medium text-lavender transition-colors hover:bg-lavender/20"
          >
            Manage Booking
          </Link>
        </div>
      </Card>
    </div>
  );
}
