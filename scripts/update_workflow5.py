import json, requests

N8N_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YmVjZDQ0Mi1hYWYxLTQxN2YtOGFkZi1jNDE3YzZmNjU2ZTkiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiMDE1Njk0NTAtZDYwYi00MTllLTljYTEtZmVkYTIyZDM2MDA1IiwiaWF0IjoxNzc1OTEwNzE0LCJleHAiOjE3Nzg0NzIwMDB9.vgm5oVkrVNeVW-NsciSdsAr1X7ebeopTRy7_X6-z8W0"
HEADERS = {"X-N8N-API-KEY": N8N_KEY, "Content-Type": "application/json"}
WF_ID = "gWpRPmRqNwMzWp6m"

PL_TO_EN = {
    "Cewka moczowa":"Urethra","Chrząstka":"Cartilage","Czaszka":"Skull",
    "Erytrocyty":"Red Blood Cells","Jelito cienkie":"Small Intestine",
    "Jelito grube":"Large Intestine","Kapilary":"Capillaries","Kość udowa":"Femur",
    "Krew":"Blood","Kręgosłup":"Spine","Miednica":"Pelvis","Moczowody":"Ureters",
    "Nefron":"Nephron","Nerki":"Kidneys","Osocze":"Blood Plasma",
    "Przełyk":"Esophagus","Pęcherz moczowy":"Urinary Bladder","Rzepka":"Patella",
    "Serce":"Heart","Stawy":"Joints","Trzustka":"Pancreas",
    "Tętnica nerkowa":"Renal Artery","Tętnice":"Arteries","Usta":"Mouth",
    "Wątroba":"Liver","Ślinianki":"Salivary Glands","Żebra":"Ribs",
    "Żołądek":"Stomach","Żyły":"Veins"
}

SYSTEM_PROMPT = """You are an expert prompt engineer for ComfyUI image generation. Your job is to create precise, detailed prompts for generating anatomical flat vector icons used in a Polish medical education app for children and students.

The image generation model uses a LoRA called "simplevectorflux" with trigger word "v3ct0r". This LoRA produces crisp, flat, svg-style vector icons with bold colors and sharp edges. Every prompt MUST use this trigger word.

Given an English anatomical term, return ONLY valid JSON in this exact format:
{
  "positive": "...",
  "negative": "...",
  "view": "front" or "side"
}

=== RULES FOR POSITIVE PROMPT ===

Structure (always in this order):
1. Start with: "v3ct0r style, 2d flat vector icon,"
2. Name of the anatomical structure in English
3. Precise geometric shape description (e.g. "hollow J-shaped muscular sac", "biconcave disc", "branching tree of tubes")
4. View: "front view" or "side view" — choose whichever makes the organ most RECOGNIZABLE as an icon
5. Most distinctive visual feature (e.g. "four chambers visible", "stacked ring-shaped vertebrae", "two symmetric lobes")
6. Dominant color (anatomically accurate, vivid and saturated — e.g. "deep crimson red", "pale salmon pink", "dark brown")
7. End ALWAYS with: "solid flat color fills, crisp sharp outlines, hard edges, completely flat no depth, svg style, minimal geometric shapes, no shading, no shadows, pure white background, bold saturated colors, razor sharp lines"

=== RULES FOR NEGATIVE PROMPT ===

Always include: "(3d:2.0), realistic, photo, render, shading, soft shading, highlights, specular, depth, shadows, gradients, blur, blurry, soft edges, fuzzy, watercolor, sketch, hand drawn, complex background, text, labels, annotations"

Then add specific confusion-avoiders for that organ (what it must NOT look like).

=== ORGAN-SPECIFIC RULES ===

- Heart: front view, show all 4 chambers, two atria on top two ventricles below, deep red, avoid: valentine heart shape
- Lungs: front view, two lobes with bronchial tree, pale pink, avoid: heart shape
- Kidneys: front view, bean shape, two organs side by side, dark red-brown, avoid: single organ
- Liver: front view, large wedge shape with right lobe bigger, dark brown-red, avoid: kidney shape
- Stomach: front view, J-shaped hollow sac, pink-red, avoid: intestine loops
- Small Intestine: front view, tightly coiled loops filling square area, pale pink, avoid: large intestine haustrations
- Large Intestine: front view, square frame shape around edges, dark pink, show haustrations (pouches), avoid: small intestine coils
- Esophagus: front view, single straight vertical muscular tube, no branching, pink-red, avoid: trachea two tubes lungs
- Spine: side view, S-curve of stacked vertebrae, each vertebra disc-shaped with hole, beige-white, avoid: ribcage straight line
- Skull: front view, rounded cranium with eye sockets and nasal cavity visible, white-cream, avoid: full skeleton
- Ribs: front view, symmetric curved rib cage, white bones, avoid: single bone
- Femur: front view, single long bone with rounded head at top and two condyles at bottom, white-beige, avoid: multiple bones
- Patella: front view, flat oval-shaped kneecap bone, white, avoid: full knee joint
- Pelvis: front view, butterfly or basin shape, two iliac wings, white, avoid: spine femur
- Joints: side view, two bone ends meeting with cartilage between, show synovial space, white with blue cartilage, avoid: full skeleton
- Cartilage: close-up cross-section, smooth blue-white rubbery layer, avoid: bone full joint
- Blood: multiple biconcave red discs floating, no organ shown, bright red, avoid: single cell heart
- Red Blood Cells: multiple biconcave disc shapes from side view, bright red, avoid: organ tissue
- Blood Plasma: abstract liquid form, amber-yellow fluid with floating particles, avoid: organ blood cells
- Capillaries: front view, network of tiny branching tubes, bright red, avoid: large vessels heart
- Arteries: front view, thick-walled tube with cross-section showing three layers, bright red, avoid: heart veins
- Veins: front view, thin-walled tube with valves visible inside, dark blue-purple, avoid: arteries heart
- Renal Artery: front view, single thick curved red tube branching into kidney, bright red, avoid: full kidney ureter
- Ureters: front view, two parallel tubes running vertically, connecting kidney to bladder, pink, avoid: urethra single tube
- Urethra: front view, single short narrow tube, pink, avoid: ureter two tubes bladder
- Urinary Bladder: front view, round hollow sac shape, pale yellow, avoid: stomach kidney
- Nephron: schematic side view, glomerulus (round ball) + tubule U-shape + collecting duct, dark red and blue, avoid: full kidney
- Pancreas: front view, elongated leaf shape, bumpy surface, pale yellow, avoid: stomach liver
- Salivary Glands: front view, three pairs of small oval glands around jaw outline, pink-red, avoid: thyroid single gland
- Mouth: front view, open mouth showing teeth tongue and lips, pink lips red tongue white teeth, avoid: nose throat
"""

