import CADViewer from "../components/CADViewer";
import { Link } from "react-router-dom";
function Home()
{
    return (
        <main>
            <nav className="navbar">
                <Link to="/" className="logo">
                <span> PORTFOLIO </span>
                </Link>

        <div className="nav-links">
          <a href="#projects">PROJECTS</a>
          <a href="#about">ABOUT</a>
          <a href="#contact">CONTACT</a>
        </div>
      </nav>

      <section className="homeCADViewer">
        <CADViewer />
      </section>

      <section className="projects" id="projects">
        <h2 className="eyebrow">PREVIOUS WORKS</h2>

        <div className="project-grid">
            <Link to="/vex" className="project-card">
                <span>01 — MECHANICAL DESIGN</span>
                <h3>VEX ROBOTICS</h3>
                <p>Mechanical design, CAD, strategy and development.</p>
            </Link>

            <Link to="/coding" className="project-card">
                <span>02 — CODING</span>
                <h3>CODING PROJECTS AND VISUALS</h3>
                <p>Games and browser-based coding projects.</p>
            </Link>

            <Link to="/research" className="project-card">
                <span>03 — </span>
                <h3>R&D LAB</h3>
                <p></p>
            </Link>
            </div>
        </section>

      <footer id="contact">
        <span>ENGINEERING PORTFOLIO</span>
        <span>tiffanyshao73@gmail.com</span>
      </footer>
    </main>
    );

}

export default Home;