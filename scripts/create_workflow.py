import json, requests

N8N_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YmVjZDQ0Mi1hYWYxLTQxN2YtOGFkZi1jNDE3YzZmNjU2ZTkiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiMDE1Njk0NTAtZDYwYi00MTllLTljYTEtZmVkYTIyZDM2MDA1IiwiaWF0IjoxNzc1OTEwNzE0LCJleHAiOjE3Nzg0NzIwMDB9.vgm5oVkrVNeVW-NsciSdsAr1X7ebeopTRy7_X6-z8W0"
HEADERS = {"X-N8N-API-KEY": N8N_KEY, "Content-Type": "application/json"}

PL_TO_EN = {
    "Cewka moczowa": "Urethra", "Chrząstka": "Cartilage", "Czaszka": "Skull",
    "Erytrocyty": "Red Blood Cells", "Jelito cienkie": "Small Intestine",
    "Jelito grube": "Large Intestine", "Kapilary": "Capillaries", "Kość udowa": "Femur",
    "Krew": "Blood", "Kręgosłup": "Spine", "Miednica": "Pelvis", "Moczowody": "Ureters",
    "Nefron": "Nephron", "Nerki": "Kidneys", "Osocze": "Blood Plasma",
    "Przełyk": "Esophagus", "Pęcherz moczowy": "Urinary Bladder", "Rzepka": "Patella",
    "Serce": "Heart", "Stawy": "Joints", "Trzustka": "Pancreas",
    "Tętnica nerkowa": "Renal Artery", "Tętnice": "Arteries", "Usta": "Mouth",
    "Wątroba": "Liver", "Ślinianki": "Salivary Glands", "Żebra": "Ribs",
    "Żołądek": "Stomach", "Żyły": "Veins"
}

OLLAMA_SYSTEM = (
    "You write image generation prompts for anatomical flat vector icons. "
    "Given an English anatomical term, return ONLY valid JSON with: "
    "view (front or side), shape_desc (2-3 words), color (English), "
    "key_features (one feature), avoid (what NOT to draw). JSON only."
)

# Code node - builds prompt from Ollama output and submits to ComfyUI
SUBMIT_CODE = r"""
const PL_TO_EN = """ + json.dumps(PL_TO_EN, ensure_ascii=False) + r""";

const concept = $('Supabase: Get pending').item.json.concept;
const enName  = PL_TO_EN[concept] || concept;

let ollama = {};
try { ollama = JSON.parse($('Ollama: Visual desc').item.json.message.content); } catch(e) {}

const view     = ollama.view        || 'front';
const shape    = ollama.shape_desc  || '';
const color    = ollama.color       || '';
const features = ollama.key_features|| '';
const avoid    = ollama.avoid       || '';

const positive = [
  'v3ct0r style, 2d flat vector icon',
  enName, shape, view + ' view', features, color + ' color',
  'solid flat color fills, crisp sharp outlines, hard edges, high contrast borders',
  'completely flat no depth, svg style, minimal shapes',
  'no shading, no shadows, pure white background, bold saturated colors, razor sharp lines'
].filter(Boolean).join(', ');

const negative = [
  avoid,
  '(3d:2.0), realistic, photo, render, shading, soft shading, highlights, specular',
  'depth, shadows, gradients, blur, blurry, soft edges, fuzzy, out of focus',
  'embossed, pastel wash, watercolor, sketch, complex background, text, labels'
].filter(Boolean).join(', ');

const safe = concept.replace(/[^a-zA-Z0-9]/g,'_').replace(/_+/g,'_').replace(/^_|_$/g,'');

const comfyResp = await $helpers.httpRequest({
  method: 'POST',
  url: 'http://localhost:8188/prompt',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    prompt: {
      "1":  {class_type:"UnetLoaderGGUF",    inputs:{unet_name:"flux1-dev-Q5_K_S.gguf"}},
      "2":  {class_type:"DualCLIPLoader",    inputs:{clip_name1:"clip_l.safetensors",clip_name2:"t5xxl_fp8_e4m3fn.safetensors",type:"flux",device:"default"}},
      "4":  {class_type:"VAELoader",         inputs:{vae_name:"ae.safetensors"}},
      "6":  {class_type:"EmptySD3LatentImage",inputs:{width:1024,height:1024,batch_size:1}},
      "21": {class_type:"CLIPTextEncode",    inputs:{clip:["2",0],text:positive}},
      "29": {class_type:"CLIPTextEncode",    inputs:{clip:["2",0],text:negative}},
      "43": {class_type:"LoraLoaderModelOnly",inputs:{model:["1",0],lora_name:"Simple_Vector_Flux_v2_renderartist.safetensors",strength_model:1.0}},
      "20": {class_type:"KSampler",          inputs:{model:["43",0],positive:["21",0],negative:["29",0],latent_image:["6",0],seed:Math.floor(Math.random()*999999999999),steps:28,cfg:1,sampler_name:"euler_ancestral",scheduler:"beta",denoise:1.0}},
      "8":  {class_type:"VAEDecode",         inputs:{samples:["20",0],vae:["4",0]}},
      "9":  {class_type:"SaveImage",         inputs:{images:["8",0],filename_prefix:"ComfyUI"}}
    },
    client_id: "n8n_illustrations"
  })
});

return { json: { concept, enName, safe, positive, negative, prompt_id: comfyResp.prompt_id } };
"""

