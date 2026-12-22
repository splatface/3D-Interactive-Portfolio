import "./App.css";
import CADViewer from "./components/CADViewer";

function App() {
  return (
    <main>
      <nav className="navbar">
        <div className="logo">PORTFOLIO<span>.</span></div>

        <div className="nav-links">
          <a href="#projects">PROJECTS</a>
          <a href="#about">ABOUT</a>
          <a href="#contact">CONTACT</a>
        </div>
      </nav>

      <section className="hero">
        <CADViewer />
      </section>

      <section className="projects" id="projects">
        <p className="eyebrow">SELECTED WORK / 001</p>
        <h2>ENGINEERED TO CREATE.</h2>

        <div className="project-grid">
          <article className="project-card">
            <span>01 — ROBOTICS</span>
            <h3>VEX ROBOTICS</h3>
            <p>Mechanical design, CAD, strategy and development.</p>
          </article>

          <article className="project-card">
            <span>02 — MECHANICAL DESIGN</span>
            <h3>CAD & ASSEMBLIES</h3>
            <p>Engineering concepts brought into three dimensions.</p>
          </article>

          <article className="project-card">
            <span>03 — EXPERIMENTAL</span>
            <h3>R&D LAB</h3>
            <p>Prototypes, simulations and technical exploration.</p>
          </article>
        </div>
      </section>

      <footer id="contact">
        <span>ENGINEERING PORTFOLIO</span>
        <span>DESIGNED & BUILT WITH PURPOSE.</span>
      </footer>
    </main>
  );
}

export default App;