import { Link } from "react-router-dom";
import ShowRobot from "../components/RobotV1.tsx";

export default function VEX()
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

            <section className="vexLayout">
                <div className="vexRobot">
                    <ShowRobot filename="RV1_DT_optimized" zoom={true}/>
                </div>

                <div className="vexInfo">

                    <h1>VEX ROBOTICS</h1>

                    <p> 
                        I've participated in VEX Robotics for 2 seasons (High Stakes and Push Back). During my last year I competed on 3150A, Silver Owl, as the lead CAD designer and lead notebooker on the team. We won 14 awards during the season.
                        <br />
                        <br />
                        I created 7 full robot CADs and 60+ subsystem CADs including the two on this page using Fusion 360. I competed in 6 international competitions, winning awards at 4 of them.
                        <br />
                        <br />

                    </p>

                    <h1>AWARDS</h1>

                    <p> 
                        Think Award - Worlds (Push Back)
                        <br />
                        <br />
                        Excellence Award - Sunshine Showdown Signature Event (Push Back)
                        <br />
                        <br />
                        Design Award - Rumble in the Rockies Signature Event (Push Back)
                        <br />
                        <br />
                        Innovate Award - Speedway Signature Event (Push Back)
                        <br />
                        <br />
                        Other Awards: Excellence Award x 2, Design Award x 1, Innovate Award x 2, Think Award x 3, Tournament Champion x 2, Tournament Finalist x 2, Build Award x 1, Amaze Award x 1
                    
                    </p>

                </div>
            </section>

            <section className="vexLayout">
                <div className="vexRobot">
                    <ShowRobot filename="RV1_optimized" zoom={false}/>
                </div>
            </section>
    
            <footer id="contact">
                <span>ENGINEERING PORTFOLIO</span>
                <span>tiffanyshao73@gmail.com</span>
            </footer>
            </main>
    );

}