# Code: pick ONE concept not yet processed
PICK_CODE = """const PL_TO_EN = """ + json.dumps(PL_TO_EN, ensure_ascii=False) + """;

const done = new Set($input.all().map(r => r.json.concept_pl).filter(Boolean));

for (const [pl, en] of Object.entries(PL_TO_EN)) {
  if (!done.has(pl)) {
    return [{ json: { concept_pl: pl, concept_en: en, chatInput: en } }];
  }
}

return [];
"""

# Code: parse Gemini output + build ComfyUI request
PARSE_AND_SUBMIT_CODE = """
const concept_pl = $('Code: Pick one').item.json.concept_pl;
const concept_en = $('Code: Pick one').item.json.concept_en;

let parsed = {};
try {
  const raw = $json.text || $json.output || '';
  const match = raw.match(/\\{[\\s\\S]*\\}/);
  parsed = JSON.parse(match ? match[0] : raw);
} catch(e) {}

const positive = parsed.positive || '';
const negative = parsed.negative || '(3d:2.0), realistic, photo, render, blur, complex background';
const view     = parsed.view || 'front';
const safe     = concept_pl.replace(/[^a-zA-Z0-9]/g,'_').replace(/_+/g,'_').replace(/^_|_$/g,'');

const comfyResp = await $helpers.httpRequest({
  method: 'POST',
  url: 'http://localhost:8188/prompt',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    prompt: {
      "1":  {class_type:"UnetLoaderGGUF",     inputs:{unet_name:"flux1-dev-Q5_K_S.gguf"}},
      "2":  {class_type:"DualCLIPLoader",     inputs:{clip_name1:"clip_l.safetensors",clip_name2:"t5xxl_fp8_e4m3fn.safetensors",type:"flux",device:"default"}},
      "4":  {class_type:"VAELoader",          inputs:{vae_name:"ae.safetensors"}},
      "6":  {class_type:"EmptySD3LatentImage",inputs:{width:1024,height:1024,batch_size:1}},
      "21": {class_type:"CLIPTextEncode",     inputs:{clip:["2",0],text:positive}},
      "29": {class_type:"CLIPTextEncode",     inputs:{clip:["2",0],text:negative}},
      "43": {class_type:"LoraLoaderModelOnly",inputs:{model:["1",0],lora_name:"Simple_Vector_Flux_v2_renderartist.safetensors",strength_model:1.0}},
      "20": {class_type:"KSampler",           inputs:{model:["43",0],positive:["21",0],negative:["29",0],latent_image:["6",0],seed:Math.floor(Math.random()*999999999999),steps:28,cfg:1,sampler_name:"euler_ancestral",scheduler:"beta",denoise:1.0}},
      "8":  {class_type:"VAEDecode",          inputs:{samples:["20",0],vae:["4",0]}},
      "9":  {class_type:"SaveImage",          inputs:{images:["8",0],filename_prefix:safe}}
    },
    client_id: "n8n_auto"
  })
});

return { json: { concept_pl, concept_en, safe, positive, negative, view, prompt_id: comfyResp.prompt_id } };
"""

