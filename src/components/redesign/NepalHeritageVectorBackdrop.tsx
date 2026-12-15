"use client";

/**
 * Upper ambient backdrop for the Luxury Trips section: warm Alpenglow sunrise
 * concentric arches, subtle distant Himalayan ridges, and soaring birds framing
 * the section header and luxury slider cards.
 */
export function NepalSunriseArchesBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle alpine sage-mist ambient illumination refracting behind cards & controls */}
      <div
        className="absolute left-1/2 top-[6%] h-[460px] w-[860px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse, rgba(136, 191, 161, 0.26) 0%, rgba(102, 154, 126, 0.12) 48%, rgba(228, 235, 227, 0) 76%)",
        }}
      />

      <svg
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="nepalArchOuter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60947A" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#9AC2AC" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="nepalArchMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#76A88E" stopOpacity="0.19" />
            <stop offset="100%" stopColor="#B3D4C1" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="nepalArchInner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94C0A8" stopOpacity="0.23" />
            <stop offset="100%" stopColor="#D6E8DD" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="nepalRidgeSoft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#52806A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#52806A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Concentric Layered Alpine Mist Sunrise Arches rising behind header & skyline */}
        <g>
          <path
            d="M210 560 A510 495 0 0 1 1230 560 Z"
            fill="url(#nepalArchOuter)"
          />
          <path
            d="M295 560 A425 415 0 0 1 1145 560 Z"
            fill="url(#nepalArchMid)"
          />
          <path
            d="M385 560 A335 328 0 0 1 1055 560 Z"
            fill="url(#nepalArchInner)"
          />
          <path
            d="M475 560 A245 240 0 0 1 965 560 Z"
            fill="#F2F8F4"
            fillOpacity="0.4"
          />
        </g>

        {/* Distant soft Himalayan mountain ridge */}
        <path
          d="M0 545 L110 478 L225 514 L360 440 L480 500 L620 426 L745 486 L895 414 L1040 480 L1175 436 L1315 494 L1440 452 L1440 620 L0 620 Z"
          fill="url(#nepalRidgeSoft)"
        />

        {/* Soaring Himalayan Birds in upper sky */}
        <g
          stroke="#2A5242"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.32"
        >
          <path d="M582 118 Q587 110 593 116 Q598 110 604 117" />
          <path d="M610 128 Q614 122 619 126 Q623 122 628 127" />
          <path d="M634 112 Q638 106 642 111 Q646 106 651 111" />
          <path d="M1076 98 Q1081 90 1087 96 Q1093 90 1099 97" />
          <path d="M1106 110 Q1111 103 1116 108 Q1121 103 1126 109" />
          <path d="M1132 94 Q1136 88 1141 93 Q1146 88 1151 94" />
        </g>
      </svg>

      {/* Top soft feather from Why Travel (#E8EFE7) */}
      <div
        className="absolute inset-x-0 top-0 h-20"
        style={{
          background:
            "linear-gradient(180deg, #E8EFE7 0%, rgba(232, 239, 231, 0) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Full-width unobstructed Nepal / Kathmandu heritage architectural vector frieze
 * positioned right beneath the Luxury Trips slider cards: Krishna Mandir, Dharahara,
 * seated Buddha, Durbar Square shrines, Boudhanath Stupa with wisdom eyes & prayer
 * flags, Himalayan monastery complex, yaks, and 5-tier Nyatapola Pagoda — softly
 * blending at the base into Field Notes (#EDF1EC).
 */
export function NepalSkylineFrieze() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-[1] mt-4 sm:mt-6 w-full overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 245"
        preserveAspectRatio="xMidYMax slice"
        className="block h-[130px] sm:h-[168px] md:h-[195px] w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="nepalFriezeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2D5C4A" stopOpacity="0.34" />
            <stop offset="72%" stopColor="#1F4537" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#1F4537" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Birds gliding near Boudhanath & Nyatapola */}
        <g
          stroke="#2A5242"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.36"
        >
          <path d="M770 86 Q774 80 779 84 Q783 80 788 85" />
          <path d="M794 74 Q798 69 802 73 Q806 69 810 73" />
          <path d="M812 92 Q816 87 820 90 Q824 87 828 91" />
          <path d="M1132 52 Q1136 46 1141 50 Q1146 46 1150 51" />
          <path d="M1156 62 Q1160 57 1164 60 Q1168 57 1172 61" />
        </g>

        {/* Complete Architectural Heritage Skyline */}
        <g transform="translate(0, -252)" fill="url(#nepalFriezeFill)">
          {/* 1. Far-left: Krishna Mandir (Patan Shikhara Temple) */}
          <path d="M36 468 L36 402 L52 402 L52 378 L66 378 L66 352 L82 332 L92 298 L102 332 L118 352 L118 378 L132 378 L132 402 L148 402 L148 468 Z" />
          <path d="M58 378 L64 358 L70 378 Z M114 378 L120 358 L126 378 Z M44 402 L50 384 L56 402 Z M128 402 L134 384 L140 402 Z" />
          <rect x="28" y="460" width="128" height="10" rx="1" />

          {/* 2. Dharahara Tower */}
          <path d="M180 468 L185 304 L178 304 L178 296 L186 292 L186 276 L193 264 L200 276 L200 292 L208 296 L208 304 L201 304 L206 468 Z" />
          <circle cx="193" cy="260" r="3" />

          {/* 3. Seated Buddha Silhouette */}
          <path d="M232 468 C232 446 245 438 254 432 C251 422 254 411 262 408 C262 401 267 396 272 396 C277 396 282 401 282 408 C290 411 293 422 290 432 C299 438 312 446 312 468 Z" />

          {/* 4. Traditional Temple Spire & Chorten Shrine (Left-Center) */}
          <path d="M326 468 L326 424 L338 424 L338 402 L354 378 L364 344 L374 378 L390 402 L390 424 L402 424 L402 468 Z" />
          <path d="M424 468 L424 422 L444 412 L444 394 L466 378 L478 350 L490 378 L512 394 L512 412 L532 422 L532 468 Z" />

          {/* 5. Three-Tiered Durbar Square Pavilion */}
          <path d="M556 468 L556 414 L544 414 L558 400 L550 400 L564 386 L556 386 L572 371 L590 358 L608 371 L624 386 L616 386 L630 400 L622 400 L636 414 L624 414 L624 468 Z" />

          {/* 6. Iconic Boudhanath / Swayambhunath Stupa (Centerpiece) */}
          <path d="M642 468 L642 450 L662 450 L662 436 L674 436 C678 400 704 382 732 382 C760 382 786 400 790 436 L802 436 L802 450 L822 450 L822 468 Z" />
          <rect x="719" y="366" width="26" height="17" />
          <path d="M723 366 L732 332 L741 366 Z" />
          <circle cx="732" cy="328" r="3.5" />

          {/* 7. Himalayan Monastery / Durbar Palace Complex (Right-Center) */}
          <path d="M842 468 L842 402 L830 402 L846 386 L854 386 L854 370 L842 370 L860 354 L884 354 L884 370 L874 370 L874 386 L922 386 L922 362 L904 362 L934 340 L960 320 L988 340 L1018 362 L1000 362 L1000 386 L1054 386 L1054 370 L1044 370 L1062 354 L1088 354 L1106 370 L1094 370 L1094 386 L1106 386 L1122 402 L1110 402 L1110 468 Z" />
          <path d="M954 320 L960 300 L966 320 Z" />

          {/* 8. Monumental 5-Tiered Nyatapola Pagoda Temple (Far-Right Anchor) */}
          <rect x="1166" y="452" width="244" height="18" />
          <rect x="1186" y="434" width="204" height="18" />
          <rect x="1206" y="416" width="164" height="18" />
          <rect x="1222" y="378" width="132" height="38" />
          <path d="M1176 382 Q1206 376 1226 362 L1350 362 Q1370 376 1400 382 L1374 390 L1202 390 Z" />
          <rect x="1236" y="342" width="104" height="22" />
          <path d="M1194 346 Q1220 340 1238 328 L1338 328 Q1356 340 1382 346 L1360 353 L1216 353 Z" />
          <rect x="1248" y="310" width="80" height="20" />
          <path d="M1212 314 Q1234 308 1250 298 L1326 298 Q1342 308 1364 314 L1346 320 L1230 320 Z" />
          <rect x="1260" y="284" width="56" height="16" />
          <path d="M1232 288 Q1250 283 1264 274 L1312 274 Q1326 283 1344 288 L1328 294 L1248 294 Z" />
          <path d="M1254 276 Q1268 270 1288 256 Q1308 270 1322 276 L1308 281 L1268 281 Z" />

          {/* Ground Horizon Base */}
          <rect x="0" y="464" width="1440" height="36" />
        </g>

        {/* Fine Architectural Cutout Details: Stupa Eyes, Prayer Flags, Carved Windows, Steps & Yaks */}
        <g
          transform="translate(0, -252)"
          stroke="#ECF0EB"
          strokeWidth="1.4"
          opacity="0.72"
        >
          {/* Stupa Wisdom Eyes */}
          <path d="M723 374 Q727 371 730 374 M734 374 Q737 371 741 374" />
          {/* Sweeping Prayer Flag Lines from Boudhanath Spire */}
          <path
            d="M732 340 Q672 362 616 370"
            stroke="#2D5C4A"
            strokeWidth="1.3"
            strokeDasharray="3 3"
            opacity="0.76"
          />
          <path
            d="M732 348 Q676 374 624 384"
            stroke="#2D5C4A"
            strokeWidth="1.15"
            strokeDasharray="3 3"
            opacity="0.62"
          />
          <path
            d="M732 340 Q792 362 854 368"
            stroke="#2D5C4A"
            strokeWidth="1.3"
            strokeDasharray="3 3"
            opacity="0.76"
          />
          <path
            d="M732 348 Q788 374 846 382"
            stroke="#2D5C4A"
            strokeWidth="1.15"
            strokeDasharray="3 3"
            opacity="0.62"
          />

          {/* Monastery & Palace Carved Window Grid */}
          {[864, 882, 900, 926, 944, 962, 980, 1006, 1024, 1042, 1068, 1086].map(
            (wx) => (
              <rect
                key={`win-${wx}`}
                x={wx}
                y="414"
                width="8"
                height="13"
                rx="1"
                fill="#ECF0EB"
                fillOpacity="0.62"
                stroke="none"
              />
            )
          )}
          {[864, 882, 900, 926, 944, 962, 980, 1006, 1024, 1042, 1068, 1086].map(
            (wx) => (
              <rect
                key={`win2-${wx}`}
                x={wx}
                y="436"
                width="8"
                height="14"
                rx="1"
                fill="#ECF0EB"
                fillOpacity="0.52"
                stroke="none"
              />
            )
          )}

          {/* Nyatapola Central Stairway Steps */}
          <line x1="1264" y1="426" x2="1312" y2="426" />
          <line x1="1260" y1="440" x2="1316" y2="440" />
          <line x1="1256" y1="454" x2="1320" y2="454" />
          <line x1="1252" y1="466" x2="1324" y2="466" />

          {/* Himalayan Yaks Accent Silhouettes near Stupa/Monastery Base */}
          <g
            fill="none"
            stroke="#ECF0EB"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          >
            <path d="M812 462 L812 452 C812 446 822 442 832 444 C840 445 846 449 848 455 L848 462 M820 462 L820 455 M840 462 L840 455 M812 449 L806 445 M814 447 L810 441" />
            <path d="M862 472 L862 462 C862 456 872 453 882 454 C890 455 896 459 898 465 L898 472 M870 472 L870 465 M890 472 L890 465 M862 459 L856 455 M864 457 L860 451" />
          </g>
        </g>
      </svg>

      {/* Soft seamless melt at the bottom edge into Field Notes (#EDF1EC) */}
      <div
        className="absolute inset-x-0 bottom-0 h-12"
        style={{
          background:
            "linear-gradient(0deg, #EDF1EC 0%, rgba(237, 241, 236, 0.72) 45%, rgba(237, 241, 236, 0) 100%)",
        }}
      />
    </div>
  );
}
