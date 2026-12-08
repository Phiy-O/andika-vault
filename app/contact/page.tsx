import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import { PublicShell } from "../../components/layout/PublicShell";
import { ContactForm } from "../../components/contact/ContactForm";
import { getSiteSettings } from "@/src/actions/site-setting";

export const revalidate = 3600;
export const metadata = { title: "Contact | Andika", description: "Get in touch with Andika about a thoughtful digital project.", alternates: { canonical: "/contact" } };

const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";

const archiveLinks = [
  ["/projects", "PROJECTS ARCHIVE"],
  ["/blog", "TECH DISPATCHES"],
  ["/achievements", "MILESTONES"],
] as const;

const protocolStates = [
  ["STATE 01: NORMAL", "Clean inputs"],
  ["STATE 02: REJECT", "Empty / Missing Payload"],
  ["STATE 03: EN-FLIGHT", "Transmitting Packet"],
  ["STATE 04: RESOLVED", "Transmission Acknowledged"],
] as const;

export default async function ContactPage() {
  const { data: settings } = await getSiteSettings();
  const email = settings?.email ?? "andikapiyo12@gmail.com";
  const channels = [
    { label: "DIRECT INBOX", value: email, href: `mailto:${email}`, icon: Mail, action: "DISPATCH ↗", accent: "#f16b5e" },
    { label: "SOURCE REPOSITORIES", value: settings?.githubUrl ?? "GitHub profile", href: settings?.githubUrl, icon: Mail, action: "INSPECT REPOS ↗", accent: "#fffdf7" },
    { label: "PROFESSIONAL NETWORK", value: settings?.linkedinUrl ?? "LinkedIn profile", href: settings?.linkedinUrl, icon: Mail, action: "CONNECT ↗", accent: "#73b8ff" },
    { label: "PUBLIC BROADCAST", value: settings?.instagramUrl ?? "Instagram profile", href: settings?.instagramUrl, icon: Mail, action: "SIGNAL ↗", accent: "#fffdf7" },
  ];

  return (
    <PublicShell>
      <main className="min-h-screen bg-background text-[#1b1b1b]">
        <div className="border-b border-[#1b1b1b]/20 bg-[#eae7e7] px-[5.5vw] py-2">
          <div className={`${mono} mx-auto flex w-full flex-wrap justify-between gap-2 text-[#58413f]`}>
            <span>
              <i className="mr-2 inline-block size-2 rounded-full bg-[#006b55]" />
              GATEWAY: US-WEST-2 // SECURE_PORT: 443
            </span>
            <span className="hidden sm:inline">HANDSHAKE: ECDHE-RSA-AES128-GCM-SHA256</span>
            <span className="hidden md:inline">PROTOCOL: DISPATCH_V2.6</span>
          </div>
        </div>

        <div className="contact-entrance mx-auto w-full px-[5.5vw] py-10">
          <section className="border-b-2 border-[#1b1b1b] pb-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${mono} bg-[#1b1b1b] px-2 py-1 text-[#fcf9f8]`}>05 // GET IN TOUCH</span>
                <span className={`${mono} border border-[#1b1b1b] bg-[#f6f3f2] px-2 py-[3px]`}>
                  DISPATCH CHANNEL: ENCRYPTED // TLS 1.3 ACTIVE
                </span>
              </div>
              <span className={`${mono} inline-flex items-center border-2 border-[#1b1b1b] px-3 py-2 shadow-[2px_2px_0_#1b1b1b]`}>
                <i className="status-blink mr-2 inline-block size-2 rounded-full bg-[#006b55]" />
                STATUS: AVAILABLE FOR SELECTED COLLABORATIONS
              </span>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-end">
              <div>
                <h1 className="contact-headline uppercase">
                  LET&apos;S TALK ABOUT
                  <br />
                  <span className="inline-block -rotate-1 border-2 border-[#1b1b1b] bg-[#f16b5e] px-1.5 py-1 text-[#630004] shadow-[3px_3px_0_#1b1b1b]">
                    SOMETHING GOOD.
                  </span>
                </h1>
              </div>
              <p className="max-w-[34ch] border-l-2 border-[#1b1b1b] pl-4 text-base leading-6 text-[#58413f] lg:justify-self-end">
                Have an ambitious architectural concept, a high-throughput systems challenge, or a technical advisory
                requirement? Let&apos;s initiate a direct handshake.
              </p>
            </div>
          </section>

          <section className="mt-8 grid items-start gap-6 lg:grid-cols-2">
            <aside className="contact-column space-y-4">
              <Schematic />
              <Logistics />
              <div className="space-y-2">
                {channels.map((channel) => (
                  <Channel key={channel.label} {...channel} />
                ))}
              </div>
            </aside>
            <div className="contact-column">
              <ContactForm />
            </div>
          </section>

          <Protocol />

          <section className="mt-8 flex flex-col gap-4 border-2 border-[#1b1b1b] bg-[#fffdf7] p-5 shadow-[3px_3px_0_#1b1b1b] lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className={`${mono} text-[#a9362e]`}>VERIFICATION INDEX // PRE-DISPATCH</p>
              <h2 className="contact-archive-title mt-1 uppercase">REVIEW ARCHITECTURE ARCHIVES FIRST?</h2>
              <p className="mt-1 text-sm text-[#58413f]">
                Review past distributed infrastructure engagements, systems case studies, or published technical
                dispatches.
              </p>
            </div>
            <div className="grid w-full shrink-0 grid-cols-1 gap-2 sm:grid-cols-3 lg:w-[31rem]">
              {archiveLinks.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className={`${mono} inline-flex w-full items-center justify-center border border-[#1b1b1b] bg-[#fcf9f8] px-3 py-2 text-center transition-colors duration-200 hover:bg-[#f6f3f2] lg:min-w-[9.5rem]`}
                >
                  {label} ↗
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </PublicShell>
  );
}

function Schematic() {
  return (
    <figure className="bg-[#f0eded]">
      <Image
        src="/images/Network%20Diagram%20Graphic%20Card.svg"
        alt="Technical illustration of a command prompt dispatching a message through an encrypted network route into an incoming mailbox queue."
        width={464}
        height={268}
        unoptimized
        className="block h-auto w-full max-w-full"
        loading="eager"
      />
    </figure>
  );
}

function Logistics() {
  return (
    <div className="border-2 border-[#1b1b1b] p-4 shadow-[3px_3px_0_#1b1b1b]">
      <div className={`${mono} flex justify-between border-b-2 border-[#1b1b1b] pb-2`}>
        <span>DISPATCH LOGISTICS &amp; PROTOCOL</span>
        <span className="bg-[#73b8ff] px-2 text-[#004878]">PACIFIC NODE</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <Info label="AVAILABILITY STATE" value="High-Throughput / Advisory" />
        <Info label="BASE TIMEZONE" value="Indonesia [WIB/UTC+7]" />
        <Info label="GPG / PGP FINGERPRINT" value="4A7F 8990 C001 54EE 812B 99D1" wide />
      </div>
      <p className="mt-3 text-xs leading-5 text-[#58413f]">
        Direct channels are monitored continuously during weekdays. Average first-response SLA is within 24–48 hours
        for verified technical inquiries.
      </p>
    </div>
  );
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`${wide ? "col-span-2" : ""} border border-[#1b1b1b] p-2`}>
      <p className={`${mono} text-[#58413f]`}>{label}</p>
      <p className="mt-1 break-words font-mono text-xs font-bold">{value}</p>
    </div>
  );
}

