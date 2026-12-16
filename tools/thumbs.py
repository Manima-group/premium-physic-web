"""Small inline SVG thumbnails for simulation cards (no image downloads needed)."""

N, B, Y, T, L = "#10234B", "#2154D8", "#FFD45A", "#F3F7FF", "#DCE4F5"
GRID = f'<defs><pattern id="tg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="{L}"/></pattern></defs><rect width="320" height="180" fill="{T}"/><rect width="320" height="180" fill="url(#tg)"/>'

ART = {
    "projectile-motion": f'<path d="M0 150h320" stroke="{N}" stroke-width="2"/><path d="M40 146 Q160 -10 290 150" fill="none" stroke="{B}" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/><g transform="translate(40 146) rotate(-40)"><rect x="-4" y="-7" width="36" height="14" rx="3" fill="{N}"/></g><circle cx="38" cy="148" r="11" fill="{N}"/><circle cx="168" cy="70" r="9" fill="{Y}" stroke="{N}" stroke-width="2"/>',
    "pendulum": f'<path d="M110 22h100" stroke="{N}" stroke-width="6"/><path d="M160 24 L222 132" stroke="{N}" stroke-width="2.5"/><path d="M98 132 A124 124 0 0 0 222 132" fill="none" stroke="{B}" stroke-width="2" stroke-dasharray="3 6"/><path d="M160 24V150" stroke="{N}" stroke-dasharray="3 5" opacity=".4"/><circle cx="222" cy="132" r="17" fill="{Y}" stroke="{N}" stroke-width="2.5"/><path d="M160 64 A40 40 0 0 0 180 59" fill="none" stroke="{B}" stroke-width="2"/>',
    "springs": f'<path d="M100 18h120" stroke="{N}" stroke-width="6"/><path d="M160 20v8 l14 6-28 10 28 10-28 10 28 10-28 10 14 6v8" fill="none" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><rect x="136" y="100" width="48" height="40" rx="4" fill="{N}"/><path d="M200 104v40" stroke="#B88A00" stroke-width="3"/><path d="M194 138l6 10 6-10" fill="#B88A00"/><rect x="240" y="60" width="16" height="90" fill="#fff" stroke="{L}"/><rect x="240" y="100" width="16" height="50" fill="{Y}"/><rect x="262" y="60" width="16" height="90" fill="#fff" stroke="{L}"/><rect x="262" y="120" width="16" height="30" fill="{B}"/>',
    "collisions": f'<path d="M0 140h320" stroke="{N}" stroke-width="5"/><rect x="60" y="92" width="70" height="44" rx="6" fill="{Y}" stroke="{N}" stroke-width="2"/><rect x="190" y="100" width="56" height="36" rx="6" fill="{N}"/><g fill="{N}"><circle cx="78" cy="140" r="6"/><circle cx="112" cy="140" r="6"/><circle cx="204" cy="140" r="6"/><circle cx="232" cy="140" r="6"/></g><path d="M74 76h44" stroke="{B}" stroke-width="3"/><path d="M114 70l10 6-10 6" fill="{B}"/><path d="M232 82h-30" stroke="{B}" stroke-width="3"/><path d="M206 76l-10 6 10 6" fill="{B}"/>',
    "vector-addition": f'<path d="M50 150h240M50 150V20" stroke="{N}" stroke-width="2"/><path d="M50 150 L170 100" stroke="#B88A00" stroke-width="4"/><path d="M170 100 L210 40" stroke="{B}" stroke-width="4"/><path d="M50 150 L210 40" stroke="{N}" stroke-width="5"/><circle cx="210" cy="40" r="7" fill="#fff" stroke="{N}" stroke-width="2"/><circle cx="170" cy="100" r="7" fill="{Y}" stroke="{N}" stroke-width="2"/><path d="M50 150H210V40" fill="none" stroke="{B}" stroke-dasharray="4 5" opacity=".6"/>',
    "energy-track": f'<path d="M20 30 Q160 230 300 30" fill="none" stroke="{N}" stroke-width="6"/><circle cx="72" cy="90" r="12" fill="{Y}" stroke="{N}" stroke-width="2.5"/><g><rect x="250" y="60" width="14" height="90" fill="#fff" stroke="{L}"/><rect x="250" y="110" width="14" height="40" fill="{B}"/><rect x="270" y="60" width="14" height="90" fill="#fff" stroke="{L}"/><rect x="270" y="90" width="14" height="60" fill="{Y}"/><rect x="290" y="60" width="14" height="90" fill="#fff" stroke="{L}"/><rect x="290" y="62" width="14" height="88" fill="{N}"/></g>',
    "gravity-force": f'<circle cx="95" cy="100" r="34" fill="{Y}" stroke="{N}" stroke-width="2.5"/><circle cx="235" cy="100" r="44" fill="{N}"/><path d="M95 44h60" stroke="{B}" stroke-width="4"/><path d="M150 37l12 7-12 7" fill="{B}"/><path d="M235 44h-60" stroke="{B}" stroke-width="4"/><path d="M180 37l-12 7 12 7" fill="{B}"/><path d="M95 160h140" stroke="{N}" stroke-dasharray="4 4"/>',
    "kepler-orbits": None,  # drawn by _kepler() so the slices are geometrically exact
    "wave-on-a-string": f'<rect x="14" y="50" width="26" height="80" rx="4" fill="{N}"/><path d="M40 90 C70 30,100 30,130 90 S190 150,220 90 S280 40,300 90" fill="none" stroke="{B}" stroke-width="3"/><g fill="{Y}" stroke="{N}" stroke-width="1.5"><circle cx="85" cy="45" r="5"/><circle cx="175" cy="135" r="5"/><circle cx="262" cy="58" r="5"/></g><rect x="298" y="66" width="12" height="48" fill="{N}"/>',
    "wave-interference": f'<rect width="320" height="180" fill="#3E63C8"/><g fill="none" stroke="#CFDBFF" stroke-width="3" opacity=".8"><circle cx="20" cy="65" r="40"/><circle cx="20" cy="65" r="80"/><circle cx="20" cy="65" r="120"/><circle cx="20" cy="65" r="160"/><circle cx="20" cy="65" r="200"/><circle cx="20" cy="115" r="40"/><circle cx="20" cy="115" r="80"/><circle cx="20" cy="115" r="120"/><circle cx="20" cy="115" r="160"/><circle cx="20" cy="115" r="200"/></g><circle cx="20" cy="65" r="7" fill="{Y}" stroke="{N}" stroke-width="2"/><circle cx="20" cy="115" r="7" fill="{Y}" stroke="{N}" stroke-width="2"/>',
    "dc-circuit": f'<path d="M50 40H270V150H50Z" fill="none" stroke="{N}" stroke-width="4"/><rect x="36" y="80" width="28" height="30" fill="{T}"/><path d="M38 88h24M44 100h12" stroke="{N}" stroke-width="5"/><circle cx="160" cy="40" r="18" fill="{Y}" stroke="{N}" stroke-width="3"/><circle cx="270" cy="95" r="18" fill="#FFE7A0" stroke="{N}" stroke-width="3"/><g fill="{Y}" stroke="{N}"><circle cx="90" cy="40" r="4"/><circle cx="220" cy="40" r="4"/><circle cx="200" cy="150" r="4"/><circle cx="110" cy="150" r="4"/></g>',
    "ohms-law": f'<path d="M40 40H280V150H40Z" fill="none" stroke="{N}" stroke-width="4"/><rect x="90" y="30" width="140" height="20" rx="10" fill="#8A93A6"/><rect x="90" y="30" width="140" height="7" rx="3" fill="#fff" opacity=".5"/><rect x="26" y="78" width="28" height="34" fill="{T}"/><path d="M28 86h24M34 96h12M28 104h24" stroke="{N}" stroke-width="4"/><circle cx="160" cy="150" r="16" fill="#fff" stroke="{N}" stroke-width="3"/><text x="160" y="156" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="16" fill="{N}">A</text>',
    "coulombs-law": f'<circle cx="100" cy="100" r="28" fill="{Y}" stroke="{N}" stroke-width="2.5"/><path d="M90 100h20M100 90v20" stroke="{N}" stroke-width="3"/><circle cx="220" cy="100" r="24" fill="{B}" stroke="{N}" stroke-width="2.5"/><path d="M211 100h18" stroke="#fff" stroke-width="3"/><path d="M128 100 Q160 70 196 100" fill="none" stroke="#C7D3EE" stroke-width="2"/><path d="M128 100 Q160 130 196 100" fill="none" stroke="#C7D3EE" stroke-width="2"/><path d="M100 44h44" stroke="{B}" stroke-width="4"/><path d="M140 37l12 7-12 7" fill="{B}"/><path d="M220 44h-44" stroke="{B}" stroke-width="4"/><path d="M180 37l-12 7 12 7" fill="{B}"/>',
    "lens-optics": f'<path d="M0 100h320" stroke="{N}" stroke-width="1.5"/><path d="M160 30 Q180 100 160 170 Q140 100 160 30Z" fill="#CFDBFF" stroke="{B}" stroke-width="2"/><path d="M70 100V60" stroke="#B88A00" stroke-width="4"/><path d="M64 66l6-10 6 10" fill="#B88A00"/><path d="M70 60H160L270 140M70 60L270 140" fill="none" stroke="{B}" stroke-width="2"/><path d="M250 100V128" stroke="{N}" stroke-width="4"/><path d="M244 122l6 10 6-10" fill="{N}"/><circle cx="115" cy="100" r="4" fill="{N}"/><circle cx="205" cy="100" r="4" fill="{N}"/>',
    "blackbody-spectrum": f'<rect width="320" height="180" fill="#0E1A3A"/><defs><linearGradient id="vis" x1="0" x2="1"><stop offset="0" stop-color="#7a00ff"/><stop offset=".3" stop-color="#0060ff"/><stop offset=".5" stop-color="#00d060"/><stop offset=".7" stop-color="#ffe000"/><stop offset="1" stop-color="#ff2000"/></linearGradient></defs><rect x="60" y="20" width="60" height="140" fill="url(#vis)" opacity=".25"/><path d="M30 160 C60 160,70 30,95 30 C130 30,170 130,300 150" fill="none" stroke="{Y}" stroke-width="3.5"/><path d="M30 160 C70 160,110 90,140 90 C180 90,220 140,300 156" fill="none" stroke="#CFDBFF" stroke-width="2" opacity=".7"/><path d="M30 160H300M30 20V160" stroke="#fff" stroke-width="1.5"/>',
}


