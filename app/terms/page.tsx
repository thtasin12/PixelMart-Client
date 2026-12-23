const sections = [
  {
    title: "Accounts and eligibility",
    body: "You must provide accurate account information and keep your login credentials confidential. New accounts start with the Buyer role. Seller access is granted only after marketplace review. Admin privileges are reserved for accounts provisioned by the platform operator."
  },
  {
    title: "Buyer purchases and downloads",
    body: "Product descriptions, file formats, file sizes and previews are provided to help you make an informed decision. A purchase is complete only after the payment provider's transaction has been validated by the server. Download access is limited to the account that owns the paid order and may use time-limited links."
  },
  {
    title: "Digital product licence",
    body: "Unless a product listing states a different licence, a purchase grants the buyer a personal, non-exclusive licence to use the downloaded asset for the buyer's own lawful projects. Reselling, redistributing, sublicensing or sharing the source file as a standalone asset is not permitted without the creator's express permission."
  },
  {
    title: "Seller responsibilities",
    body: "Sellers must own or have permission to distribute every submitted file, use accurate descriptions and previews, disclose relevant compatibility information, and comply with intellectual-property, privacy and consumer-protection rules. Submitted products remain pending until approved. Sellers must not upload malware, unlawful content or assets that infringe another person's rights."
  },
  {
    title: "Payments, refunds and disputes",
    body: "Checkout amounts are calculated by the server from the current approved product records. SSLCommerz processes payment and the server verifies the transaction before marking an order paid. This assignment build does not yet provide a complete refund, chargeback or statutory consumer-rights workflow; a real marketplace launch must publish a legally reviewed refund and dispute policy."
  },
  {
    title: "Reviews, moderation and account restrictions",
    body: "Only verified purchasers may review a product, and reviews must be relevant and lawful. PixelMart administrators may reject or remove content with a recorded moderation reason and may block accounts for abuse, fraud, security risks or repeated policy violations."
  },
  {
    title: "Service availability and changes",
    body: "The service is provided as an evolving digital marketplace. Maintenance, third-party provider outages, network failures or security controls may temporarily affect availability. The operator should publish material policy changes and the effective date before a production launch."
  },
]

export default function TermsPage() {
  return (
    <section
      className="pm-shell min-h-[60vh] py-16 sm:py-20"
    >
      <p
        className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
      >
        Legal / Marketplace rules
      </p>
      <h1
        className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl"
      >
        Terms & conditions
      </h1>
      <p
        className="mt-5 max-w-3xl text-sm leading-7 text-[#788178]"
      >
        These are draft marketplace rules for the assignment implementation, not a final legal agreement. A production operator must review licensing, tax, refund, privacy and consumer-law wording for the jurisdictions in which PixelMart operates.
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
