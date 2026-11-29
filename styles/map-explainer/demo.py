"""Démonstration du kit map-explainer.

Lancer depuis la racine du dépôt :

    streamlit run styles/map-explainer/demo.py

Les points affichés sont des EXEMPLES FICTIFS placés sur des capitales pour
montrer le rendu des styles. Ils ne représentent aucun incident réel.
"""

import sys
from pathlib import Path

import pandas as pd
import pydeck as pdk
import streamlit as st

sys.path.append(str(Path(__file__).resolve().parent))
import map_explainer as mx  # noqa: E402

st.set_page_config(page_title="Démo map-explainer", layout="wide")
mx.inject_css()

mx.header(
    "Démonstration du kit de style",
    "Données fictives : aucun incident réel",
    "Zone : Burkina Faso, Mali, Niger et frontières nord du Golfe de Guinée",
)

demo = pd.DataFrame([
    {"lieu": "Bamako (exemple)",      "lat": 12.639, "lon": -8.003, "type": "attaque_armee",     "confiance": "confirme"},
    {"lieu": "Ouagadougou (exemple)", "lat": 12.371, "lon": -1.520, "type": "eei",               "confiance": "probable"},
    {"lieu": "Niamey (exemple)",      "lat": 13.512, "lon":  2.112, "type": "enlevement",        "confiance": "possible"},
    {"lieu": "Lomé (exemple)",        "lat":  6.137, "lon":  1.212, "type": "presence_signalee", "confiance": "non_verifie"},
    {"lieu": "Cotonou (exemple)",     "lat":  6.366, "lon":  2.418, "type": "affrontement_fds",  "confiance": "probable"},
])
demo["color"] = [mx.event_rgba(t, c) for t, c in zip(demo["type"], demo["confiance"])]
demo["type_label"] = demo["type"].map(lambda t: mx.PALETTE["event_types"][t]["label"])
demo["confiance_label"] = demo["confiance"].map(lambda c: mx.PALETTE["confidence"][c]["label"])

col_map, col_side = st.columns([3, 1])

with col_map:
    st.pydeck_chart(pdk.Deck(
        map_style=None,
        initial_view_state=pdk.ViewState(latitude=11.0, longitude=-2.0, zoom=4.3),
        layers=[pdk.Layer(
            "ScatterplotLayer", data=demo, get_position="[lon, lat]",
            get_fill_color="color", get_radius=35000, pickable=True,
            stroked=True, get_line_color=[0, 0, 0, 120], line_width_min_pixels=1,
        )],
        tooltip={"text": "{lieu}\n{type_label}\nConfiance : {confiance_label}"},
    ))
    mx.legend("event_types")

with col_side:
    mx.legend("confidence", vertical=True)
    mx.legend("zones", vertical=True)
    st.markdown("Exemple de badges : " + " ".join(
        mx.confidence_badge(k) for k in mx.PALETTE["confidence"]), unsafe_allow_html=True)

mx.callout("Texte d'exemple pour un point clé de l'analyse.", "key")
mx.callout("Texte d'exemple pour un indicateur à surveiller.", "warning")
mx.callout("Texte d'exemple pour une lacune de renseignement.", "gap")
mx.callout("Texte d'exemple pour les perspectives.", "outlook")
mx.footer(sources="exemple", updated="2026-11-29", classification="Non classifié")
