import { MapPinIcon, MapsArrowIcon } from "@/components/icons";
import { useI18n } from "@/features/i18n/context";

/** Location card: shows the branch address and opens the branch pin in Google Maps. */
export function BranchLocation({ address, mapsUrl }: { address: string; mapsUrl: string }) {
  const { t } = useI18n();
  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="branch-location group mt-5 flex w-full items-center gap-3 border border-gold/45 bg-card/70 p-3 text-start backdrop-blur-sm"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-primary-foreground"
      >
        <MapPinIcon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug text-foreground">{address}</span>
        <span className="mt-1 flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.18em] text-gold uppercase">
          {t("branch.openMaps")}
          <MapsArrowIcon />
        </span>
      </span>
    </a>
  );
}
