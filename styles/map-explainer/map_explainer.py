"""Helpers Streamlit pour le kit de style ``map-explainer``.

Usage :

    import sys
    sys.path.append("styles/map-explainer")
    import map_explainer as mx

    mx.inject_css()
    mx.header("Incidents sécuritaires", "Période : ...", "Zone : ...")
    df["color"] = df["type"].map(mx.event_rgba)
    st.pydeck_chart(...)
    mx.legend("event_types")
"""

from __future__ import annotations

import json
from html import escape
from pathlib import Path
from typing import Iterable, Optional

import streamlit as st

_DIR = Path(__file__).resolve().parent
_CSS_PATH = _DIR / "map_explainer.css"
_PALETTE_PATH = _DIR / "palette.json"

CALLOUT_KINDS = {
    "key": "Point clé",
    "warning": "Indicateur d'alerte",
    "gap": "Lacune de renseignement",
    "outlook": "Perspectives",
}


def load_palette() -> dict:
    """Retourne la palette (types d'événements, confiance, zones)."""
    with _PALETTE_PATH.open(encoding="utf-8") as fh:
        data = json.load(fh)
    data.pop("_note", None)
    return data


PALETTE = load_palette()


# --------------------------------------------------------------------------
# Couleurs
# --------------------------------------------------------------------------

def hex_to_rgba(hex_color: str, opacity: float = 1.0) -> list[int]:
    """'#D55E00' -> [213, 94, 0, 255] (format attendu par pydeck)."""
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Couleur hexadécimale invalide : {hex_color!r}")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return [r, g, b, round(max(0.0, min(1.0, opacity)) * 255)]


def _entry(group: str, key: Optional[str]) -> dict:
    items = PALETTE[group]
    if key in items:
        return items[key]
    return items.get("autre") or items.get("non_verifie") or next(iter(items.values()))


def event_color(event_type: Optional[str]) -> str:
    """Couleur hexadécimale d'un type d'événement (repli : 'autre')."""
    return _entry("event_types", event_type)["color"]


def event_rgba(event_type: Optional[str], confidence: Optional[str] = None) -> list[int]:
    """Couleur RGBA pydeck d'un type d'événement.

    Si ``confidence`` est fourni, l'opacité suit le niveau de confiance :
    un incident non vérifié apparaît plus pâle qu'un incident confirmé.
    """
    opacity = _entry("confidence", confidence)["opacity"] if confidence else 1.0
    return hex_to_rgba(event_color(event_type), opacity)


def zone_rgba(zone_type: Optional[str]) -> list[int]:
    """Couleur RGBA pydeck pour un polygone de zone."""
    z = _entry("zones", zone_type)
    return hex_to_rgba(z["color"], z["opacity"])


# --------------------------------------------------------------------------
# Composants HTML
# --------------------------------------------------------------------------

def inject_css() -> None:
    """Charge la feuille de style dans la page Streamlit (une fois par rendu)."""
    css = _CSS_PATH.read_text(encoding="utf-8")
    st.markdown(f"<style>{css}</style>", unsafe_allow_html=True)


def _html(markup: str) -> None:
    st.markdown(markup, unsafe_allow_html=True)


def header(title: str, *meta: str) -> None:
    """En-tête de carte : titre et lignes de métadonnées (période, zone...)."""
    lines = "".join(f'<div class="mx-meta">{escape(m)}</div>' for m in meta if m)
    _html(f'<div class="mx-header"><p class="mx-title">{escape(title)}</p>{lines}</div>')


def legend_html(group: str = "event_types", title: Optional[str] = None,
                keys: Optional[Iterable[str]] = None, vertical: bool = False) -> str:
    """HTML de légende pour 'event_types', 'confidence' ou 'zones'."""
    items = PALETTE[group]
    selected = list(keys) if keys is not None else list(items)
    default_titles = {
        "event_types": "Type d'événement",
        "confidence": "Niveau de confiance",
        "zones": "Zones",
    }
    shape = " mx-area" if group == "zones" else ""
    rows = []
    for k in selected:
        if k not in items:
            continue
        it = items[k]
        rows.append(
            f'<li><span class="mx-swatch{shape}" style="background:{it["color"]};'
            f'opacity:{it.get("opacity", 1.0) if group == "zones" else 1}"></span>'
            f'{escape(it["label"])}</li>'
        )
    cls = "mx-legend mx-vertical" if vertical else "mx-legend"
    t = escape(title or default_titles.get(group, group))
    return f'<div class="{cls}"><div class="mx-legend-title">{t}</div><ul>{"".join(rows)}</ul></div>'


def legend(group: str = "event_types", title: Optional[str] = None,
           keys: Optional[Iterable[str]] = None, vertical: bool = False) -> None:
    _html(legend_html(group, title, keys, vertical))


def confidence_badge(level: str) -> str:
    """HTML d'un badge de confiance, à insérer dans un texte ou un tableau."""
    c = _entry("confidence", level)
    return f'<span class="mx-badge" style="color:{c["color"]}">{escape(c["label"])}</span>'


def callout(text: str, kind: str = "key", title: Optional[str] = None) -> None:
    """Encadré analytique : 'key', 'warning', 'gap' ou 'outlook'."""
    if kind not in CALLOUT_KINDS:
        raise ValueError(f"kind doit être l'un de {sorted(CALLOUT_KINDS)}")
    t = escape(title or CALLOUT_KINDS[kind])
    _html(
        f'<div class="mx-callout mx-{kind}"><div class="mx-callout-title">{t}</div>'
        f'{escape(text)}</div>'
    )


def footer(sources: str = "", updated: str = "", classification: str = "") -> None:
    """Pied de carte : sources, date de mise à jour, mention de classification."""
    parts = []
    if classification:
        parts.append(f'<span class="mx-classification">{escape(classification)}</span>')
    if sources:
        parts.append(f"<span>Sources : {escape(sources)}</span>")
    if updated:
        parts.append(f"<span>Mise à jour : {escape(updated)}</span>")
    _html(f'<div class="mx-footer">{"".join(parts)}</div>')
