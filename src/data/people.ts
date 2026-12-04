export type Person = {
  name: string;
  /** Anchor on /people/, so other pages can deep-link to the bio. */
  slug: string;
  role: string;
  /** One line of accountability, used where the full bio would be too much. */
  summary: string;
  bio: string;
  /**
   * Personal LinkedIn profile, when the leader has one. Omitted rather than
   * left empty, so a card without a profile simply carries no icon.
   */
  linkedin?: string;
};

export const people: Person[] = [
  {
    name: "Emma Baptist",
    slug: "emma-baptist",
    role: "Operations Manager",
    summary:
      "Accountable for operational performance and long-term customer outcomes",
    bio: "Emma successfully leads our BMC team with a strong focus on safety, sustainability and collaboration. She brings more than two decades of experience across the resources, oil and gas and energy sectors delivering complex project management and engineering outcomes. Emma's leadership is defined by accountability, operational excellence and a commitment to delivering long-term value for customers.",
    linkedin: "https://www.linkedin.com/in/emma-baptist-bmc-test/", // TEST link — replace with the real profile
  },
  {
    name: "Brett Ryan",
    slug: "brett-ryan",
    role: "Branch Manager",
    summary:
      "Accountable for branch delivery, performance and quality outcomes",
    bio: "With over two decades' experience in site operations and construction leadership, Brett brings extensive expertise across energy, oil and gas, and infrastructure sectors. He leads the BMC Branch with a strong focus on performance and delivery, committed to achieving quality outcomes through safe, efficient and well-managed operations.",
    linkedin: "https://www.linkedin.com/in/brett-ryan-bmc-test/", // TEST link — replace with the real profile
  },
  {
    name: "Chris Monteleone",
    slug: "chris-monteleone",
    role: "Mechanical & Civil Manager",
    summary:
      "Accountable for mechanical and civil scopes from planning through delivery",
    bio: "Chris leads BMC's mechanical and civil operations with a focus on safety, quality and continuous improvement. Having delivered complex projects across the power, resources, and oil and gas sectors for seventeen years, Chris brings strong expertise in operational planning, resource management and end-to-end project delivery.",
  },
  {
    name: "Eric Barclay",
    slug: "eric-barclay",
    role: "Electrical Manager",
    summary:
      "Accountable for electrical construction, commissioning and maintenance",
    bio: "Eric brings strong electrical expertise to his role as BMC's Electrical Manager, with almost two decades of experience across construction, commissioning and maintenance projects. His collaborative leadership style ensures safe, efficient and cost-effective delivery across all electrical operational activities.",
    linkedin: "https://www.linkedin.com/in/eric-barclay-bmc-test/", // TEST link — replace with the real profile
  },
  {
    name: "Darryl Soppe",
    slug: "darryl-soppe",
    role: "Quality",
    summary: "Accountable for quality control, welding standards and compliance",
    bio: "Darryl is a highly experienced quality controller, welding inspector and supervisor with over 25 years' experience across major projects. His proactive, solutions-focused approach drives continuous improvement, and his strong understanding of industry codes and standards ensures quality is embedded at every stage of delivery.",
  },
  {
    name: "Geoff Kyle",
    slug: "geoff-kyle",
    role: "Health, Safety & Environment",
    summary: "Accountable for safety systems, compliance and HSE culture",
    bio: "Geoff brings more than 30 years of industry experience and HSE leadership to BMC. With a strong track record in developing safety management strategies that support safe, compliant, high-performing operations, Geoff is key in embedding BMC's safety culture and driving best-practice HSE outcomes.",
  },
  {
    name: "Jason Giblett",
    slug: "jason-giblett",
    role: "Finance & Administration",
    summary:
      "Accountable for project accounting, reporting and commercial compliance",
    bio: "With over 25 years of experience across financial management, project accounting and commercial reporting, Jason drives financial performance and compliance for BMC, aligning financial performance with operational outcomes and working collaboratively with operational leaders.",
  },
];

/** Where a person's bio lives on /people/. */
export function personHref(person: Pick<Person, "slug">) {
  return `/people/#${person.slug}`;
}
