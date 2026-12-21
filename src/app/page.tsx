"use client";

import Image from "next/image";
import { DisplayName } from "@/components/DisplayName";
import Link from "next/link";
import personalLogo from "./icon.png";
import { Github, Linkedin, Twitter, Instagram, Mail, ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { DotMatrixMirror } from "@/components/DotMatrixMirror";

const NAV = [
  { label: "Projects", href: "/projects", external: false },
  { label: "About", href: "/about", external: false },
  { label: "Blog", href: "/blog", external: false },
  { label: "Fun", href: "/fun", external: false },
];

const EXTERNAL = [
  { label: "Gallery", href: "https://gallery.vrbl.win" },
  { label: "Tools", href: "https://tools.vrbl.win" },
  { label: "Design", href: "https://www.playbook.com/s/thevariable/ZWGdbCYHW9jRXLaSDKrBnDBM" },
];

const SOCIALS = [
  { href: "https://github.com/VariableThe", label: "GitHub", Icon: Github },
  { href: "https://www.linkedin.com/in/aditya-sharma-4aa716336/", label: "LinkedIn", Icon: Linkedin },
  { href: "https://x.com/Variable_the_", label: "X / Twitter", Icon: Twitter },
  { href: "https://www.instagram.com/variable_the/", label: "Instagram", Icon: Instagram },
  { href: "mailto:adityasharma.variable@gmail.com", label: "Email", Icon: Mail },
];

export default function Home() {
  const [mirror, setMirror] = useState(false);

  return (
    <main className="folio" data-mirror={mirror}>
      <div className="folio-frame">
        <DotMatrixMirror mode="ambient" cols={72} onMirrorChange={setMirror} className="folio-mirror" />

        <header className="folio-header">
          <Link href="/" className="folio-home" aria-label="Aditya Sharma home">
            <Image src={personalLogo} width={44} height={44} alt="" unoptimized />
          </Link>
          <nav aria-label="Explore">
            {NAV.slice(1).map(({ label, href }) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
        </header>

        <div className="folio-sign">
          <h1>Hey, I’m Aditya</h1>
          <Link href={NAV[0].href} className="folio-projects">
            {NAV[0].label} <ArrowRight aria-hidden />
          </Link>
        </div>

        <footer className="folio-footer">
          <nav aria-label="Other sites">
            {EXTERNAL.map(({label, href}) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                {label} <ArrowUpRight aria-hidden />
              </a>
            ))}
          </nav>
          <nav aria-label="Contact">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a key={href} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer" title={label} aria-label={label}>
                <Icon aria-hidden />
              </a>
            ))}
          </nav>
        </footer>
      </div>
      <footer id="signoff" className="folio-signoff">
        <DisplayName />
      </footer>
    </main>
  );
}
