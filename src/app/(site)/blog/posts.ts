import { CONTACT } from "../../constants";

export type BlogSection = {
  heading?: string;
  paragraphs: string[];
  list?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  relatedHref: string;
  relatedLabel: string;
  sections: BlogSection[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "welding-training-bugesera-guide",
    title: "Welding Training in Bugesera: What to Expect",
    excerpt:
      "What NS-VTC's welding course in Bugesera actually covers, who it's for, and what to do before you apply.",
    publishedAt: "2026-11-17",
    relatedHref: "/programs/welding",
    relatedLabel: "View the Welding Training course",
    sections: [
      {
        paragraphs: [
          "Welding is one of the most in-demand practical trades in Rwanda's construction and manufacturing sectors. NS-VTC's Welding course, delivered at our campus in Rilima Sector, Bugesera District, is a six-month, hands-on program built around real workshop practice rather than classroom theory alone.",
        ],
      },
      {
        heading: "What you'll learn",
        paragraphs: ["The course is structured around nine core areas:"],
        list: [
          "Introduction to welding and metal fabrication",
          "Identification of welding tools and equipment",
          "Welding safety and PPE",
          "Metal preparation and measurement",
          "Basic welding techniques",
          "Metal cutting and joining",
          "Welding joints and fabrication",
          "Practical welding exercises",
          "Workshop safety and equipment maintenance",
        ],
      },
      {
        heading: "Who this course is for",
        paragraphs: [
          "You don't need prior welding experience to start. The course is open to young people and adults who want a practical trade skill, with training conducted in Kinyarwanda and English. What matters more than prior experience is a willingness to show up consistently for practical sessions and follow workshop safety procedures. PPE is required throughout.",
        ],
      },
      {
        heading: "Where it can take you",
        paragraphs: ["Graduates typically pursue roles such as:"],
        list: ["Welder", "Metal Fabrication Assistant", "Workshop Technician", "Self-Employed Metalworker"],
      },
      {
        heading: "Before you apply",
        paragraphs: [
          "Training schedules, current fees and intake dates change, so the most reliable next step is to contact NS-VTC directly rather than relying on secondhand information. You can reach us by phone or WhatsApp at " +
            CONTACT.primaryPhone +
            ", by email at " +
            CONTACT.email +
            ", or in person at our campus in " +
            CONTACT.address.full +
            ". Accommodation is available for both male and female trainees who need it.",
        ],
      },
    ],
  },
  {
    slug: "affordable-hse-training-rwanda",
    title: "Affordable, Practical HSE Training in Rwanda",
    excerpt:
      "Workplace safety training doesn't have to mean a $5,000 international course. Here's what NS-VTC's local HSE program actually covers.",
    publishedAt: "2026-11-24",
    relatedHref: "/programs/hse",
    relatedLabel: "View the HSE Training program",
    sections: [
      {
        paragraphs: [
          "Search for \"HSE training Rwanda\" and most of what comes up is international providers running multi-day courses in Kigali priced in US dollars, aimed at large corporate budgets. That's a real option for some companies, but it isn't the only way to get genuinely useful Health, Safety and Environment training in Rwanda.",
          "NS-VTC runs a three-month HSE program at our campus in Bugesera District, built for individuals and organisations who need practical, locally delivered safety training without the price tag of a flown-in international certification course.",
        ],
      },
      {
        heading: "What the course covers",
        paragraphs: [],
        list: [
          "Occupational Health & Safety: workplace principles, responsibilities and safe working environments",
          "Hazard Identification & Risk Assessment",
          "Personal Protective Equipment: selection, use, inspection and maintenance",
          "Fire Safety & Emergency Response",
          "Workplace Safety Procedures",
          "Accident Prevention & Reporting",
          "Environmental Awareness",
        ],
      },
      {
        heading: "Who should join",
        paragraphs: [
          "The program is open to safety enthusiasts building a career in the field, construction workers formalising their safety knowledge, job seekers who want to improve their employability, employees who want better workplace safety awareness, and supervisors or team leaders who need to understand their safety obligations.",
        ],
      },
      {
        heading: "Career pathways",
        paragraphs: ["Graduates typically move into roles such as:"],
        list: [
          "HSE Assistant",
          "Safety Assistant",
          "Workplace Safety Representative",
          "Site Safety Support Personnel",
          "Environmental Safety Support Personnel",
        ],
      },
      {
        heading: "For companies",
        paragraphs: [
          "NS-VTC also runs corporate HSE training for businesses, contractors and institutions that want to build a safety-aware workforce without sending staff away for training. Contact us to discuss a tailored program for your organisation.",
        ],
      },
      {
        heading: "Get in touch",
        paragraphs: [
          "Contact NS-VTC at " +
            CONTACT.primaryPhone +
            " or " +
            CONTACT.email +
            " for current intake dates and fees. We're located at " +
            CONTACT.address.full +
            ".",
        ],
      },
    ],
  },
  {
    slug: "how-to-apply-ns-vtc-admissions-guide",
    title: "How to Apply to NS-VTC: A Step-by-Step Admissions Guide",
    excerpt:
      "Everything you need to know about applying to NS-VTC: the five-step process, entry requirements and accommodation.",
    publishedAt: "2026-12-01",
    relatedHref: "/admissions",
    relatedLabel: "View the full Admissions page",
    sections: [
      {
        paragraphs: [
          "If you're considering training at NS-VTC in Bugesera, here's exactly what the application process looks like, from choosing a course to your first day.",
        ],
      },
      {
        heading: "The five-step process",
        paragraphs: [],
        list: [
          "1. Choose your course: browse our TVET trades, HSE training or corporate courses and pick the one that matches your goals.",
          "2. Contact us: reach out by phone or email to confirm the next intake date, course availability and any entry requirements.",
          "3. Submit your application: complete the online registration form, or visit us in person at our campus.",
          "4. Confirm your place: once your application is reviewed, you'll receive confirmation and your start date.",
          "5. Begin training: arrive on your start date ready to learn.",
        ],
      },
      {
        heading: "Entry requirements",
        paragraphs: [
          "NS-VTC is open to young people and adults seeking skills development. No specific academic qualifications are required for most TVET programs. Training is conducted in Kinyarwanda and English. Full attendance and participation in practical sessions is expected, and trainees must wear appropriate personal protective equipment during practical sessions.",
        ],
      },
      {
        heading: "Accommodation",
        paragraphs: [
          "Accommodation is available for both male and female trainees. Contact us to confirm availability and any associated arrangements before your intake date.",
        ],
      },
      {
        heading: "A note on outcomes",
        paragraphs: [
          "Our training is designed to prepare learners for employment and self-employment opportunities, but like any training institution, we can't guarantee a job at the end of it. What we can offer is practical, hands-on instruction in a real workshop environment.",
        ],
      },
      {
        heading: "Ready to start?",
        paragraphs: [
          "Contact us at " +
            CONTACT.primaryPhone +
            " or " +
            CONTACT.email +
            ", or visit our campus at " +
            CONTACT.address.full +
            ".",
        ],
      },
    ],
  },
  {
    slug: "masonry-training-bugesera",
    title: "Masonry Training in Bugesera: Skills, Duration and Career Paths",
    excerpt:
      "What NS-VTC's three-month Masonry course covers, who it suits, and the jobs graduates typically move into.",
    publishedAt: "2026-12-08",
    relatedHref: "/programs/masonry",
    relatedLabel: "View the Masonry Training course",
    sections: [
      {
        paragraphs: [
          "Masonry is one of the most consistently in-demand trades on Rwandan construction sites, and NS-VTC's three-month Masonry course at our campus in Rilima Sector, Bugesera District, is built to get trainees site-ready through hands-on practice rather than lectures.",
        ],
      },
      {
        heading: "What you'll learn",
        paragraphs: ["The course covers ten core areas:"],
        list: [
          "Introduction to masonry and construction",
          "Identification of construction tools and materials",
          "Site preparation and setting out",
          "Mortar and concrete mixing",
          "Bricklaying and block laying",
          "Brick bonds and wall construction",
          "Basic plastering",
          "Construction measurements",
          "Construction site safety",
          "Practical site experience",
        ],
      },
      {
        heading: "Who this course is for",
        paragraphs: [
          "No prior construction experience is required. Training is conducted in Kinyarwanda and English, and is open to young people and adults who want a practical trade skill. PPE is required for all practical sessions, and trainees are expected to attend consistently given how hands-on the course is.",
        ],
      },
      {
        heading: "Where it can take you",
        paragraphs: ["Graduates typically move into roles such as:"],
        list: ["Masonry Assistant", "Bricklayer", "Construction Worker", "Self-Employed Mason"],
      },
      {
        heading: "Before you apply",
        paragraphs: [
          "Fees and intake dates change, so contact NS-VTC directly for the most current information. Reach us by phone or WhatsApp at " +
            CONTACT.primaryPhone +
            ", by email at " +
            CONTACT.email +
            ", or in person at our campus in " +
            CONTACT.address.full +
            ". Accommodation is available for trainees who need it.",
        ],
      },
    ],
  },
  {
    slug: "from-training-to-employment-careers",
    title: "From Training to Employment: How NS-VTC Helps Graduates Find Work",
    excerpt:
      "A certificate is a start, not a guarantee. Here's what NS-VTC's Career Office actually does to help graduates find jobs and internships.",
    publishedAt: "2026-12-15",
    relatedHref: "/careers",
    relatedLabel: "Register your CV with NS-VTC Careers",
    sections: [
      {
        paragraphs: [
          "Finishing a trade course is only half the picture. The other half is finding real work, which is why NS-VTC runs a dedicated Career Office for graduates looking for jobs and internships after training.",
        ],
      },
      {
        heading: "How the referral process works",
        paragraphs: ["Support runs in four simple steps:"],
        list: [
          "Register: fill in a form with your trade, experience and CV.",
          "Match: we compare your skills with requests from employers.",
          "Refer: when there's a good match, we share your profile with the employer.",
          "Follow up: we check in with you and the employer after the referral.",
        ],
      },
      {
        heading: "What we can and can't promise",
        paragraphs: [
          "We provide support and referrals, but employment is not guaranteed; the employer always makes the final hiring decision. We also never ask graduates to pay for a job or a referral, and we encourage anyone asked to pay by someone claiming to represent us to contact us directly.",
        ],
      },
      {
        heading: "Internships as a way in",
        paragraphs: [
          "For graduates who want real site experience before committing to a full role, we also refer suitable candidates for internships, a chance to work under supervision and show an employer what you can do before either side commits further.",
        ],
      },
      {
        heading: "Get started",
        paragraphs: [
          "Register your CV on our Careers page, or contact us at " +
            CONTACT.primaryPhone +
            " or " +
            CONTACT.email +
            " to find out more.",
        ],
      },
    ],
  },
  {
    slug: "corporate-training-upskill-workforce",
    title: "Corporate Training in Rwanda: Upskilling Your Workforce On-Site",
    excerpt:
      "Sending staff away for training isn't always practical. Here's how NS-VTC delivers tailored HSE and trade training directly to companies and contractors.",
    publishedAt: "2026-12-22",
    relatedHref: "/corporate-training",
    relatedLabel: "Explore Corporate Training",
    sections: [
      {
        paragraphs: [
          "For many contractors and companies, pulling staff off a job site for days of external training isn't realistic. NS-VTC's Corporate Training program is built around that constraint: tailored HSE and technical training delivered either at our Bugesera campus or on-site at your location.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: ["The process is straightforward:"],
        list: [
          "Tell us what your team needs, how many people, and where training should happen.",
          "We discuss your requirements and put together a proposal and quotation.",
          "Training is delivered at our campus, on your site, or a mix of both.",
        ],
      },
      {
        heading: "Who this is for",
        paragraphs: [
          "Corporate Training suits construction companies, contractors, NGOs and public institutions that need a safety-aware, skilled workforce without the cost and disruption of sending staff to an international course.",
        ],
      },
      {
        heading: "Beyond training: hiring support",
        paragraphs: [
          "Companies working with us on training can also request skilled NS-VTC graduates directly for open roles or internships, built on the same referral process we use for individual job seekers.",
        ],
      },
      {
        heading: "Request a quote",
        paragraphs: [
          "Contact us at " +
            CONTACT.primaryPhone +
            " or " +
            CONTACT.email +
            " to discuss a tailored training plan for your organisation.",
        ],
      },
    ],
  },
];

export function getBlogPost(slug: string) {
  return blogPosts.find((p) => p.slug === slug);
}
