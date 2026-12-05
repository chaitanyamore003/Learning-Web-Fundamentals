export default function TrustSection() {
  return (
    <section className="border-y border-charcoal/5 bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-charcoal/40 mb-8 animate-fade-in-up">
          Designed for your peace of mind
        </p>
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {/* Using text instead of logos to keep it clean without images */}
          <span className="font-serif text-xl text-charcoal">Bookings</span>
          <span className="font-serif text-xl text-charcoal">Salon Care</span>
          <span className="font-serif text-xl text-charcoal">Spa Days</span>
          <span className="font-serif text-xl text-charcoal">Wellness</span>
          <span className="font-serif text-xl text-charcoal">Beauty</span>
        </div>
      </div>
    </section>
  );
}
