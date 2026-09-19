import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getHeaderUser } from "@/lib/header-user";
import { serializeJsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/content";

const TITLE = "Frequently Asked Questions";
const DESCRIPTION =
  "Answers about project plans and pricing, how delivery works, payments, viva and setup support, custom builds, and the free notes and guides.";
const CONTACT_EMAIL = "aayushxverse@gmail.com";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/faq` },
  openGraph: {
    title: `${TITLE} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/faq`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

/**
 * Every question below is rendered on the page, so the whole list is eligible
 * for FAQPage structured data. Anything added here that is not displayed must
 * also be excluded from the JSON-LD.
 */
const faqGroups = [
  {
    heading: "Projects, plans and pricing",
    questions: [
      {
        q: "What exactly do I get when I buy a project?",
        a: "It depends on the plan. Code Only (₹999) is the full source code via GitHub plus a README with setup instructions. Complete (₹1,499) adds local setup support, GitHub configuration, deployment guidance, and project documentation. Complete + Call (₹1,999) adds a Google Meet walkthrough and viva Q&A support. The exact contents of each plan are listed on the projects page before you pay.",
      },
      {
        q: "How is the project delivered?",
        a: "Through your dashboard. Once your payment is confirmed, the delivery for that order appears under your account with the source code link, documentation, and any notes attached to it. You will also get an email confirmation. Nothing is sent as an unsolicited attachment.",
      },
      {
        q: "Can I change or extend the project after I get it?",
        a: "Yes - that is the point. You get the source code, so you can rename it, restyle it, add features, or swap parts of the stack. If your college requires specific modules or a particular technology, it is usually easier to request a custom build instead of modifying an existing project heavily.",
      },
      {
        q: "Will I be able to explain the project in my viva?",
        a: "That is what the support is for. The code is written to be readable rather than clever, the documentation explains the structure, and the Complete + Call plan includes a walkthrough where we go through the architecture and the questions examiners usually ask. You are expected to understand what you present - the help here is aimed at getting you to that point, not at replacing it.",
      },
      {
        q: "Do you build projects that are not in the catalogue?",
        a: "Yes. If you need a specific domain, a college-mandated requirement, or a particular tech stack, describe it on the custom build page and I will tell you whether it is feasible, what it would involve, and what it would cost before any commitment.",
      },
    ],
  },
  {
    heading: "Payments",
    questions: [
      {
        q: "How do payments work and are they secure?",
        a: "Payments are handled by Razorpay, which supports UPI, cards, net banking, and wallets. Your card and bank details go directly to Razorpay and are never stored on this site. Every payment is verified server-side against Razorpay's signature before an order is marked as paid.",
      },
      {
        q: "My payment went through but my order still shows as pending. What now?",
        a: "Give it a minute and refresh your dashboard - confirmation is usually immediate but can lag briefly. If it still has not updated, email me with the Razorpay payment id and I will reconcile it manually. No payment gets lost.",
      },
      {
        q: "Something is wrong with what I received. Can it be fixed?",
        a: "Yes. If files are missing, the setup will not run, or what you received does not match what the plan described, email me and I will put it right. For anything you are unsure about, ask before paying so we can confirm the project fits your requirement.",
      },
    ],
  },
  {
    heading: "Free notes, guides and articles",
    questions: [
      {
        q: "Are the notes and guides really free?",
        a: "Yes, and there is no email gate. Every note and guide is readable in full on the page itself. Where a downloadable copy exists it is offered as a convenience, not as the only way to get the content.",
      },
      {
        q: "Do I need an account to read anything?",
        a: "No. An account is only needed to buy a project and access your delivery. Reading, searching, and filtering the resources, notes, and blog requires nothing.",
      },
      {
        q: "Can I request a topic?",
        a: "Please do. Most of what gets written here comes from someone asking a question I could not answer in two lines. Email the topic and, if it is useful to more than one person, it usually becomes a guide or a note.",
      },
      {
        q: "Can I use these notes for my own studying or teaching?",
        a: "For your own studying, freely. If you want to reuse a note or guide somewhere else - a classroom, a blog, a video - please credit Aayushxverse and link back to the original page.",
      },
    ],
  },
  {
    heading: "Support and contact",
    questions: [
      {
        q: "How quickly do you reply?",
        a: "Usually within a day or two. Order-related questions get priority. If you have not heard back after that, send a follow-up - it means the first one got buried, not ignored.",
      },
      {
        q: "What is the best way to reach you?",
        a: `Email at ${CONTACT_EMAIL} for anything about an order, a custom build, or a correction to something on the site. Instagram works for shorter questions.`,
      },
    ],
  },
];

export default async function FaqPage() {
  const user = await getHeaderUser();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${SITE_URL}/faq`,
    name: TITLE,
    mainEntity: faqGroups.flatMap((group) =>
      group.questions.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    ),
  };

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ax-page-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
            <h1>
              Questions people <span>actually ask.</span>
            </h1>
            <p className="ax-page-hero__lead">
              Plans and pricing, how a project reaches you, how payments are handled, and what the
              free notes and guides do and do not include. If your question is not here,{" "}
              <Link href="/about" style={{ color: "var(--accent)" }}>
                email me
              </Link>{" "}
              and it will probably end up on this page.
            </p>
          </div>
        </section>

        <section className="ax-section">
          <div className="container">
            <div className="ax-faq">
              {faqGroups.map((group, groupIndex) => (
                <ScrollReveal key={group.heading} animation="fade-up" delay={groupIndex * 100}>
                <div className="ax-faq__group">
                  <h2>{group.heading}</h2>
                  <div className="ax-faq__list">
                    {group.questions.map(({ q, a }) => (
                      <details className="ax-faq__item" key={q}>
                        <summary>{q}</summary>
                        <p className="ax-faq__answer">{a}</p>
                      </details>
                    ))}
                  </div>
                </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </>
  );
}
