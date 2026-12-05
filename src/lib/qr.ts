import QRCode from "qrcode";

/**
 * The QR matrix for a payload, rendered as a single SVG path.
 *
 * Error correction is `Q` (about 25% recoverable): these codes are scanned off
 * a phone screen at close range, often at an angle and with glare, which is
 * exactly the case the stronger level is for. The matrix and the path are both
 * returned so a test can assert the payload actually produced a code rather
 * than an empty square.
 *
 * The quiet zone is not baked in here — the component draws it as padding
 * around the path, because a white margin is easier to verify in the markup
 * than four extra modules of `M` commands.
 */
export type QrCode = {
  /** Modules across, excluding the quiet zone. */
  size: number;
  /** One `M x y h1 v1 h-1 z` sub-path per dark module. */
  path: string;
  /** The payload encoded, so a call site can label the code it drew. */
  text: string;
};

export function qrCode(text: string): QrCode {
  const code = QRCode.create(text, { errorCorrectionLevel: "Q" });
  const size = code.modules.size;
  const modules = code.modules;

  const parts: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules.get(x, y)) parts.push(`M${x} ${y}h1v1h-1z`);
    }
  }

  return { size, path: parts.join(""), text };
}
