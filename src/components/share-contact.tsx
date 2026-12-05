import { SectionHeading } from "@/components/section-heading";
import { companyAddress } from "@/data/company";
import { phoneLink } from "@/data/contact";
import { DEFAULT_LAUNCH_SITE_URL } from "../../scripts/deploy-config.mjs";
import { qrCode } from "@/lib/qr";
import {
  CONTACT_CARD_INBOX,
  CONTACT_CARD_NAME,
  buildVCard,
} from "@/lib/vcard";

/** Four modules of quiet zone, the margin a camera needs to find the code. */
const QUIET_ZONE = 4;

/**
 * The contact card, as a code a client can scan from the screen.
 *
 * A vCard QR rather than a website QR: at the end of a meeting the useful thing
 * to hand over is a saved contact — name, number, inbox and address — not a URL
 * someone has to remember to visit. The payload is built from `contact` and the
 * company address, so the code cannot advertise a number the rest of the site
 * has moved on from.
 *
 * Horizontal at `lg`, with the code on the right; on a phone the code sits
 * under the copy, where a thumb is not covering it, at most of the viewport
 * width so it still scans off a handset screen.
 */
export function ShareContact() {
  /*
    The code always names the launch host, never the host it is rendered on.
    The card is an artefact: it gets pointed at a phone in a meeting and saved,
    so a code built on the UAT or preview host would save a staging URL that
    stops existing. `DEFAULT_LAUNCH_SITE_URL` is the one place that host is
    named, so this cannot drift from the canonical URLs either.
  */
  const website = `${DEFAULT_LAUNCH_SITE_URL}/`;
  const vcard = buildVCard(website);
  const code = qrCode(vcard);
  const viewBox = `${-QUIET_ZONE} ${-QUIET_ZONE} ${code.size + QUIET_ZONE * 2} ${code.size + QUIET_ZONE * 2}`;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
      <div>
        <SectionHeading
          title="Save our details"
          lead="Point a phone camera at the code and BMC's contact card saves straight to their contacts: number, email and address, no typing."
        />
        <p className="mt-5 text-sm text-muted-foreground">
          {phoneLink.label}
          <span aria-hidden className="mx-2">
            ·
          </span>
          {CONTACT_CARD_INBOX.address}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{companyAddress}</p>
      </div>

      <div className="mx-auto w-full max-w-[20rem] lg:mx-0 lg:w-72">
        {/*
          The tile is a light island inside the band, using the `--panel` set
          (ADR 0006) rather than `bg-card`: inside `.dark`, `bg-card` is the
          dark surface, which would draw the code light-on-dark. Inverted codes
          are unreliable — some cameras refuse them outright — so the tile is
          explicitly light and the modules explicitly dark, whatever the band.

          No caption sits under the code. The heading and lead already say what
          it is for, and a label there only repeated them.
        */}
        <div className="rounded-lg bg-panel p-4 text-panel-foreground shadow-lg shadow-overlay/20">
          <svg
            viewBox={viewBox}
            role="img"
            aria-label="QR code to save these details to your contacts"
            className="size-full"
            shapeRendering="crispEdges"
          >
            <rect
              x={-QUIET_ZONE}
              y={-QUIET_ZONE}
              width={code.size + QUIET_ZONE * 2}
              height={code.size + QUIET_ZONE * 2}
              className="fill-panel"
            />
            <path d={code.path} className="fill-current" />
          </svg>
        </div>
      </div>
    </div>
  );
}
