import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { downloadBlob } from "@/lib/csv";
import { qrTarget, SITE_ORIGIN } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

export { qrTarget } from "@/lib/site-config";
const QR_OPTIONS = {
  margin: 2,
  width: 1024,
  color: { dark: "#030303", light: "#FFFFFF" },
  errorCorrectionLevel: "H" as const,
};

export default function QrTab() {
  const [base, setBase] = useState(SITE_ORIGIN);
  useEffect(() => {
    if (!SITE_ORIGIN) setBase(window.location.origin);
  }, []);
  const [path, setPath] = useState("/luxor");
  const [png, setPng] = useState("");
  const target = (() => {
    try {
      return qrTarget(base, path);
    } catch {
      return "";
    }
  })();
  useEffect(() => {
    let active = true;
    setPng("");
    if (target)
      void QRCode.toDataURL(target, QR_OPTIONS)
        .then((value) => {
          if (active) setPng(value);
        })
        .catch(() => {
          if (active) setPng("");
        });
    return () => {
      active = false;
    };
  }, [target]);

  async function downloadSvg() {
    downloadBlob(
      await QRCode.toString(target, { ...QR_OPTIONS, type: "svg" }),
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
          <Button className="btn-gold btn-gold-sm w-auto" onClick={downloadPng} disabled={!png}>
            Download PNG
          </Button>
          <Button className="btn-gold btn-gold-sm w-auto" onClick={downloadSvg} disabled={!target}>
            Download SVG
          </Button>
        </div>
      </div>
      {png && (
        <img src={png} alt="QR code preview" className="h-64 w-64 self-center bg-foreground" />
      )}
    </div>
  );
}
