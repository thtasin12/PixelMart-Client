const sections = [
  {
    title: "Information we use",
    body: "PixelMart uses account details such as your name, email address and profile image; seller profile and product information; order, payment-status, review and support records; and basic technical information needed to secure and operate the service."
  },
  {
    title: "How information is used",
    body: "We use information to create and secure accounts, display creator profiles and products, process orders, provide purchased downloads, calculate seller earnings, moderate the marketplace, respond to support requests and improve product discovery."
  },
  {
    title: "Payments",
    body: "Payments are initiated by PixelMart's server and processed by SSLCommerz. PixelMart stores transaction references and validation status needed for order accounting. Do not send or store card numbers, PINs or CVVs in PixelMart forms or support messages."
  },
  {
    title: "AI product discovery",
    body: "When you use the AI discovery feature, your prompt and a limited set of approved public product details may be sent to the configured AI provider to produce recommendations. Do not include passwords, payment details or other sensitive personal information in AI prompts."
  },
  {
    title: "Storage, access and retention",
    body: "Digital product files are intended to remain in private object storage. A buyer receives a short-lived download link only after the server confirms a paid order belonging to that buyer. Account, order, moderation and audit records are retained for service, security, accounting and dispute-handling purposes, then deleted or anonymized according to the final retention policy."
  },
  {
    title: "Your choices and contact",
    body: "You may update permitted profile details from your account. For account, privacy or data requests, contact the marketplace operator through the Contact page. Some transaction and security records may need to be retained where required for legitimate operational or legal purposes."
  }
]

export default function PrivacyPage() {
  return (
    <section
      className="pm-shell min-h-[60vh] py-16 sm:py-20"
    >
      <p
        className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
      >
        Legal / Your data
      </p>
      <h1
        className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl"
      >
        Privacy policy
      </h1>
      <p
        className="mt-5 max-w-3xl text-sm leading-7 text-[#788178]"
      >
        This page describes the intended data practices for the PixelMart assignment application. Before a public launch, the operator must review and complete this draft for the actual hosting region, vendors, retention periods and applicable law.
      </p>
      <div
        className="mt-10 grid max-w-4xl gap-8"
      >
        {
          sections.map((section, index) => (
            <article
              key={section.title}
              className="border-b border-[#e4e9e1] pb-7 last:border-0"
            >
              <p
                className="text-xs font-semibold text-[#98a38f]"
              >
                0{index + 1}
              </p>
              <h2
                className="mt-2 text-xl font-semibold tracking-tight"
              >
                {section.title}
              </h2>
              <p
                className="mt-3 text-sm leading-7 text-[#788178]"
              >
                {section.body}
              </p>
            </article>
          ))}
      </div>
    </section>
  )
}
