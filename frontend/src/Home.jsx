import { useEffect, useState } from "react";
import {
  ArrowRight, CalendarCheck, Car, Droplets, Gauge, Menu, ShieldCheck, Sparkles, Wrench, X,
} from "lucide-react";
import { api } from "./api";
import { IMAGES, SHOWCASE, mediaForService, rupees } from "./lib";
import { Brand } from "./ui";

const ICONS = [Wrench, Droplets, Gauge, ShieldCheck, Car, Sparkles];

export default function Home({
  session,
  onBook,
  onAuth,
  onDashboard,
  onExplore,
  theme = "light",
  onToggleTheme,
}) {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api("/api/public/services")
      .then(setServices)
      .catch((err) => setError(err.message));
  }, []);

  const go = (fn) => {
    setOpen(false);
    fn();
  };

  return (
    <div className="site">
      <header className="site-nav">
        <Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

        <nav className={open ? "open" : ""}>
          <a href="#services" onClick={() => setOpen(false)}>Services</a>
          <a href="#workshop" onClick={() => setOpen(false)}>Workshop</a>
          <a href="#process" onClick={() => setOpen(false)}>How it works</a>

          <button
            type="button"
            className="ghost theme-toggle"
            onClick={() => go(onToggleTheme)}
            aria-label="Switch colour theme"
          >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
          </button>

          {session
            ? <button type="button" className="ghost" onClick={() => go(onDashboard)}>Dashboard</button>
            : <button type="button" className="ghost" onClick={() => go(() => onAuth("login"))}>Sign in</button>}

          <button type="button" className="primary" onClick={() => go(onBook)}>
            Book a Service
          </button>
        </nav>

        <button
          type="button"
          className="icon-btn nav-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(8,18,36,.86) 8%, rgba(8,18,36,.42) 55%, rgba(8,18,36,.18)), url(${IMAGES.hero})`,
        }}
      >
        <div className="hero-copy reveal">
          <p className="eyebrow light">Premium automotive care</p>
          <h1>Your Car Deserves the Best Care</h1>
          <p>
            Book servicing, washing, engine work and brake inspections with verified mechanics.
            Track every job from appointment to handover.
          </p>
          <div className="hero-actions">
            <button type="button" className="primary lg" onClick={onBook}>
              Book a Service <ArrowRight size={18} />
            </button>
            <button type="button" className="ghost light lg" onClick={onExplore}>
              Explore Services
            </button>
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <div className="section-intro">
          <p className="eyebrow">Live catalogue</p>
          <h2>Services priced from the workshop</h2>
          <p>Cards below use active services from the DriveCare API, not placeholder prices.</p>
        </div>

        {error && (
          <p className="form-error">
            {error}. Sign in after the API is available to book live slots.
          </p>
        )}

        <div className="service-grid">
          {(services.length
            ? services
            : SHOWCASE.map((item) => ({
                serviceName: item.title,
                description: item.text,
                price: null,
              }))
          ).map((service, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <article key={service.id || service.serviceName} className="service-card">
                <div
                  className="service-photo"
                  style={{ backgroundImage: `url(${mediaForService(service.serviceName)})` }}
                >
                  <span className="service-icon"><Icon size={18} /></span>
                </div>
                <div className="service-body">
                  <h3>{service.serviceName}</h3>
                  <p>{service.description}</p>
                  <div className="service-meta">
                    <b>{service.price != null ? rupees(service.price) : "Sign in for pricing"}</b>
                    <button type="button" className="primary" onClick={onBook}>Book now</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="workshop" className="section">
        <div className="section-intro">
          <p className="eyebrow">The workshop</p>
          <h2>Care for every surface, system and journey</h2>
        </div>

        <div className="showcase-grid">
          {SHOWCASE.map((item) => (
            <article key={item.title} className="showcase-card">
              <img
                src={item.title === "Premium Wash"
                  ? "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1400&q=80"
                  : item.image}
                alt={item.title}
                loading="lazy"
                onError={(event) => {
                  // If the remote Premium Wash photo fails, use a second car-wash photo.
                  if (item.title === "Premium Wash" && !event.currentTarget.dataset.fallback) {
                    event.currentTarget.dataset.fallback = "true";
                    event.currentTarget.src =
                      "https://images.unsplash.com/photo-1605164599901-5c5b9a4f6b1b?auto=format&fit=crop&w=1400&q=80";
                  }
                }}
              />
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="process" className="section process">
        <div className="section-intro">
          <p className="eyebrow">Simple flow</p>
          <h2>Book. Assign. Service. Track.</h2>
        </div>

        <div className="process-grid">
          {[
            ["01", "Choose a service", "Pick from live catalogue pricing and your garage vehicles."],
            ["02", "Confirm the slot", "Select date, time and notes. We lock the booking instantly."],
            ["03", "Workshop takes over", "Admins assign a mechanic. You watch progress in real time."],
            ["04", "Drive away sure", "Pay from receipts, review the job and keep service history."],
          ].map(([n, title, text]) => (
            <article key={n} className="process-card">
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div>
          <CalendarCheck size={28} />
          <div>
            <h2>Ready for a quieter, cleaner drive?</h2>
            <p>Create a customer account or sign in to book against real workshop availability.</p>
          </div>
        </div>
        <button type="button" className="primary lg" onClick={onBook}>Book a Service</button>
      </section>

      <footer className="site-footer">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
            <p>
              Your trusted vehicle care companion. Book services, connect with mechanics
              and track your vehicle's service journey in one place.
            </p>
          </div>

          <div className="site-footer-links">
            <h3>Explore</h3>
            <a href="#services">Our Services</a>
            <a href="#workshop">Why DriveCare</a>
            <a href="#process">How It Works</a>
          </div>

          <div className="site-footer-links">
            <h3>Your Account</h3>
            <button type="button" onClick={() => onAuth("login")}>Customer Login</button>
            <button type="button" onClick={() => onAuth("register")}>Create Account</button>
            <button type="button" onClick={() => onAuth("mechanic")}>Mechanic Login</button>
          </div>

          <div className="site-footer-contact">
            <h3>Get Started</h3>
            <p>Need vehicle maintenance? Book your service with DriveCare today.</p>
            <button type="button" className="primary" onClick={onBook}>
              Book a Service <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} DriveCare. All rights reserved.</span>
          <span>Smart vehicle care. Better journeys.</span>
        </div>
      </footer>
    </div>
  );
}
