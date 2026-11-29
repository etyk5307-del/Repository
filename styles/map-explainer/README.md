# map-explainer

Kit de style pour des cartes explicatives dans une application Streamlit :
couleurs par type d'événement, opacité selon le niveau de confiance, légendes,
encadrés analytiques et pied de carte (sources, mise à jour, classification).

Les couleurs suivent une base Okabe-Ito, lisible en cas de daltonisme, et les
composants restent lisibles en thème clair comme en thème sombre.

## Contenu

| Fichier | Rôle |
|---|---|
| `palette.json` | Libellés et couleurs : types d'événements, niveaux de confiance, zones. À modifier ici. |
| `map_explainer.css` | Feuille de style des composants (`.mx-*`). |
| `map_explainer.py` | Fonctions Streamlit qui chargent la palette et la CSS. |
| `demo.py` | Page de démonstration avec des points fictifs. |

## Lancer la démo

```bash
pip install -r requirements.txt
streamlit run styles/map-explainer/demo.py
```

Les points de la démo sont **fictifs** et placés sur des capitales pour
illustrer le rendu. Le fond de carte (tuiles Carto) demande un accès Internet.

## Utilisation dans une application

```python
import sys
sys.path.append("styles/map-explainer")   # le tiret empêche un import direct
import map_explainer as mx

mx.inject_css()
mx.header("Incidents sécuritaires", "Période : …", "Zone : …")

# df doit contenir lat, lon, type (clé de palette.json) et, si possible, confiance
df["color"] = [mx.event_rgba(t, c) for t, c in zip(df["type"], df["confiance"])]
# … couche pydeck avec get_fill_color="color" …

mx.legend("event_types")          # ou "confidence", "zones"
mx.callout("…", kind="warning")   # "key", "warning", "gap", "outlook"
mx.footer(sources="…", updated="…", classification="…")
```

### Clés disponibles

- **Types d'événements** : `attaque_armee`, `eei`, `enlevement`,
  `violence_civils`, `affrontement_fds`, `presence_signalee`, `manifestation`,
  `autre`. Une clé inconnue retombe sur `autre`.
- **Confiance** : `confirme`, `probable`, `possible`, `non_verifie`.
  Plus la confiance est faible, plus le point est pâle.
- **Zones** (polygones) : `influence_forte`, `influence_moderee`,
  `zone_contestee`, `zone_surveillance`, via `mx.zone_rgba(...)`.

Pour ajouter une catégorie, ajoutez une entrée à `palette.json` : les légendes
et les fonctions la prennent en compte sans toucher au code.
