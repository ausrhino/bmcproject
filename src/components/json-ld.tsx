import type { JsonLdBlock } from "@/lib/structured-data";

/**
 * One `application/ld+json` script per block. The builder modules return plain
 * data and never touch JSX, so the two places that render structured data — the
 * root layout's sitewide graph and a capability page's Service — both go through
 * this component and emit exactly the same markup shape.
 *
 * The content is serialised from the data modules, never assembled from page
 * copy, so a fact and its markup cannot drift.
 */
export function JsonLd({ blocks }: { blocks: JsonLdBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </>
  );
}
