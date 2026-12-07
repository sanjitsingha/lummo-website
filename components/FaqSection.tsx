import type { ReactNode } from "react";

const LINK = "text-accent underline-offset-2 hover:underline";

/** `text` is the answer for search engines when it isn't plain text on the page. */
const FAQS: { question: string; answer: ReactNode; text?: string }[] = [
  {
    question: "What is lummo?",
    answer:
      "A free productivity app for Windows and Linux. Press one hotkey and a search bar opens over whatever you're doing. From there you can open apps and files, change system settings, convert currencies and units, do quick math and get back anything you copied.",
  },
  {
    question: "Is it really free?",
    answer: "Yep, completely free. Every feature, no account to sign up for, no ads and no trial that runs out.",
  },
  {
    question: "Which systems does it run on?",
    answer:
      "Windows 10 and Windows 11, and Linux. On Linux it's made for elementary OS and also runs on Ubuntu, Debian and the distros built on them, from a .deb package.",
  },
  {
    question: "How do I open lummo?",
    answer:
      "Press alt + space on Windows or ctrl + space on Linux, from anywhere. Type what you're after and press enter to open the top result. You can pick a different hotkey in lummo's settings.",
  },
  {
    question: "What can I search for?",
    answer:
      "Your apps, files and folders, and the pages of your system settings, as you type. It also answers currency and unit conversions and quick sums on the spot, and anything else goes to a Google search in your browser.",
  },
  {
    question: "Can it change settings like Wi-Fi or dark mode?",
    answer:
      "Yes, and it does it for you instead of just opening the settings page. Type things like dark mode, bluetooth, mute or volume up and press enter. There are hundreds of these, and anything that could lose your work, like restart or shut down, asks you first.",
  },
  {
    question: "Can I give my own shortcuts to things?",
    answer:
      "Yes. Any app, settings page or system command can have its own hotkey, so ctrl + alt + d could switch dark mode from anywhere. You can also give it a short word to type, like dm, so it comes up first.",
  },
  {
    question: "What does the Caps Lock indicator do?",
    answer:
      "It shows a little badge right where you're typing the moment Caps Lock turns on, so you never TYPE A WHOLE SENTENCE LIKE THIS by accident.",
  },
  {
    question: "How does the clipboard history work?",
    answer:
      "lummo keeps your recent copies: text, links, images and files. On Windows, rest your mouse at the top centre of your screen to open them. On Linux, press tab while the search bar is empty. Click a copy to put it back on your clipboard. Copies delete themselves after a day by default.",
  },
  {
    question: "Does lummo need the internet?",
    answer:
      "No. Searching, quick math, unit conversions and your clipboard history all work offline. Currency rates are refreshed once a day when you're online, and the last ones are kept for when you're not.",
  },
  {
    question: "Is my data private?",
    answer: (
      <>
        Your searches, files and clipboard never leave your computer. lummo only sends anonymous counts, like how often
        the search bar was opened, and you can turn that off in its settings. The{" "}
        <a href="/privacy-policy" className={LINK}>
          privacy policy
        </a>{" "}
        has the details.
      </>
    ),
    text: "Your searches, files and clipboard never leave your computer. lummo only sends anonymous counts, like how often the search bar was opened, and you can turn that off in its settings. The privacy policy has the details.",
  },
  {
    question: "Why does Windows warn me when I install it?",
    answer: (
      <>
        It won&apos;t if you get lummo from the Microsoft Store, where the Windows buttons on this page take you. The
        installer from the{" "}
        <a href="/download" className={LINK}>
          download page
        </a>{" "}
        is new to Windows, so it shows a blue &ldquo;Windows protected your PC&rdquo; box first. Click More info, then
        Run anyway.
      </>
    ),
    text: "It won't if you get lummo from the Microsoft Store, where the Windows buttons on this page take you. The installer from the download page is new to Windows, so it shows a blue \"Windows protected your PC\" box first. Click More info, then Run anyway.",
  },
  {
    question: "Will it slow down my computer?",
    answer:
      "No. lummo is a small app, the Windows installer is under 5 MB, and it waits quietly in the background until you press the hotkey.",
  },
  {
    question: "How do I get updates?",
    answer:
      "On Windows, the Microsoft Store keeps lummo up to date for you. On Linux, lummo checks for new versions on its own and tells you when one is ready, so updating takes one click.",
  },
  {
    question: "Is there a Mac version?",
    answer: "Not right now. lummo is built for Windows and Linux.",
  },
];

/** The same questions for search engines, so they can show them as answers. */
const FAQ_DATA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(({ question, answer, text }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: text ?? String(answer) },
  })),
};

/** The common questions, one open at a time. */
export default function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="flex justify-center px-6 pb-28 sm:px-10 lg:pb-40"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_DATA) }} />
      <div className="w-full max-w-[44rem]">
        <h2 id="faq-title" className="mb-10 text-center text-[20px] font-medium tracking-[-0.015em] text-ink">
          Questions, answered
        </h2>
        <div className="border-t border-line">
          {FAQS.map(({ question, answer }, index) => (
            // sharing a name makes the browser close the open one when another opens
            <details key={question} name="faq" open={index === 0} className="faq-item group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-5 text-[15px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-base [&::-webkit-details-marker]:hidden">
                {question}
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-45"
                  aria-hidden
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="max-w-[48rem] pr-10 pb-6 text-[0.9375rem] leading-[1.65] text-ink-2">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
      {/* inline, because the CSS build drops ::details-content rules; answers slide open where the
          browser can animate to auto height, and simply appear everywhere else */}
      <style>{`
        .faq-item { interpolate-size: allow-keywords }
        .faq-item::details-content {
          block-size: 0;
          overflow-y: clip;
          transition: block-size 0.35s cubic-bezier(0.22, 1, 0.36, 1), content-visibility 0.35s allow-discrete;
        }
        .faq-item[open]::details-content { block-size: auto }
        @media (prefers-reduced-motion: reduce) { .faq-item::details-content { transition: none } }
      `}</style>
    </section>
  );
}
