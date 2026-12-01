"""Generate theme art (backgrounds, top/bottom edges and icon frames) with ComfyUI.

Each image's prompt lives in tools/comfy/themes/theme-art.json, keyed by its
file name without the extension:

    "tentacledAbyss": {
        "file": "apps/core/public/backgrounds/themes/tentacled/tentacledAbyss.jpg",
        "workflow": "armor-background",   # a 2:3 background, no cutout
        "aspect": "2:3",
        "seed": 42,
        "description": "...",             # the prompt's "Description:" line
        "palette": "...",                 # the prompt's colour palette line
        "style": "..."                    # optional: sentence added after the rough-sketch style sentence
    }
    "tentacledBottom.9x16": {
        "file": "apps/core/public/backgrounds/themes/tentacled/tentacledBottom.9x16.png",
        "workflow": "background-edge",    # an edge, saved as its transparent cutout
        "edge": "bottom",
        "aspect": "9:16",
        "resolution": "1K",
        "seed": 42,
        "subject": "...",                 # the prompt's "Subject:" line
        "palette": "...",
        "detail": null,                   # MODERATE-detail sentence, or null for the LOW-detail base prompt
        "styleReference": "apps/...",     # optional: paint in the brushwork of this image, usually the theme's background
        "style": "...",                   # optional: sentence added after the LOW-detail style block
        "crop": {"height": 1236},         # optional: keep only the top N pixels of the result; "top": N cuts N pixels off the top
        "backdrop": "green"               # optional: paint on green and key it out locally instead of Recraft
    }

    "tentacledFrame": {
        "file": "apps/core/public/backgrounds/themes/tentacled/tentacledFrame.png",
        "workflow": "icon-frame",         # a square frame for the item icon, saved as its transparent cutout
        "aspect": "1:1",
        "resolution": "1K",
        "seed": 42,
        "subject": "...",                 # same fields as an edge, without "edge" and "crop"
        "palette": "...",
        "detail": null                    # no styleReference: frames use the item icon references
    }

    "infestedSpider": {
        "file": "apps/core/public/backgrounds/themes/infested/infestedSpider.png",
        "workflow": "sprite-sheet",       # four sprites in a 2x2 grid, sliced into infestedSpider1.png..4.png
        "aspect": "1:1",
        "resolution": "1K",
        "seed": 42,
        "subject": "...",                 # one subject, painted four times, seen from above and facing up
        "palette": "...",
        "detail": null,
        "backdrop": "green",              # always: several subjects on one sheet are keyed out locally
        "turn": {"2": 180}                # optional: degrees to turn a sprite (by number) that came out not facing up
    }

styleReference replaces the two item icon references of background-edge with
the given image, keeping rough-brush.jpg as the second reference, so an edge
matches the art it sits on instead of the item icons.

Usage (from the repo root, ComfyUI running on 127.0.0.1:8188):

    python3 tools/comfy/scripts/theme_art.py tentacledBottom.9x16
    python3 tools/comfy/scripts/theme_art.py tentacledBottom.9x16 --seed 7

It overwrites the entry's file, backs up the previous one and keeps the raw
painting in tools/comfy/out/theme-art/. An icon frame is also checked: it
reports how much of the middle the frame covers and writes a 130px preview
over two item icons to tools/comfy/out/previews/<key>.png. An edge is laid over
every background of its family at card size, written to
tools/comfy/out/previews/<key>.jpg, to check that it reads as foreground in
front of each one. Every run spends partner credits (Nano Banana, plus Recraft
for edges).

A sprite sheet is sliced into one PNG per grid cell, trimmed to its subject,
next to the entry's file (infestedSpider.png -> infestedSpider1.png ...), and
previewed at card sizes in tools/comfy/out/previews/<key>.png.

To review a whole family's edges against its backgrounds without a run:

    python3 tools/comfy/scripts/theme_art.py --sheet ivoryDesert
"""

