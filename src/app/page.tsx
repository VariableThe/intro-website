import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { PortfolioScene } from "@/components/portfolio/PortfolioScene";
import styles from "./portfolio.module.css";

const chapters = [
  { id: "work", title: "Work", number: "01" },
  { id: "about", title: "About", number: "02" },
  { id: "writing", title: "Writing", number: "03" },
  { id: "lab", title: "Lab", number: "04" },
  { id: "contact", title: "Contact", number: "05" },
];

const projects = [
  { name: "PaperCache", type: "Local-first notes", link: "https://papercache.vrbl.win" },
  { name: "Viewfindrr", type: "Sony field monitor", link: "https://github.com/VariableThe/viewfindrr" },
  { name: "Agent Kit", type: "Portable agent workspace", link: "https://github.com/VariableThe/agent-kit-public" },
];

function RouteLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className={styles.action} href={href}>{children}<ArrowUpRight aria-hidden size={17} /></Link>;
}

export default function Home() {
  return (
    <main className={styles.world} id="portfolio-top">
      <a className={styles.skip} href="#work">Skip to work</a>
      <PortfolioScene />
      <div className={styles.grid} aria-hidden />
      <header className={styles.header}>
        <a href="#portfolio-top" className={styles.wordmark} aria-label="Aditya Sharma, top of page"><span /> VRBL<span className={styles.siteSuffix}>.WIN</span></a>
        <nav aria-label="Portfolio sections">
          {chapters.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>
      </header>

      <section className={styles.hero} data-portfolio-chapter aria-labelledby="hero-title">
        <div className={styles.heroTop}><span>PERSONAL INDEX</span><span>FIG. 00 / VARIABLE</span></div>
        <div className={styles.fallbackLogo} aria-hidden>
          <svg viewBox="0 0 100 100" role="presentation">
            <path d="M49 18 77 78H26Z" fill="none" stroke="#70e9ee" strokeWidth="1.2" />
            <path d="m47 18 5 1-22 59-6-1Z" fill="#ff87c0" />
            <circle cx="52.5" cy="58" r="9.6" fill="none" stroke="#ff7483" strokeWidth="5.4" />
          </svg>
        </div>
        <div className={styles.heroCopy}>
          <h1 id="hero-title">Aditya <span>Sharma</span></h1>
          <p>Open-source tools, native apps, and experiments.</p>
        </div>
        <a href="#work" className={styles.scroll}><ArrowDown aria-hidden size={15}/> Scroll to explore</a>
      </section>

      <section id="work" data-portfolio-chapter className={`${styles.chapter} ${styles.pink}`} aria-labelledby="work-heading">
        <div className={styles.panel}>
          <p className={styles.index}>01 / Selected work</p>
          <h2 id="work-heading">Built to<br/>be used.</h2>
          <p className={styles.intro}>A few of the tools I keep coming back to.</p>
          <ul className={styles.projectList}>
            {projects.map(project => <li key={project.name}>
              <a href={project.link}><strong>{project.name}</strong><span>{project.type}</span><ArrowUpRight aria-hidden size={15}/></a>
            </li>)}
          </ul>
          <RouteLink href="/projects">All projects</RouteLink>
        </div>
      </section>

      <section id="about" data-portfolio-chapter className={`${styles.chapter} ${styles.right} ${styles.cyan}`} aria-labelledby="about-heading">
        <div className={styles.panel}>
          <p className={styles.index}>02 / About</p>
          <h2 id="about-heading">Hi, I’m<br/>Aditya.</h2>
          <p className={styles.intro}>I build open-source software and native apps. I’m interested in tools that make complicated things easier to do.</p>
          <RouteLink href="/about">More about me</RouteLink>
        </div>
      </section>

      <section id="writing" data-portfolio-chapter className={`${styles.chapter} ${styles.red}`} aria-labelledby="writing-heading">
        <div className={styles.panel}>
          <p className={styles.index}>03 / Writing</p>
          <h2 id="writing-heading">Field notes.</h2>
          <p className={styles.intro}>What I built, what broke, and what I’d do differently.</p>
          <RouteLink href="/blog">Read the blog</RouteLink>
        </div>
      </section>

      <section id="lab" data-portfolio-chapter className={`${styles.chapter} ${styles.right} ${styles.pink}`} aria-labelledby="lab-heading">
        <div className={styles.panel}>
          <p className={styles.index}>04 / Lab</p>
          <h2 id="lab-heading">Side quests.</h2>
          <p className={styles.intro}>The playful corner: a dot-matrix mirror, music, wallpapers, design, and little browser tools.</p>
          <div className={styles.links}>
            <RouteLink href="/fun">Explore the lab</RouteLink><RouteLink href="/music">Music</RouteLink>
            <a href="https://gallery.vrbl.win">Gallery ↗</a><a href="https://tools.vrbl.win">Tools ↗</a>
            <a href="https://www.playbook.com/s/thevariable/ZWGdbCYHW9jRXLaSDKrBnDBM">Design portfolio ↗</a>
          </div>
        </div>
      </section>

      <section id="contact" data-portfolio-chapter className={`${styles.chapter} ${styles.cyan}`} aria-labelledby="contact-heading">
        <div className={styles.panel}>
          <p className={styles.index}>05 / Contact</p>
          <h2 id="contact-heading">Say hello.</h2>
          <p className={styles.intro}>Best reached by email. You can also find my work here:</p>
          <div className={styles.links}>
            <a className={styles.action} href="mailto:adityasharma.variable@gmail.com">Email <ArrowUpRight aria-hidden size={17}/></a>
            <a href="https://github.com/VariableThe">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/aditya-sharma-4aa716336/">LinkedIn ↗</a>
            <a href="https://x.com/Variable_the_">X ↗</a>
            <a href="https://www.instagram.com/variable_the/">Instagram ↗</a>
          </div>
        </div>
      </section>
      <footer className={styles.footer}><span>VRBL.WIN / ADITYA SHARMA</span><a href="#portfolio-top"><ArrowUp aria-hidden size={15}/> Back to top</a></footer>
    </main>
  );
}