function Channel({
  label,
  value,
  href,
  icon: Icon,
  action,
  accent,
}: {
  label: string;
  value: string;
  href?: string;
  icon: typeof Mail;
  action: string;
  accent: string;
}) {
  const content = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center border-2 border-[#1b1b1b]" style={{ backgroundColor: accent }}>
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <b className={`${mono} block text-[#58413f]`}>{label}</b>
        <strong className="block truncate font-mono text-xs">{value}</strong>
      </span>
      <span className={`${mono} shrink-0 border border-[#1b1b1b] px-2 py-1`}>{action}</span>
    </>
  );

  const className = `flex items-center gap-2 border-2 border-[#1b1b1b] p-2 shadow-[3px_3px_0_#1b1b1b] ${
    href ? "contact-card" : "opacity-60"
  }`;

  return href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      className={className}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

function Protocol() {
  return (
    <section className="mt-10 border-2 border-[#1b1b1b] p-4 shadow-[3px_3px_0_#1b1b1b]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1b1b1b] pb-2">
        <span className={`${mono} bg-[#f16b5e] px-2 py-1`}>SPECIFICATION COMPLIANCE</span>
        <span className={mono}>PROTOCOL STATE VALIDATOR</span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {protocolStates.map(([title, body], index) => (
          <div className="border border-[#1b1b1b] p-2" key={title}>
            <p
              className={`${mono} ${
                index === 1 ? "text-[#a9362e]" : index === 2 ? "text-[#006b55]" : "text-[#5d8fef]"
              }`}
            >
              {title}
            </p>
            <p className="mt-1 text-xs text-[#58413f]">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