import argparse
import io
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[3]
COMFY_DIR = REPO / "tools/comfy"
OUT = COMFY_DIR / "out"
PROMPTS = COMFY_DIR / "themes/theme-art.json"
COMFY = os.environ.get("COMFY_BIN") or shutil.which("comfy") or str(Path.home() / ".local/share/uv/tools/comfy-mcp/bin/comfy")
SERVER = "http://127.0.0.1:8188"

ROUGH_BRUSH = COMFY_DIR / "styles/rough-brush.jpg"
ICON_REFS = {
    "1": ROUGH_BRUSH,
    "2": COMFY_DIR / "styles/warhammer.jpg",
    "3": COMFY_DIR / "styles/greatsword.jpg",
}
LOW_DETAIL = (
    "Keep detail LOW: big simple shapes and flat planes of colour, blocked in with a few confident strokes. "
    "Suggest surface details such as suckers, scales, cracks or veins with a handful of broken strokes instead of "
    "drawing every one. Edges may be rough and painterly. No polished rendering, no fine linework, no smooth gradients."
)
MODERATE_DETAIL = (
    "Keep detail MODERATE, only a little above a quick sketch: big simple shapes and broad planes of colour, blocked "
    "in with confident strokes, plus a simple light side and shadow side to give the form some volume. {detail} Most "
    "of the surface stays flat, loose brushwork. Edges may be rough and painterly. No polished rendering, no fine "
    "linework, no smooth gradients, no texture covering the whole surface."
)


def read_output(ref: str) -> bytes:
    """Read one output image. comfy-cli reports a local run's outputs as file paths, older versions as /view URLs."""
    if ref.startswith(("http://", "https://")):
        return urllib.request.urlopen(ref).read()
    return Path(ref).read_bytes()


def upload(path: Path) -> str:
    name = "tme_ref_" + path.name
    subprocess.run(
        ["curl", "-sf", "-F", f"image=@{path};filename={name}", "-F", "overwrite=true", f"{SERVER}/upload/image"],
        check=True,
        capture_output=True,
    )
    return name


def replace_line(prompt: str, prefix: str, value: str) -> str:
    lines = prompt.split("\n")
    hits = [i for i, line in enumerate(lines) if line.startswith(prefix)]
    if len(hits) != 1:
        sys.exit(f"Expected exactly one line starting with {prefix!r} in the workflow prompt")
    lines[hits[0]] = f"{prefix} {value}"
    return "\n".join(lines)


def replace_sentence(prompt: str, old: str, new: str) -> str:
    if prompt.count(old) != 1:
        sys.exit("The workflow's style sentences changed; update LOW_DETAIL or BACKGROUND_STYLE in theme_art.py")
    return prompt.replace(old, new)


# The style sentence of armor-background; a background's optional "style" is added after it
BACKGROUND_STYLE = (
    "The art style should be rough concept art sketches without much detail: bold, loose dry-brush strokes, "
    "visible bristle texture, chunky angular brushwork, scattered paint specks."
)


# The colour the workflows paint the subject on, before Recraft cuts it away
WHITE_BACKDROP = "plain, solid pure white"
# A subject that is largely white is painted on green instead and keyed out locally:
# Recraft cuts its white parts away with the white backdrop, and it can't find the
# subject on a green one (it returned an empty image for a frame)
GREEN_BACKDROP = "plain, solid saturated chroma-key green"
# Distance from the backdrop colour (0-441) where a pixel starts to show and becomes opaque
KEY_SOFT_EDGE = (30.0, 80.0)


def replace_backdrop(prompt: str, backdrop: str) -> str:
    if backdrop != "green":
        sys.exit(f"Unknown backdrop {backdrop!r}; the only one is \"green\"")
    if prompt.count(WHITE_BACKDROP) != 1:
        sys.exit("The workflow's Background line changed; update WHITE_BACKDROP in theme_art.py")
    return prompt.replace(WHITE_BACKDROP, GREEN_BACKDROP)


