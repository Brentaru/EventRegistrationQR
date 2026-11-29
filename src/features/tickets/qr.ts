import "server-only";
import QRCode from "qrcode";

/**
 * Makes the QR code as an SVG on the server. It encodes just the ticket code (e.g.
 * CDM-7K3P9Q), so any phone QR app shows the same code, and a USB/phone scanner can type it
 * straight into the check-in box. Error correction "M" survives a cracked phone screen.
 */
export async function ticketQrSvg(ticketCode: string): Promise<string> {
  return QRCode.toString(ticketCode, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#000000", light: "#ffffff" },
  });
}
