import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { downloadBlob } from "@/lib/csv";

const DEFAULT_BASE = "https://www.newscarab.com";

export function qrTarget(base: string, path: string): string {
  const url = new URL(path, base);
  url.searchParams.set("src", "qr");
  return url.toString();
}

export default function QrTab() {
  const [base, setBase] = useState(
    typeof window !== "undefined" ? window.location.origin : DEFAULT_BASE,
  );
  const [path, setPath] = useState("/luxor");
  const [png, setPng] = useState("");
  const target = (() => {
    try {
      return qrTarget(base, path);
    } catch {
      return "";
    }
  })();
  const opts = {
    margin: 2,
    width: 1024,
    color: { dark: "#030303", light: "#FFFFFF" },
    errorCorrectionLevel: "H" as const,
  };

  useEffect(() => {
    if (target) void QRCode.toDataURL(target, opts).then(setPng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  async function downloadSvg() {
    downloadBlob(
      await QRCode.toString(target, { ...opts, type: "svg" }),
      "new-scarab-qr.svg",
      "image/svg+xml",
    );
  }
  async function downloadPng() {
    const blob = await (await fetch(png)).blob();
    downloadBlob(blob, "new-scarab-qr.png", "image/png");
  }

  return (
    <div className="panel flex flex-col gap-4 md:flex-row">
      <div className="flex flex-1 flex-col gap-3">
        <div>
          <label className="label-gold" htmlFor="qr-base">
            Site address
          </label>
          <input
            id="qr-base"
            dir="ltr"
            className="field"
            value={base}
            onChange={(e) => setBase(e.target.value)}
          />
        </div>
        <div>
          <label className="label-gold" htmlFor="qr-path">
            Page
          </label>
          <select
            id="qr-path"
            className="field"
            value={path}
            onChange={(e) => setPath(e.target.value)}
          >
            <option value="/luxor">Luxor branch</option>
            <option value="/">Home</option>
          </select>
        </div>
        <p className="text-sm break-all text-muted-foreground">
          Encodes: <bdi dir="ltr">{target}</bdi>
        </p>
        <p className="text-xs text-muted-foreground">
          The address has no language, so each visitor gets their own language automatically.
        </p>
        <div className="flex gap-2">
          <button className="btn-gold btn-gold-sm w-auto" onClick={downloadPng} disabled={!png}>
            Download PNG
          </button>
          <button className="btn-gold btn-gold-sm w-auto" onClick={downloadSvg} disabled={!target}>
            Download SVG
          </button>
        </div>
      </div>
      {png && (
        <img src={png} alt="QR code preview" className="h-64 w-64 self-center bg-foreground" />
      )}
    </div>
  );
}
