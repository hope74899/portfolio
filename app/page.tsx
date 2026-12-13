import RoboVoice from "./RoboVoice";
import RoboStage from "./RoboStage";
function Header() {
  return (
    <>
      {" "}
      <header>
        <a className="logo" href="#top">
          <b>✳︎</b>Rashid
        </a>
        <nav>
          <a href="#intro">Introduction</a>
          <a href="#skills">Skills</a>
          <a href="#work">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="themes">
          <RoboVoice />
          <button
            id="modeSwitch"
            type="button"
            role="switch"
            aria-label="Dark mode"
            aria-checked="false"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z" />
            </svg>
          </button>
        </div>
      </header>{" "}
    </>
  );
}
function Intro() {
  return (
    <>
      {" "}
      <section id="intro">
        <small>Muhammad Rashid · Lahore, Pakistan</small>
        <h1>
          Rashid<i>.</i>
        </h1>
        <h3>Full-stack &amp; Shopify developer</h3>
        <p>
          I build web apps and custom Shopify themes. My work ranges from
          searchable CRM dashboards to storefronts with Stripe checkout.
        </p>
        <div className="actions">
          <a className="pill" href="#work">
            View projects &nbsp; ↓
          </a>
          <a href="#contact">Get in touch ↘</a>
          <a href="/Muhammad-Rashid-Resume.pdf" download>
            Download CV ↓
          </a>
        </div>
      </section>
      <div className="rail">
        <a href="#skills">
          <b>↓</b> Scroll to explore
        </a>
        <span>Introduction</span>
      </div>{" "}
    </>
  );
}
function Skills() {
  return (
    <>
      {" "}
      <section id="skills">
        <small>Skills</small>
        <h2>
          My toolkit<i>.</i>
        </h2>
        <dl>
          <dt>Interfaces</dt>
          <dd>
            I turn Figma designs into reusable components with React, Next.js
            and Tailwind CSS.
          </dd>
          <dt>Backend</dt>
          <dd>
            I build REST APIs with Node.js, Express and NestJS, using MongoDB or
            PostgreSQL for storage.
          </dd>
          <dt>Shopify</dt>
          <dd>
            I develop and customize themes with Liquid and Shopify CLI, fix
            layout issues and improve store speed.
          </dd>
          <dt>Deployment</dt>
          <dd>
            I’ve deployed web apps to a Linux VPS and used Vercel and Render for
            hosting.
          </dd>
        </dl>
        <small>Drag to spin the globe</small>
      </section>{" "}
    </>
  );
}
function Projects() {
  return (
    <>
      {" "}
      <section id="work">
        <small>Selected work</small>
        <h2>
          Projects<i>.</i>
        </h2>
        <article>
          <h3>TrendHive</h3>
          <p>
            I built a responsive storefront and connected it to a REST API with
            JWT authentication. Customers can sign in and pay through Stripe.
          </p>
          <a
            href="https://trendhive-client.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit TrendHive ↗
          </a>
        </article>
        <article>
          <h3>FreshFromTheField</h3>
          <p>
            I built a storefront for buyers and an order dashboard for farmers.
            Both use the same REST API, with permissions based on each user’s
            role.
          </p>
          <a
            href="https://freshfromthefield-client.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit FreshFromTheField ↗
          </a>
        </article>
      </section>{" "}
    </>
  );
}
function Contact() {
  return (
    <>
      {" "}
      <section id="contact">
        <div>
          <small>Contact</small>
          <h2>
            Let’s talk<i>.</i>
          </h2>
          <p>Have a question about a project or how I built it?</p>
          <div className="links">
            <a href="mailto:m.rashid2768@gmail.com">m.rashid2768@gmail.com ↗</a>
            <a
              href="https://www.linkedin.com/in/muhammadrashiddev/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://github.com/hope74899"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
            <a href="/Muhammad-Rashid-Resume.pdf" download>
              Download CV ↓
            </a>
          </div>
        </div>
        <dl>
          <dt>Education</dt>
          <dd>BS in Computer Science, MNSUA Multan · 2025</dd>
          <dt>Languages</dt>
          <dd>Urdu (native) · English (advanced)</dd>
        </dl>
      </section>{" "}
    </>
  );
}
function Footer() {
  return (
    <>
      {" "}
      <footer>
        © 2026 Muhammad Rashid <button id="motion">Pause motion</button>
        <a href="#top">Back to top ↑</a>
      </footer>{" "}
    </>
  );
}
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <RoboStage />
        <div className="content">
          <Intro />
          <Skills />
          <Projects />
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
