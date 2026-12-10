"""Turn brand/tokens.json into a Power BI report theme (theme.json).

Usage: python powerbi/theme_from_tokens.py brand/tokens.json [theme.json]
Import in Power BI Desktop: View > Themes > Browse for themes.
"""
import json
import sys
from pathlib import Path


def build_theme(t: dict) -> dict:
    c, font = t["color"], t["font"]["family"].split(",")[0].strip()
    text = {"fontFace": font, "color": c["text"]}
    return {
        "name": t.get("name", "Brand theme"),
        "dataColors": c["chart"],
        "background": c["surface"],
        "foreground": c["text"],
        "tableAccent": c["primary"],
        "good": c["positive"],
        "bad": c["negative"],
        "neutral": c["muted"],
        "textClasses": {
            "title": {**text, "fontSize": 14},
            "header": {**text, "fontSize": 12},
            "label": {**text, "fontSize": 10},
            "callout": {**text, "fontSize": 28},
        },
        "visualStyles": {"*": {"*": {
            "background": [{"color": {"solid": {"color": c["surface"]}}, "transparency": 0}],
            "border": [{"show": True, "color": {"solid": {"color": c["border"]}}, "radius": t.get("radius", 8)}],
        }}},
    }


if __name__ == "__main__":
    src = Path(sys.argv[1] if len(sys.argv) > 1 else "brand/tokens.json")
    out = Path(sys.argv[2] if len(sys.argv) > 2 else "theme.json")
    out.write_text(json.dumps(build_theme(json.loads(src.read_text())), indent=2))
    print(f"Wrote {out}")
