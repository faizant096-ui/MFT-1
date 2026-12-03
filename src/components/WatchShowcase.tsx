import { useState } from 'react';
import { Watch } from 'lucide-react';

const REFERENCE_WATCH_SRC = '/assets/aistudio/Login_Page_f71df3a2.jpg';

export function WatchShowcase() {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex w-full items-center justify-center">
      {imageError ? (
        <div
          role="img"
          aria-label="Brushed steel luxury wristwatch showcase"
          className="flex aspect-[2/3] w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[400px] flex-col items-center justify-center rounded-2xl border border-[#EAECEF] bg-gradient-to-b from-[#FAFBFD] to-[#F3F5F8] p-8 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#EAECEF]">
            <Watch className="h-8 w-8 text-[#067373]" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-semibold text-[#14171A]">
            KarobarDesk
          </p>
          <p className="mt-1 text-sm text-[#525D68]">
            Precision Inventory Collection
          </p>
        </div>
      ) : (
        <div className="relative aspect-[2/3] w-[220px] sm:w-[270px] lg:w-[370px] xl:w-[410px] overflow-hidden bg-white select-none">
          {/*
            Precision viewport crop isolating only the brushed-steel timepiece
            on the left side of the reference asset while excluding the baked-in
            top hairline and static mockup card on the right half.
          */}
          <img
            src={REFERENCE_WATCH_SRC}
            alt="Brushed stainless steel luxury wristwatch with dark textured dial"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="pointer-events-none absolute -top-[18.4%] -left-[14%] h-[131.6%] w-[351%] max-w-none object-fill"
          />
          {/* Subtle studio-white perimeter feather so the watch blends seamlessly into #FFFFFF */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_12px_#ffffff]"
          />
        </div>
      )}
    </div>
  );
}