def key_out_green(painted: bytes) -> bytes:
    """Cuts a subject out of the flat green it was painted on, softening its edge and removing the green spill."""
    rgb = np.asarray(Image.open(io.BytesIO(painted)).convert("RGB")).astype(np.float32)
    pixels = rgb.reshape(-1, 3)
    # The backdrop is the most common colour: quantise, pick the biggest bucket, average it
    buckets = (pixels // 16).astype(np.int32)
    codes = buckets[:, 0] * 256 + buckets[:, 1] * 16 + buckets[:, 2]
    backdrop = pixels[codes == np.bincount(codes).argmax()].mean(axis=0)
    if backdrop[1] < backdrop[0] + 60 or backdrop[1] < backdrop[2] + 60:
        sys.exit(f"The painting's backdrop is not green (found RGB {backdrop.round()}); retry with a new seed")

    lo, hi = KEY_SOFT_EDGE
    alpha = np.clip((np.linalg.norm(rgb - backdrop, axis=2) - lo) / (hi - lo), 0, 1)
    red, green, blue = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = np.minimum(green, np.maximum(red, blue))
    rgba = np.dstack([red, green, blue, alpha * 255]).round().astype(np.uint8)
    out = io.BytesIO()
    Image.fromarray(rgba, "RGBA").save(out, format="PNG")
    return out.getvalue()


def edge_workflow(key: str, entry: dict, seed: int) -> dict:
    """A background-edge or icon-frame run; both paint a subject on a flat backdrop (white by default) and cut it out."""
    wf = json.loads((COMFY_DIR / f"workflows/{entry['workflow']}.api.json").read_text())
    if entry.get("styleReference"):
        refs = {"1": REPO / entry["styleReference"], "2": ROUGH_BRUSH}
        del wf["3"]
        del wf["4"]["inputs"]["model.images.image_3"]
    else:
        refs = ICON_REFS
    for node, ref in refs.items():
        wf[node]["inputs"]["image"] = upload(ref)

    prompt = wf["4"]["inputs"]["prompt"]
    if "edge" in entry:
        prompt = replace_line(prompt, "Edge:", entry["edge"])
    prompt = replace_line(prompt, "Subject:", entry["subject"])
    prompt = replace_line(prompt, "Use following color palette:", entry["palette"])
    if entry.get("backdrop"):
        prompt = replace_backdrop(prompt, entry["backdrop"])
    detail = LOW_DETAIL if entry.get("detail") is None else MODERATE_DETAIL.format(detail=entry["detail"])
    if entry.get("style"):
        detail = f"{detail} {entry['style']}"
    prompt = replace_sentence(prompt, LOW_DETAIL, detail)

    wf["4"]["inputs"].update({
        "prompt": prompt,
        "seed": seed,
        "model.aspect_ratio": entry["aspect"],
        "model.resolution": entry["resolution"],
    })
    wf["5"]["inputs"]["filename_prefix"] = f"tme/theme-art/{key}"
    if entry.get("backdrop"):
        # Keyed out locally, so the Recraft cutout and its SaveImage would only spend credits
        del wf["6"], wf["7"]
    else:
        wf["7"]["inputs"]["filename_prefix"] = f"tme/theme-art/{key}_cutout"
    return wf


def background_workflow(key: str, entry: dict, seed: int) -> dict:
    wf = json.loads((COMFY_DIR / "workflows/armor-background.api.json").read_text())
    wf["2"]["inputs"]["image"] = upload(ROUGH_BRUSH)
    prompt = wf["4"]["inputs"]["prompt"]
    prompt = replace_line(prompt, "Description:", entry["description"])
    prompt = replace_line(prompt, "Use following color palette:", entry["palette"])
    if entry.get("style"):
        prompt = replace_sentence(prompt, BACKGROUND_STYLE, f"{BACKGROUND_STYLE} {entry['style']}")
    wf["4"]["inputs"].update({"prompt": prompt, "seed": seed, "model.aspect_ratio": entry["aspect"]})
    wf["5"]["inputs"]["filename_prefix"] = f"tme/theme-art/{key}"
    return wf


def run(wf: dict, key: str) -> dict:
    path = OUT / "workflows" / f"theme-art_{key}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(wf, indent=2))
    # --where local: with a stored API key comfy-cli otherwise routes the run to Comfy Cloud.
    proc = subprocess.run(
        [COMFY, "run", "--workflow", str(path), "--where", "local", "--wait", "--allow-spend",
         "--no-notify", "--no-watch", "--timeout", "600", "--json"],
        capture_output=True,
        text=True,
    )
    envelopes = [json.loads(line) for line in proc.stdout.splitlines() if line.startswith("{") and '"envelope"' in line]
    if not envelopes:
        sys.exit(f"comfy run produced no result:\n{proc.stdout}\n{proc.stderr}")
    env = envelopes[-1]
    if not env["ok"]:
        sys.exit(f"comfy run failed: {env['error']['message']}\n{env['error'].get('hint', '')}")
    return env["data"]["outputs_by_node"]


def back_up(target: Path) -> None:
    """Copies a file about to be overwritten into a timestamped backup folder, and makes sure its folder exists."""
    if target.exists():
        backup = OUT / "backups" / time.strftime("%Y%m%d-%H%M%S") / target.relative_to(REPO)
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(target, backup)
    target.parent.mkdir(parents=True, exist_ok=True)


def save_raw(key: str, painted: bytes) -> None:
    raw = OUT / "theme-art" / f"{key}.png"
    raw.parent.mkdir(parents=True, exist_ok=True)
    raw.write_bytes(painted)


def save(entry: dict, key: str, painted: bytes, final: bytes) -> Path:
    save_raw(key, painted)

    target = REPO / entry["file"]
    back_up(target)

    image = Image.open(io.BytesIO(final))
    if "crop" in entry:
        crop = entry["crop"]
        image = image.crop((0, crop.get("top", 0), image.width, crop.get("height", image.height)))
    if target.suffix == ".jpg":
        image.convert("RGB").save(target, quality=90)
    else:
        image.save(target, optimize=True)
    return target


# How much of a frame's middle (the central three fifths) may be opaque. Up to
# FRAME_CENTRE_OK is fine; between it and FRAME_CENTRE_LIMIT the frame needs the
# user's confirmation; above FRAME_CENTRE_LIMIT it covers the item icon and is redone
FRAME_CENTRE_OK = 0.15
FRAME_CENTRE_LIMIT = 0.25
FRAME_PREVIEW_ICONS = [
    REPO / "apps/core/public/icons/melee/martial/greatsword.jpg",
    REPO / "apps/core/public/icons/melee/martial/warhammer.jpg",
]
FRAME_PREVIEW_SIZE = 130


def check_frame(key: str, target: Path) -> None:
    """Measures how much of the frame covers the icon and previews it at pull card size."""
    frame = Image.open(target).convert("RGBA")
    alpha = frame.getchannel("A")
    fifth_w, fifth_h = frame.width // 5, frame.height // 5
    centre = alpha.crop((fifth_w, fifth_h, frame.width - fifth_w, frame.height - fifth_h))
    pixels = list(centre.getdata())
    covered = sum(1 for value in pixels if value > 128) / len(pixels)

    size = FRAME_PREVIEW_SIZE
    preview = Image.new("RGBA", (size * len(FRAME_PREVIEW_ICONS) + 10 * (len(FRAME_PREVIEW_ICONS) + 1), size + 20), (7, 9, 26, 255))
    small = frame.resize((size, size), Image.LANCZOS)
    for index, icon_path in enumerate(FRAME_PREVIEW_ICONS):
        icon = Image.open(icon_path).convert("RGBA").resize((size, size), Image.LANCZOS)
        icon.alpha_composite(small)
        preview.paste(icon, (10 + index * (size + 10), 10))
    path = OUT / "previews" / f"{key}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    preview.save(path)

    print(f"frame centre covered: {covered:.0%} (fine up to {FRAME_CENTRE_OK:.0%}, limit {FRAME_CENTRE_LIMIT:.0%}); preview at {FRAME_PREVIEW_SIZE}px in {path.relative_to(REPO)}")
    if covered > FRAME_CENTRE_LIMIT:
        print("WARNING: the frame covers the middle of the icon. Look for an object painted in the middle or a shape reaching too far in, and retry with a new seed.")
    elif covered > FRAME_CENTRE_OK:
        print("CONFIRM: the frame reaches into the middle of the icon. Show the preview to the user and ask before keeping it.")


# A sprite sheet holds SPRITE_GRID x SPRITE_GRID sprites, one centred in each cell
SPRITE_GRID = 2
# Longest side (px) a sprite is saved at: the card draws them at up to 60px, twice that on high-density screens
SPRITE_MAX_SIZE = 160
# Transparent margin (px) kept round a trimmed sprite, so its soft edge isn't cut
SPRITE_PADDING = 4
# Alpha above which a pixel counts as part of a sprite when trimming
SPRITE_ALPHA_FLOOR = 24
# Sizes (px) the sprite preview shows every sprite at: the card's TINY to LARGE range
SPRITE_PREVIEW_SIZES = [12, 22, 36, 60]


def sprite_paths(entry: dict) -> list[Path]:
    """Where a sprite sheet's sprites are saved: the entry's file with the sprite's number before the extension."""
    target = REPO / entry["file"]
    return [target.with_name(f"{target.stem}{index}{target.suffix}") for index in range(1, SPRITE_GRID * SPRITE_GRID + 1)]


def slice_sprites(sheet: Image.Image) -> list[Image.Image]:
    """Cuts a keyed sprite sheet into its grid cells and trims each one to its subject."""
    cell_w, cell_h = sheet.width // SPRITE_GRID, sheet.height // SPRITE_GRID
    sprites = []
    for row in range(SPRITE_GRID):
        for column in range(SPRITE_GRID):
            cell = sheet.crop((column * cell_w, row * cell_h, (column + 1) * cell_w, (row + 1) * cell_h))
            box = cell.getchannel("A").point(lambda value: 255 if value > SPRITE_ALPHA_FLOOR else 0).getbbox()
            if box is None:
                sys.exit(f"Sprite cell {row + 1},{column + 1} is empty; retry with a new seed")
            if box[0] == 0 or box[1] == 0 or box[2] == cell_w or box[3] == cell_h:
                print(f"WARNING: sprite {row * SPRITE_GRID + column + 1} touches the edge of its cell, so it may be cut off or carry part of a neighbour. Check the preview.")
            left, top = max(0, box[0] - SPRITE_PADDING), max(0, box[1] - SPRITE_PADDING)
            right, bottom = min(cell_w, box[2] + SPRITE_PADDING), min(cell_h, box[3] + SPRITE_PADDING)
            sprite = cell.crop((left, top, right, bottom))
            sprite.thumbnail((SPRITE_MAX_SIZE, SPRITE_MAX_SIZE), Image.LANCZOS)
            sprites.append(sprite)
    return sprites


def save_sprites(entry: dict, key: str, painted: bytes, final: bytes) -> list[Path]:
    """Slices a keyed sprite sheet and writes one PNG per sprite, backing up the old ones."""
    save_raw(key, painted)
    sheet = Image.open(io.BytesIO(final)).convert("RGBA")
    paths = sprite_paths(entry)
    turns = entry.get("turn", {})
    for index, (sprite, path) in enumerate(zip(slice_sprites(sheet), paths), start=1):
        degrees = turns.get(str(index), 0)
        if degrees:
            # Counter-clockwise in PIL, so negate: "turn" is clockwise like the card's angles
            sprite = sprite.rotate(-degrees, expand=True)
        back_up(path)
        sprite.save(path, optimize=True)
    return paths


def preview_sprites(key: str, paths: list[Path]) -> Path:
    """Lays every sprite at every card size on the card's dark colour: a row per size."""
    sprites = [Image.open(path).convert("RGBA") for path in paths]
    cell = max(SPRITE_PREVIEW_SIZES) + SHEET_GAP
    preview = Image.new("RGBA", (len(sprites) * cell + SHEET_GAP, len(SPRITE_PREVIEW_SIZES) * cell + SHEET_GAP), (*SHEET_COLOUR, 255))
    for row, size in enumerate(SPRITE_PREVIEW_SIZES):
        for column, sprite in enumerate(sprites):
            small = sprite.copy()
            small.thumbnail((size, size), Image.LANCZOS)
            x = SHEET_GAP + column * cell + (cell - SHEET_GAP - small.width) // 2
            y = SHEET_GAP + row * cell + (cell - SHEET_GAP - small.height) // 2
            preview.alpha_composite(small, (x, y))
    path = OUT / "previews" / f"{key}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    preview.save(path)
    return path


# The card the edge sheet imitates: 460px wide like the item card, at the 2:3 of the
# background art. Real cards are as tall as their text, so this is a typical one.
CARD_SIZE = (460, 690)
SHEET_GAP = 10
SHEET_COLOUR = (7, 9, 26)


def family_of(entry: dict) -> str:
    """The theme family an entry belongs to: the folder its file is saved in."""
    return Path(entry["file"]).parent.name


def card(background: Path, edge: Path | None, side: str | None) -> Image.Image:
    """One card's art: the background cropped to cover the card, the edge across its width, anchored at its side."""
    art = Image.open(background).convert("RGBA")
    scale = max(CARD_SIZE[0] / art.width, CARD_SIZE[1] / art.height)
    art = art.resize((round(art.width * scale), round(art.height * scale)), Image.LANCZOS)
    left, top = (art.width - CARD_SIZE[0]) // 2, (art.height - CARD_SIZE[1]) // 2
    art = art.crop((left, top, left + CARD_SIZE[0], top + CARD_SIZE[1]))
    if edge is not None:
        strip = Image.open(edge).convert("RGBA")
        strip = strip.resize((CARD_SIZE[0], round(strip.height * CARD_SIZE[0] / strip.width)), Image.LANCZOS)
        # Anchored at its own side; the card clips whatever reaches past the other one
        overflow = max(strip.height - CARD_SIZE[1], 0)
        if side == "top":
            strip = strip.crop((0, 0, CARD_SIZE[0], strip.height - overflow))
            art.alpha_composite(strip, (0, 0))
        else:
            strip = strip.crop((0, overflow, CARD_SIZE[0], strip.height))
            art.alpha_composite(strip, (0, CARD_SIZE[1] - strip.height))
    return art


def edge_sheet(entries: dict, family: str, edge_keys: list[str], name: str) -> Path:
    """Lays every given edge over every background of the family: a row per edge, a column per background.

    The first row is the backgrounds alone. Review it for edges that repeat a background's subject or float."""
    backgrounds = [key for key, entry in entries.items() if family_of(entry) == family and entry["workflow"] == "armor-background"]
    if not backgrounds:
        sys.exit(f"No backgrounds for the family {family!r} in {PROMPTS.relative_to(REPO)}")
    rows: list[str | None] = [None, *edge_keys]
    width = len(backgrounds) * (CARD_SIZE[0] + SHEET_GAP) + SHEET_GAP
    height = len(rows) * (CARD_SIZE[1] + SHEET_GAP) + SHEET_GAP
    sheet = Image.new("RGB", (width, height), SHEET_COLOUR)
    for row, edge_key in enumerate(rows):
        edge = REPO / entries[edge_key]["file"] if edge_key else None
        side = entries[edge_key]["edge"] if edge_key else None
        for column, background_key in enumerate(backgrounds):
            image = card(REPO / entries[background_key]["file"], edge, side)
            sheet.paste(image.convert("RGB"), (SHEET_GAP + column * (CARD_SIZE[0] + SHEET_GAP), SHEET_GAP + row * (CARD_SIZE[1] + SHEET_GAP)))
    path = OUT / "previews" / f"{name}.jpg"
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, quality=88)
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("key", nargs="?", help="entry in theme-art.json, e.g. tentacledBottom.9x16")
    parser.add_argument("--sheet", metavar="FAMILY", help="only write the edge sheet of a family (e.g. ivoryDesert): every edge over every background, no run")
    parser.add_argument("--seed", type=int, help="override the seed from theme-art.json")
    parser.add_argument("--rekey", action="store_true", help="cut the saved raw painting out again, without a new run (green backdrop only)")
    args = parser.parse_args()

    entries = json.loads(PROMPTS.read_text())
    if args.sheet:
        edges = [key for key, entry in entries.items() if family_of(entry) == args.sheet and entry["workflow"] == "background-edge"]
        path = edge_sheet(entries, args.sheet, edges, f"{args.sheet}-edges")
        print(f"edge sheet: {path.relative_to(REPO)} (top row: backgrounds alone; then one row per edge: {', '.join(edges)})")
        return
    if args.key is None:
        parser.error("give an entry key, or --sheet FAMILY")
    entry = entries.get(args.key)
    if entry is None:
        sys.exit(f"No entry for {args.key!r} in {PROMPTS.relative_to(REPO)}; add one first.")
    seed = args.seed or entry["seed"]
    if entry["workflow"] == "sprite-sheet" and entry.get("backdrop") != "green":
        sys.exit("A sprite sheet needs \"backdrop\": \"green\": Recraft can drop some of several subjects on one sheet")

    if args.rekey:
        if not entry.get("backdrop"):
            sys.exit("--rekey only works for entries with a backdrop; Recraft cutouts need a new run")
        painted = (OUT / "theme-art" / f"{args.key}.png").read_bytes()
        final = key_out_green(painted)
    elif entry["workflow"] in ("background-edge", "icon-frame", "sprite-sheet"):
        outputs = run(edge_workflow(args.key, entry, seed), args.key)
        painted = read_output(outputs["5"][0])
        final = key_out_green(painted) if entry.get("backdrop") else read_output(outputs["7"][0])
    elif entry["workflow"] == "armor-background":
        outputs = run(background_workflow(args.key, entry, seed), args.key)
        painted = read_output(outputs["5"][0])
        final = painted
    else:
        sys.exit(f"Unknown workflow {entry['workflow']!r} for {args.key!r}")

    if entry["workflow"] == "sprite-sheet":
        paths = save_sprites(entry, args.key, painted, final)
        preview = preview_sprites(args.key, paths)
        print(f"sprites at card sizes: {preview.relative_to(REPO)}. Check every sprite reads at the smallest size and faces up.")
        print(f"ok: {', '.join(str(path.relative_to(REPO)) for path in paths)} (seed {seed}); raw painting in {(OUT / 'theme-art').relative_to(REPO)}/")
        return

    target = save(entry, args.key, painted, final)
    if entry["workflow"] == "icon-frame":
        check_frame(args.key, target)
    elif entry["workflow"] == "background-edge":
        sheet = edge_sheet(entries, family_of(entry), [args.key], args.key)
        print(f"edge over every background of its family: {sheet.relative_to(REPO)}. Check that it reads as foreground: it must not repeat a background's subject or float.")
    print(f"ok: {target.relative_to(REPO)} (seed {seed}); raw painting in {(OUT / 'theme-art').relative_to(REPO)}/")


if __name__ == "__main__":
    main()
