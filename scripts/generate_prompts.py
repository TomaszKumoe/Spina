"""
Generuje prompty do ComfyUI dla ilustracji anatomicznych.
Flow: Supabase (pojęcia) → Ollama (opis wizualny) → ComfyUI API (kolejka)
"""

import json
import requests
import time

# ── konfiguracja ──────────────────────────────────────────────────────────────
SUPABASE_URL = "https://srxnyexprlymtmorknan.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeG55ZXhwcmx5bXRtb3JrbmFuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYyNDc0MywiZXhwIjoyMDg1MjAwNzQzfQ.568cuklYMpujKXxv9d0lIY2Gs0MIHyr_i5GonAbhjBw"
OLLAMA_URL   = "http://localhost:11434"
OLLAMA_MODEL = "llama3.1:8b"
COMFY_URL    = "http://localhost:8188"

STYLE_PREFIX = "v3ct0r style, 2d flat vector icon, "
STYLE_SUFFIX = ", solid flat color fills, crisp sharp outlines, hard edges, high contrast borders, completely flat no depth, svg style, minimal shapes, no shading, no shadows, pure white background, bold saturated colors, razor sharp lines"
NEGATIVE     = "(3d:2.0), realistic, photo, render, shading, soft shading, highlights, specular, depth, shadows, gradients, blur, blurry, soft edges, fuzzy, out of focus, embossed, pastel wash, watercolor, sketch, hand drawn, complex background, text, labels"

# Ręczny słownik PL→EN - Ollama 8B robi za dużo błędów w medycznej terminologii
PL_TO_EN = {
    "Cewka moczowa":  "Urethra",
    "Chrząstka":      "Cartilage",
    "Czaszka":        "Skull",
    "Erytrocyty":     "Red Blood Cells",
    "Jelito cienkie": "Small Intestine",
    "Jelito grube":   "Large Intestine",
    "Kapilary":       "Capillaries",
    "Kość udowa":     "Femur",
    "Krew":           "Blood",
    "Kręgosłup":      "Spine",
    "Miednica":       "Pelvis",
    "Moczowody":      "Ureters",
    "Nefron":         "Nephron",
    "Nerki":          "Kidneys",
    "Osocze":         "Blood Plasma",
    "Przełyk":        "Esophagus",
    "Pęcherz moczowy":"Urinary Bladder",
    "Rzepka":         "Patella",
    "Serce":          "Heart",
    "Stawy":          "Joints",
    "Trzustka":       "Pancreas",
    "Tętnica nerkowa":"Renal Artery",
    "Tętnice":        "Arteries",
    "Usta":           "Mouth",
    "Wątroba":        "Liver",
    "Ślinianki":      "Salivary Glands",
    "Żebra":          "Ribs",
    "Żołądek":        "Stomach",
    "Żyły":           "Veins",
}

SYSTEM_PROMPT = """You are an expert at writing image generation prompts for anatomical medical illustrations.

You will be given an English anatomical term. Respond with a JSON object containing:
- "view": "front" or "side" (which view best shows this structure visually as a flat icon)
- "shape_desc": 2-3 words describing the visual SHAPE only (e.g. "hollow muscular tube", "bean shaped organ", "dome curved sac")
- "color": main anatomical color in English (e.g. "deep red", "pale pink", "yellow-brown", "dark purple")
- "key_features": one short distinctive visual feature (e.g. "two symmetric lobes", "vertical tube with rings", "curved J-shape")
- "avoid": one thing the image must NOT look like, to prevent confusion (e.g. "not lungs", "not kidney", "not a heart")

Respond ONLY with valid JSON, no explanation."""

# ── funkcje ───────────────────────────────────────────────────────────────────

def get_concepts():
    """Pobiera unikalne pojęcia z Supabase."""
    resp = requests.get(
        f"{SUPABASE_URL}/rest/v1/lessons_v2?select=concepts",
        headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}"}
    )
    concepts = set()
    for row in resp.json():
        if row.get("concepts"):
            for c in row["concepts"].split(","):
                concepts.add(c.strip())
    return sorted(concepts)


def ask_ollama(concept: str) -> dict:
    """Pyta Ollama o opis wizualny pojęcia. Zwraca dict lub None."""
    en_name = PL_TO_EN.get(concept, concept)
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user",   "content": f"Anatomical term: {en_name}"}
        ],
        "stream": False,
        "format": "json"
    }
    try:
        resp = requests.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=60)
        content = resp.json()["message"]["content"]
        return json.loads(content)
    except Exception as e:
        print(f"  [OLLAMA ERROR] {concept}: {e}")
        return None