workflow = {
    "name": "My workflow 5",
    "nodes": [
        {
            "id": "node-schedule",
            "name": "Schedule Trigger",
            "type": "n8n-nodes-base.scheduleTrigger",
            "position": [0, 300],
            "parameters": {
                "rule": {"interval": [{"field": "minutes", "minutesInterval": 2}]}
            }
        },
        {
            "id": "node-supabase-done",
            "name": "Supabase: Get done",
            "type": "n8n-nodes-base.supabase",
            "position": [220, 300],
            "parameters": {
                "operation": "getAll",
                "tableId": "illustration_prompts",
                "returnAll": True
            },
            "credentials": {"supabaseApi": {"id": "xNF441Xa7T4sbqf7", "name": "Supabase account 2"}}
        },
        {
            "id": "node-pick",
            "name": "Code: Pick one",
            "type": "n8n-nodes-base.code",
            "position": [440, 300],
            "parameters": {"jsCode": PICK_CODE}
        },
        {
            "id": "node-llm",
            "name": "Basic LLM Chain",
            "type": "@n8n/n8n-nodes-langchain.chainLlm",
            "position": [660, 300],
            "typeVersion": 1.4,
            "parameters": {
                "prompt": {
                    "values": {
                        "string": [{"role": "system", "message": SYSTEM_PROMPT}]
                    }
                }
            }
        },
        {
            "id": "node-gemini",
            "name": "Google Gemini Chat Model",
            "type": "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
            "position": [660, 500],
            "typeVersion": 1,
            "parameters": {"options": {}},
            "credentials": {"googlePalmApi": {"id": "h338C8f6ix9MJcQm", "name": "Google Gemini(PaLM) Api account"}}
        },
        {
            "id": "node-parse",
            "name": "Code: Parse + ComfyUI",
            "type": "n8n-nodes-base.code",
            "position": [880, 300],
            "parameters": {"jsCode": PARSE_AND_SUBMIT_CODE}
        },
        {
            "id": "node-supabase-save",
            "name": "Supabase: Save prompt",
            "type": "n8n-nodes-base.supabase",
            "position": [1100, 300],
            "parameters": {
                "operation": "upsert",
                "tableId": "illustration_prompts",
                "fieldsUi": {
                    "fieldValues": [
                        {"fieldId": "concept_pl", "fieldValue": "={{ $json.concept_pl }}"},
                        {"fieldId": "concept_en", "fieldValue": "={{ $json.concept_en }}"},
                        {"fieldId": "positive",   "fieldValue": "={{ $json.positive }}"},
                        {"fieldId": "negative",   "fieldValue": "={{ $json.negative }}"},
                        {"fieldId": "view",       "fieldValue": "={{ $json.view }}"}
                    ]
                }
            },
            "credentials": {"supabaseApi": {"id": "xNF441Xa7T4sbqf7", "name": "Supabase account 2"}}
        }
    ],
    "connections": {
        "Schedule Trigger":         {"main": [[{"node": "Supabase: Get done",    "type": "main", "index": 0}]]},
        "Supabase: Get done":       {"main": [[{"node": "Code: Pick one",        "type": "main", "index": 0}]]},
        "Code: Pick one":           {"main": [[{"node": "Basic LLM Chain",       "type": "main", "index": 0}]]},
        "Basic LLM Chain":          {"main": [[{"node": "Code: Parse + ComfyUI", "type": "main", "index": 0}]]},
        "Code: Parse + ComfyUI":    {"main": [[{"node": "Supabase: Save prompt", "type": "main", "index": 0}]]},
        "Google Gemini Chat Model": {"ai_languageModel": [[{"node": "Basic LLM Chain", "type": "ai_languageModel", "index": 0}]]}
    },
    "settings": {"executionOrder": "v1"}
}

resp = requests.put(
    f"http://localhost:5678/api/v1/workflows/{WF_ID}",
    headers=HEADERS,
    json=workflow
)
print("Status:", resp.status_code)
print("OK" if resp.status_code == 200 else resp.text[:500])
