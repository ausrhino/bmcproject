/**
 * Central site content. Items marked [REVIEW] are placeholders or claims
 * pending client approval — see .docs/CONTENT-REVIEW.md before publishing.
 */

const capabilityStatementFilename = "BMC-Capability-Statement-2026.pdf";
const downloadsBaseUrl = process.env.NEXT_PUBLIC_DOWNLOADS_BASE_URL?.replace(/\/$/, "");
const externalCapabilityStatementUrl =
  process.env.NEXT_PUBLIC_CAPABILITY_STATEMENT_URL ??
  (downloadsBaseUrl ? `${downloadsBaseUrl}/${capabilityStatementFilename}` : undefined);

export const site = {
  name: "BMC Group",
  legalName: "BMC Group — A Monadelphous Business",
  tagline: "Local delivery. National backing. Practical outcomes.",
  description:
    "BMC Group helps major industry and utility customers deliver critical works safely, reliably and with confidence. Based in Morwell and backed by Monadelphous.",
  contact: {
    phone: "+61 3 0000 0000", // [REVIEW] placeholder
    email: "enquiries@bmcgroup.com.au", // [REVIEW] placeholder
    address: "5 McQuade Street, Morwell VIC 3840",
    linkedin: "https://www.linkedin.com/company/bmcgroupmorwell/",
    abn: "ABN 00 000 000 000", // [REVIEW] placeholder
    electricalLicence: "REC No. 00000", // [REVIEW] placeholder
  },
  monadelphousUrl: "https://www.monadelphous.com.au/",
  capabilityStatement: externalCapabilityStatementUrl ?? `/downloads/${capabilityStatementFilename}`,
};

export const navigation = {
  capabilities: [
    {
      title: "Structural, Mechanical & Piping",
      href: "/capabilities/structural-mechanical-piping/",
      description: "Fabrication, welding, piping and mechanical services",
    },
    {
      title: "Civil",
      href: "/capabilities/civil/",
      description: "Earthworks, concrete, roads and site remediation",
    },
    {
      title: "Electrical & Instrumentation",
      href: "/capabilities/electrical-instrumentation/",
      description: "HV/LV installation, maintenance and 24/7 response",
    },
    {
      title: "Fleet Servicing",
      href: "/capabilities/fleet-servicing/",
      description: "Heavy equipment and vehicle servicing in Morwell",
    },
  ],
  company: [
    { title: "Who We Are", href: "/about/", description: "Our story, principles and values" },
    { title: "Our People", href: "/people/", description: "Leadership and local workforce" },
    { title: "How We Work", href: "/how-we-work/", description: "Safety, quality and delivery systems" },
    { title: "Community", href: "/community/", description: "Investing back into Gippsland" },
  ],
  primary: [
    { title: "Projects", href: "/projects/" },
    { title: "Careers", href: "/careers/" },
  ],
};

/** Proof bar + impact stats. */
export const stats = {
  proofBar: [
    { value: "2003", label: "Established" },
    { value: "20+", label: "Years delivering" },
    { value: "140+", label: "Local employees" },
    { value: "99%", label: "On-time delivery" }, // [REVIEW]
    { value: "13", label: "Acres of workshops" },
    { value: "2,100+", label: "Welding procedures" },
  ],
  impact: [
    { value: "99%", label: "of works delivered on targeted timelines" }, // [REVIEW]
    { value: "140+", label: "people employed in the Latrobe Valley" },
    { value: "16", label: "apprentices building local skills" }, // [REVIEW]
    { value: "9,000+", label: "people across the Monadelphous Group" },
  ],
};

export const markets = [
  { name: "Renewable Energy", icon: "Wind" },
  { name: "Power", icon: "Zap" },
  { name: "Water", icon: "Droplets" },
  { name: "Petrochemical", icon: "FlaskConical" },
  { name: "Oil & Gas", icon: "Flame" },
  { name: "Infrastructure", icon: "Building2" },
  { name: "Pulp & Paper", icon: "Trees" },
] as const;

export const values = [
  { name: "Safety & Wellbeing", icon: "/assets/brand/icons/bmc-group-value-icon-safety-and-wellbeing.png" },
  { name: "Achievement", icon: "/assets/brand/icons/bmc-group-value-icon-achievement.png" },
  { name: "Integrity", icon: "/assets/brand/icons/bmc-group-value-icon-integrity.png" },
  { name: "Loyalty", icon: "/assets/brand/icons/bmc-group-value-icon-loyalty.png" },
  { name: "Teamwork", icon: "/assets/brand/icons/bmc-group-value-icon-teamwork.png" },
];

export const guidingPrinciples = [
  {
    title: "Reliable delivery",
    copy: "We deliver what we promise.",
  },
  {
    title: "Scaled and skilled workforce",
    copy: "We bring deep expertise and people power to even the most demanding jobs.",
  },
  {
    title: "The right way",
    copy: "No shortcuts, no compromises. We're driven by strong partnerships, safe practices, integrity and high standards.",
  },
];