def _kepler() -> str:
    """Orbit with the Sun at a true focus and two slices swept in equal times (Kepler's 2nd law)."""
    import math
    a, b, cx, cy = 120.0, 80.0, 170.0, 90.0
    c = math.sqrt(a * a - b * b)
    e, fx = c / a, cx - c  # perihelion on the left, Sun at the left focus

    def at(m: float) -> tuple[float, float]:
        E = m
        for _ in range(30):
            E -= (E - e * math.sin(E) - m) / (1 - e * math.cos(E))
        return cx - a * math.cos(E), cy - b * math.sin(E)

    def sector(m0: float, m1: float) -> str:
        pts = [at(m0 + (m1 - m0) * i / 24) for i in range(25)]
        return f"M{fx:.1f} {cy:.1f}" + "".join(f" L{x:.1f} {y:.1f}" for x, y in pts) + "Z"

    dm = 0.7
    px, py = at(2.55)
    return (f'<rect width="320" height="180" fill="{N}"/>'
            f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="{a:.0f}" ry="{b:.0f}" fill="none" stroke="#CFDBFF" stroke-width="1.5"/>'
            f'<path d="{sector(2.55 - dm, 2.55)}" fill="{Y}" opacity=".35"/>'
            f'<path d="{sector(-dm / 2, dm / 2)}" fill="#CFDBFF" opacity=".35"/>'
            f'<circle cx="{fx:.1f}" cy="{cy:.0f}" r="12" fill="{Y}"/>'
            f'<circle cx="{px:.1f}" cy="{py:.1f}" r="7" fill="#6E9BFF" stroke="#fff" stroke-width="2"/>')


ART["kepler-orbits"] = _kepler()


def thumb(slug: str) -> str:
    return f'<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">{GRID.replace("tg", "tg-" + slug)}{ART[slug].replace("vis", "vis-" + slug)}</svg>'