CHECK_CODE = """
const ctx = $('Code: Submit').item.json;
const hist = $json;
const pid = ctx.prompt_id;
if(!hist[pid]||!hist[pid].outputs) return {json:{...ctx,done:false}};
let fn=null;
for(const o of Object.values(hist[pid].outputs)){if(o.images){fn=o.images[0].filename;break;}}
return {json:{...ctx,done:!!fn,filename:fn}};
"""

FINISH_CODE = """
const ctx = $json;
const fs = require('fs');
const src = 'C:/fabryka_ai/output/' + ctx.filename;
const dst = 'C:/Users/tomas/spina/illustrations/' + ctx.safe + '.png';
if(!fs.existsSync(src)) throw new Error('Source not found: ' + src);
fs.copyFileSync(src, dst);
return {json:{...ctx, saved_to: dst}};
"""

ollama_body = json.dumps({
    "model": "llama3.1:8b",
    "stream": False,
    "format": "json",
    "messages": [
        {"role": "system", "content": OLLAMA_SYSTEM},
        {"role": "user",   "content": "={{ (" + json.dumps(PL_TO_EN, ensure_ascii=False) + ")[$('Supabase: Get pending').item.json.concept] || $('Supabase: Get pending').item.json.concept }}"}
    ]
}, ensure_ascii=False)

workflow = {
    "name": "illustrations_v2",
    "nodes": [
        {
            "id": "node-trigger", "name": "Manual Trigger",
            "type": "n8n-nodes-base.manualTrigger",
            "position": [0, 300], "parameters": {}
        },
        {
            "id": "node-supabase", "name": "Supabase: Get pending",
            "type": "n8n-nodes-base.supabase",
            "position": [220, 300],
            "parameters": {
                "operation": "getAll", "tableId": "lessons_v2",
                "returnAll": False, "limit": 1
            },
            "credentials": {"supabaseApi": {"id": "supabase", "name": "Supabase"}}
        },
        {
            "id": "node-ollama", "name": "Ollama: Visual desc",
            "type": "n8n-nodes-base.httpRequest",
            "position": [440, 300],
            "parameters": {
                "method": "POST",
                "url": "http://localhost:11434/api/chat",
                "sendBody": True,
                "specifyBody": "string",
                "body": "=" + ollama_body,
                "options": {},
                "headerParameters": {"parameters": [{"name": "Content-Type", "value": "application/json"}]}
            }
        },
        {
            "id": "node-submit", "name": "Code: Submit",
            "type": "n8n-nodes-base.code",
            "position": [660, 300],
            "parameters": {"jsCode": SUBMIT_CODE}
        },
        {
            "id": "node-wait", "name": "Wait: 90s",
            "type": "n8n-nodes-base.wait",
            "position": [880, 300],
            "parameters": {"amount": 90, "unit": "seconds"}
        },
        {
            "id": "node-history", "name": "HTTP: History",
            "type": "n8n-nodes-base.httpRequest",
            "position": [1100, 300],
            "parameters": {
                "method": "GET",
                "url": "=http://localhost:8188/history/{{ $('Code: Submit').item.json.prompt_id }}"
            }
        },
        {
            "id": "node-check", "name": "Code: Check done",
            "type": "n8n-nodes-base.code",
            "position": [1320, 300],
            "parameters": {"jsCode": CHECK_CODE}
        },
        {
            "id": "node-if", "name": "IF: Done?",
            "type": "n8n-nodes-base.if",
            "position": [1540, 300],
            "parameters": {
                "conditions": {"boolean": [{"value1": "={{ $json.done }}", "value2": True}]}
            }
        },
        {
            "id": "node-finish", "name": "Code: Finish",
            "type": "n8n-nodes-base.code",
            "position": [1760, 200],
            "parameters": {"jsCode": FINISH_CODE}
        }
    ],
    "connections": {
        "Manual Trigger":           {"main": [[{"node": "Supabase: Get pending", "type": "main", "index": 0}]]},
        "Supabase: Get pending":    {"main": [[{"node": "Ollama: Visual desc",   "type": "main", "index": 0}]]},
        "Ollama: Visual desc":      {"main": [[{"node": "Code: Submit",          "type": "main", "index": 0}]]},
        "Code: Submit":             {"main": [[{"node": "Wait: 90s",             "type": "main", "index": 0}]]},
        "Wait: 90s":                {"main": [[{"node": "HTTP: History",         "type": "main", "index": 0}]]},
        "HTTP: History":            {"main": [[{"node": "Code: Check done",      "type": "main", "index": 0}]]},
        "Code: Check done":         {"main": [[{"node": "IF: Done?",             "type": "main", "index": 0}]]},
        "IF: Done?":                {"main": [
            [{"node": "Code: Finish", "type": "main", "index": 0}],
            [{"node": "Wait: 90s",    "type": "main", "index": 0}]
        ]}
    },
    "settings": {"executionOrder": "v1"}
}

resp = requests.post(
    "http://localhost:5678/api/v1/workflows",
    headers=HEADERS,
    json=workflow
)
result = resp.json()
print("Status:", resp.status_code)
print("ID:", result.get("id"))
print("Name:", result.get("name"))
if resp.status_code >= 400:
    print("Error:", json.dumps(result, indent=2)[:1000])