export const testimonials = [
  {
    quote:
      "Ability to manage resources, schedule and quality has exceeded expectations and has been a huge contribution to the project's success.",
    attribution: "AGL", // [REVIEW] attribution approval
    context: "Project feedback",
  },
  {
    quote:
      "We can't be happier with your team's performance and are impressed by their keen attention to safety and quality.",
    attribution: "Zinfra / Jemena", // [REVIEW]
    context: "Managing Director",
  },
  {
    quote:
      "It was a hard paced project that needed absolute commitment day and night and the team did all that I expected and more.",
    attribution: "Visy", // [REVIEW]
    context: "Project feedback",
  },
];

export const customerLogos = [
  { name: "AGL", src: "/assets/brand/customer-logos/customer-logo-agl.webp" },
  { name: "Alinta Energy", src: "/assets/brand/customer-logos/customer-logo-alinta-energy.png" },
  { name: "Amplitude Energy", src: "/assets/brand/customer-logos/customer-logo-amplitude-energy.webp" },
  { name: "APA Group", src: "/assets/brand/customer-logos/customer-logo-apa.svg" },
  { name: "AusNet", src: "/assets/brand/customer-logos/customer-logo-ausnet.png" },
  { name: "EnergyAustralia", src: "/assets/brand/customer-logos/customer-logo-energy-australia.jpg" },
  { name: "Esso", src: "/assets/brand/customer-logos/customer-logo-esso.png" },
  { name: "GB Energy", src: "/assets/brand/customer-logos/customer-logo-gb-energy.jpg" },
  { name: "GranSolar", src: "/assets/brand/customer-logos/customer-logo-gransolar.png" },
  { name: "Jemena", src: "/assets/brand/customer-logos/customer-logo-jemena.png" },
  { name: "Lochard Energy", src: "/assets/brand/customer-logos/customer-logo-lochard-energy.svg" },
  { name: "Origin Energy", src: "/assets/brand/customer-logos/customer-logo-origin-energy.png" },
  { name: "Potentia Energy", src: "/assets/brand/customer-logos/customer-logo-potentia-energy.webp" },
  { name: "Powercor", src: "/assets/brand/customer-logos/customer-logo-powercor.png" },
  { name: "Snowy Hydro", src: "/assets/brand/customer-logos/customer-logo-snowy-hydro.png" },
  { name: "Watersure", src: "/assets/brand/customer-logos/customer-logo-watersure.webp" },
  { name: "WPA", src: "/assets/brand/customer-logos/customer-logo-wpa.webp" },
  { name: "Zenviron", src: "/assets/brand/customer-logos/customer-logo-zenviron.webp" },
  { name: "Zinfra", src: "/assets/brand/customer-logos/customer-logo-zinfra.png" },
];

export const howWeWork = [
  {
    step: "01",
    title: "Understand the environment",
    copy: "We start with your operating environment — access, timing, live-plant constraints and the outcomes that matter.",
  },
  {
    step: "02",
    title: "Plan around safety and site",
    copy: "Work is planned around safety, access windows, shutdown schedules and site conditions before anyone mobilises.",
  },
  {
    step: "03",
    title: "Prepare in our workshops",
    copy: "Where possible, work is fabricated and staged across 13 acres of Morwell workshop capacity, reducing site risk and interfaces.",
  },
  {
    step: "04",
    title: "Deliver with your systems",
    copy: "Our teams can integrate with your project, maintenance, safety and reporting systems — we work inside your environment, not around it.",
  },
  {
    step: "05",
    title: "Improve every time",
    copy: "Lessons learned feed back into our procedures, tools and training, so every delivery is sharper than the last.",
  },
];

export const workshops = [
  {
    name: "Electrical Workshop & Branch Office",
    address: "6 Minchington Road, Morwell VIC 3840",
    specs: [
      { label: "Workshop", value: "1,800m²" },
      { label: "Hardstand", value: "8,000m²" },
    ],
    image: "/assets/images/locations/bmc-group-electrical-workshop-and-branch-office.webp",
  },
  {
    name: "Fabrication & Mechanical Workshop",
    address: "5 McQuade Street, Morwell VIC 3840",
    specs: [
      { label: "Workshop", value: "3,100m²" },
      { label: "Laydown", value: "6,000m²" },
    ],
    image: "/assets/images/locations/bmc-group-fabrication-and-mechanical-workshop.webp",
  },
  {
    name: "Fitting & Machining Workshop",
    address: "6A McQuade Street, Morwell VIC 3840",
    specs: [{ label: "Workshop", value: "2,000m²" }],
    image: "/assets/images/locations/bmc-group-machining-and-fitting-workshop.webp",
  },
];

export const communitySponsorship = [
  "Traralgon Football Netball Club",
  "Boolarra Football Netball Club",
  "Pax Hill Junior Football Club",
  "Gippsland Youth Spaces",
  "Morwell Youth Club",
  "Traralgon Railway Reservoir Conservation Reserve",
];

export const communityRelationships = [
  "South Gippsland Bass Coast Local Learning & Employment Network",
  "Tradeswomen Australia",
  "Gippsland Women in New Energy",
];
