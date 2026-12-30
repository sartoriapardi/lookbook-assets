"""Prueba de conexión con la API de imágenes de Google (Nano Banana). No imprime la llave."""
import base64, json, os, sys, urllib.request, urllib.error, datetime

KEY = os.environ.get("GEMINI_API_KEY", "")
OUT = "renders/_prueba"
BASE = "https://generativelanguage.googleapis.com/v1beta"
estado = {"fecha": datetime.datetime.utcnow().isoformat(timespec="seconds") + "Z", "llave": bool(KEY)}

def llamar(url, cuerpo=None):
    req = urllib.request.Request(url, data=json.dumps(cuerpo).encode() if cuerpo else None,
                                 headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        try: return e.code, json.loads(e.read())
        except Exception: return e.code, {}

def guardar():
    os.makedirs(OUT, exist_ok=True)
    json.dump(estado, open(OUT + "/estado.json", "w"), indent=1, ensure_ascii=False)

if not KEY:
    estado["error"] = "El secreto GEMINI_API_KEY no existe en este repositorio"
    guardar(); sys.exit(0)

cod, modelos = llamar(BASE + "/models?pageSize=200")
nombres = [m["name"].split("/")[-1] for m in modelos.get("models", [])]
imagen = [n for n in nombres if "image" in n]
estado["modelos_de_imagen"] = imagen
if cod != 200:
    estado["error"] = "La llave no fue aceptada (%s): %s" % (cod, (modelos.get("error") or {}).get("message", "")[:300])
    guardar(); sys.exit(0)

orden = ["gemini-3-pro-image", "gemini-3-pro-image-preview", "gemini-3.1-flash-image", "gemini-3.1-flash-image-preview"]
elegidos = [n for n in orden if n in imagen] + [n for n in imagen if n not in orden and "gemini" in n]
PROMPT = ("Flat technical fashion illustration of a men's single-breasted two-button tailored jacket with notch lapels, "
          "front view, garment only, no body, no hanger, soft grey airbrush shading, fine pencil outline, pure white background, no text.")
estado["intentos"] = []
for modelo in elegidos[:3]:
    for tam in ("2K", None):
        cfg = {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "3:4"}}
        if tam: cfg["imageConfig"]["imageSize"] = tam
        cod, r = llamar("%s/models/%s:generateContent" % (BASE, modelo), {"contents": [{"parts": [{"text": PROMPT}]}], "generationConfig": cfg})
        intento = {"modelo": modelo, "tamano": tam or "por defecto", "http": cod}
        partes = ((r.get("candidates") or [{}])[0].get("content") or {}).get("parts") or []
        img = next((p["inlineData"] for p in partes if "inlineData" in p), None)
        if img:
            datos = base64.b64decode(img["data"])
            ext = "png" if "png" in img.get("mimeType", "") else "jpg"
            os.makedirs(OUT, exist_ok=True)
            open("%s/prueba.%s" % (OUT, ext), "wb").write(datos)
            intento["ok"] = True; intento["bytes"] = len(datos); intento["archivo"] = "prueba." + ext
            estado["intentos"].append(intento); estado["ok"] = True; estado["modelo"] = modelo; estado["tamano"] = intento["tamano"]
            guardar(); sys.exit(0)
        intento["error"] = (r.get("error") or {}).get("message", "sin imagen en la respuesta")[:300]
        estado["intentos"].append(intento)
estado["ok"] = False
guardar()