def build_comfy_prompt(concept: str, info: dict) -> tuple[str, str]:
    """Buduje positive i negative prompt dla ComfyUI."""
    shape    = info.get("shape_desc", "")
    color    = info.get("color", "")
    features = info.get("key_features", "")
    en_name  = info.get("en_name", concept)
    view     = info.get("view", "front")
    avoid    = info.get("avoid", "")

    positive = (
        f"{STYLE_PREFIX}"
        f"{en_name}, {shape}, {view} view, {features}, {color} color"
        f"{STYLE_SUFFIX}"
    )

    negative = NEGATIVE
    if avoid:
        negative = f"{avoid}, {negative}"

    return positive, negative


def queue_to_comfy(concept: str, positive: str, negative: str, workflow_template: dict) -> str:
    """Wysyła prompt do kolejki ComfyUI. Zwraca prompt_id."""
    workflow = json.loads(json.dumps(workflow_template))  # deep copy

    # Wpisz prompty do nodów
    for node_id, node in workflow.items():
        if node.get("class_type") == "CLIPTextEncode":
            meta_title = node.get("_meta", {}).get("title", "")
            if "Prompt" in meta_title and "positive" in meta_title.lower():
                node["inputs"]["text"] = positive
            elif node["inputs"].get("text", "").startswith("(3d"):
                node["inputs"]["text"] = negative

    payload = {
        "prompt": workflow,
        "client_id": "generate_prompts_script"
    }
    resp = requests.post(f"{COMFY_URL}/prompt", json=payload)
    return resp.json().get("prompt_id", "?")


def get_comfy_workflow() -> dict:
    """Pobiera aktualny workflow z ComfyUI w formacie API."""
    resp = requests.get(f"{COMFY_URL}/object_info")
    # Zamiast tego użyjemy zapisanego promptu z ostatniej generacji
    # Pobieram z historii
    hist = requests.get(f"{COMFY_URL}/history?max_items=1").json()
    if hist:
        last_id = list(hist.keys())[0]
        return hist[last_id]["prompt"][1]  # [1] = prompt nodes dict
    return {}


# ── main ──────────────────────────────────────────────────────────────────────

def main(dry_run: bool = True):
    """
    dry_run=True  → tylko generuje i drukuje prompty, nie wysyła do ComfyUI
    dry_run=False → wysyła do kolejki ComfyUI
    """
    print("Pobieram pojęcia z Supabase...")
    concepts = get_concepts()
    print(f"Znaleziono {len(concepts)} pojęć: {', '.join(concepts)}\n")

    if not dry_run:
        print("Pobieram workflow z ComfyUI...")
        workflow = get_comfy_workflow()
        if not workflow:
            print("BŁĄD: Nie można pobrać workflow z ComfyUI. Uruchom dry_run=True najpierw.")
            return

    results = []

    for i, concept in enumerate(concepts, 1):
        print(f"[{i}/{len(concepts)}] {concept}")

        info = ask_ollama(concept)
        if not info:
            print(f"  Pomiń - brak odpowiedzi Ollama")
            continue

        positive, negative = build_comfy_prompt(concept, info)

        print(f"  EN: {info.get('en_name')} | view: {info.get('view')} | shape: {info.get('shape_desc')}")
        print(f"  PROMPT: {positive[:100]}...")

        result = {
            "concept": concept,
            "info": info,
            "positive": positive,
            "negative": negative,
        }

        if not dry_run:
            prompt_id = queue_to_comfy(concept, positive, negative, workflow)
            result["prompt_id"] = prompt_id
            print(f"  → Wysłano do ComfyUI: {prompt_id}")
            time.sleep(2)  # nie zalewaj kolejki

        results.append(result)
        print()

    # Zapisz wyniki
    output_file = "generated_prompts.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"\nZapisano {len(results)} promptów do {output_file}")

    return results


if __name__ == "__main__":
    import sys
    dry = "--send" not in sys.argv  # domyślnie dry run, --send żeby wysłać do ComfyUI
    if not dry:
        print("TRYB: wysyłanie do ComfyUI")
    else:
        print("TRYB: dry run (tylko podgląd promptów)")
        print("Użyj --send żeby wysłać do kolejki ComfyUI\n")
    main(dry_run=dry)
