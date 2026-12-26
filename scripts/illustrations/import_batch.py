"""IPS5.1: fail-closed batch registration of founder-approved story images.

Run from repository root. Dry run by default; --apply writes only after complete validation.
No network, database, content edits, title guessing or visual approval by software.
"""
import argparse
import hashlib
import io
import json
import re
import stat
import warnings
import zipfile
from pathlib import Path

from PIL import Image

MAX_FILE = 10 * 1024 * 1024
MAX_TOTAL = 80 * 1024 * 1024
MAX_BATCH = 20
MAX_DELIVERY = 153600
FORMATS = {"choose_one", "best_explanation", "true_false", "word_bank", "choose_all", "order", "match"}
SOURCE = re.compile(r"data/questions/(?:afrhl|afrfal|enghl|engfal)/grade[1-7]\.json")
OUTPUT = re.compile(r"[a-z0-9][a-z0-9-]{1,100}-v[0-9]{2}\.webp")
INPUT = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,120}\.(?:webp|png|jpg|jpeg)", re.I)
DIGEST = re.compile(r"[a-f0-9]{64}")
Image.MAX_IMAGE_PIXELS = 24_000_000


def sha(value):
    return hashlib.sha256(value).hexdigest()


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def pretty(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_json(value):
    def unique(pairs):
        result = {}
        for key, item in pairs:
            require(key not in result, "Duplicate JSON key: " + key)
            result[key] = item
        return result
    return json.loads(value, object_pairs_hook=unique)


def portrait_allowed(root, request):
    layout = request.get("layout", "story-banner")
    require(layout in {"story-banner", "diary-portrait"}, "Unknown illustration layout")
    if layout == "story-banner":
        return False
    reviewed = read_json((root / "mobile/diaryReview.json").read_bytes())
    require(any(e["kind"] == "personal" and all(e[k] == request[k] for k in
                ("source", "key", "language")) for e in reviewed),
            "Portrait requires a reviewed personal diary")
    return True


def image_delivery(raw, portrait=False):
    with warnings.catch_warnings():
        warnings.simplefilter("error", Image.DecompressionBombWarning)
        with Image.open(io.BytesIO(raw)) as im:
            require(im.format in {"WEBP", "PNG", "JPEG"}, "Unsupported image format")
            require(getattr(im, "n_frames", 1) == 1, "Animated image")
            if portrait:
                require(im.width >= 480 and im.height >= 600 and im.width * 5 == im.height * 4,
                        "Approved diary portrait must be at least 480 x 600 and exactly 4:5; no crop or upscale")
                target = (min(im.width, 960), min(im.height, 1200))
            else:
                require(im.width >= 1440 and im.height >= 720 and im.width == 2 * im.height,
                        "Approved artwork must be at least 1440 x 720 and exactly 2:1; no crop or upscale")
                target = (1440, 720)
            require(im.getexif().get(274, 1) == 1, "Rotate and reapprove image before uploading")
            im.load()
            alpha = im.convert("RGBA").getchannel("A")
            require(alpha.getextrema() == (255, 255), "Transparent image")
            if (im.format == "WEBP" and im.size == target
                    and im.mode == "RGB" and len(raw) <= MAX_DELIVERY
                    and not any(k in im.info for k in ("exif", "xmp", "icc_profile"))):
                return raw
            resized = im.convert("RGB").resize(target, Image.Resampling.LANCZOS)
            for quality in (90, 85, 80, 75, 70, 65, 60, 55, 50):
                out = io.BytesIO()
                resized.save(out, format="WEBP", quality=quality, method=6)
                if len(out.getvalue()) <= MAX_DELIVERY:
                    return out.getvalue()
            raise ValueError("Cannot meet size limit at acceptable quality; manual review required")


def read_archive(archive):
    require(archive.stat().st_size <= MAX_TOTAL, "Archive too large")
    with zipfile.ZipFile(archive) as z:
        infos = z.infolist()
        require(2 <= len(infos) <= MAX_BATCH + 1, "Invalid archive member count")
        names = set()
        total = 0
        for member in infos:
            name = member.filename
            require(name == "batch.json" or INPUT.fullmatch(name), "Invalid archive member: " + name)
            require(name not in names, "Duplicate archive member: " + name)
            require(not member.is_dir() and not (member.flag_bits & 1), "Directory/encrypted member")
            require(stat.S_IFMT(member.external_attr >> 16) in (0, stat.S_IFREG), "Non-regular member")
            require(member.file_size <= MAX_FILE, "Archive member too large")
            total += member.file_size
            names.add(name)
        require(total <= MAX_TOTAL and "batch.json" in names, "Invalid archive size or missing batch.json")
        batch = read_json(z.read("batch.json"))
        require(isinstance(batch, dict) and batch.get("schemaVersion") == 1, "Unsupported batch schema")
        require(isinstance(batch.get("batchId"), str) and re.fullmatch(r"[A-Z0-9-]{1,40}", batch["batchId"]),
                "Invalid batch ID")
        entries = batch.get("entries")
        require(isinstance(entries, list) and 1 <= len(entries) <= MAX_BATCH, "Invalid batch size")
        require(all(isinstance(e, dict) and isinstance(e.get("inputFile"), str) for e in entries),
                "Missing input filenames")
        inputs = [e["inputFile"] for e in entries]
        require(len(set(inputs)) == len(inputs) and set(inputs) == names - {"batch.json"},
                "ZIP must contain exactly the listed images and batch.json")
        return batch, {name: z.read(name) for name in inputs}


def plan(root, archive):
    batch, images = read_archive(archive)
    mobile = root / "mobile"
    registry_path = mobile / "storyIllustrationRegistry.json"
    component_path = mobile / "StoryReading.js"
    folder = mobile / "assets/story-illustrations"
    registry = read_json(registry_path.read_bytes())
    require(isinstance(registry, list), "Invalid existing registry")
    identities = set()
    filenames = set()
    hashes = set()
    signatures = set()
    def reserve(entry):
        identity = (entry["source"], entry["key"], entry["language"])
        require(identity not in identities, "Passage already registered: " + str(identity))
        require(entry["filename"] not in filenames, "Filename already registered")
        require(entry["sha256"] not in hashes, "Duplicate image bytes")
        require(entry.get("approvedInputSha256", entry["sha256"]) not in hashes, "Duplicate approved input")
        for question in entry["questions"]:
            signature = (entry["title"], entry["text"], question["prompt"], question["format"])
            require(signature not in signatures, "Ambiguous runtime passage/question signature")
        identities.add(identity)
        filenames.add(entry["filename"])
        hashes.update((entry["sha256"], entry.get("approvedInputSha256", entry["sha256"])))
        signatures.update((entry["title"], entry["text"], q["prompt"], q["format"])
                          for q in entry["questions"])
    for entry in registry:
        require(OUTPUT.fullmatch(entry["filename"]), "Invalid existing filename")
        reserve(entry)
        original = (folder / entry["filename"]).read_bytes()
        require(sha(original) == entry["sha256"] and len(original) == entry["bytes"],
                "Existing approved image has changed: " + entry["filename"])
    require({p.name for p in folder.iterdir()} == filenames, "Existing asset folder differs from registry")
    original_count = len(registry)
    original_questions = sum(len(e["questions"]) for e in registry)
    changes = {}
    report = []
    for request in batch["entries"]:
        for field in ("source", "key", "language", "filename", "inputFile", "approvedInputSha256",
                      "exactContentSha256", "questionSetSha256"):
            require(isinstance(request.get(field), str), "Missing field: " + field)
        require(request.get("visualApproved") is True, "Explicit founder visual approval required")
        require(SOURCE.fullmatch(request["source"]) and request["language"] in {"en", "af"},
                "Invalid source identity")
        require(OUTPUT.fullmatch(request["filename"]), "Invalid versioned delivery filename")
        for field in ("approvedInputSha256", "exactContentSha256", "questionSetSha256"):
            require(DIGEST.fullmatch(request[field]), "Invalid SHA-256: " + field)
        bank = read_json((root / request["source"]).read_bytes())
        passage = bank["passages"][request["key"]][request["language"]]
        title, text = passage["title"], passage["text"]
        require(isinstance(title, str) and isinstance(text, str) and text.strip()
                and "\r" not in text and all(part.strip() for part in text.split("\n\n")),
                "Unsupported reading passage text")
        require(sha(compact([title, text])) == request["exactContentSha256"],
                "Passage changed since approval: " + title)
        source_qs = [q for q in bank["questions"] if q.get("passage") == request["key"]]
        require(sha(compact(source_qs)) == request["questionSetSha256"], "Question set changed: " + title)
        questions = [{"id": q["id"], "prompt": q[request["language"]]["prompt"], "format": q["format"]}
                     for q in source_qs if q["format"] in FORMATS]
        require(questions and len({q["id"] for q in questions}) == len(questions), "Invalid supported questions")
        raw = images[request["inputFile"]]
        require(sha(raw) == request["approvedInputSha256"], "Approved image checksum mismatch: " + title)
        portrait = portrait_allowed(root, request)
        delivery = image_delivery(raw, portrait=portrait)
        entry = {k: request[k] for k in ("source", "key", "language")}
        entry.update(title=title, text=text, filename=request["filename"], sha256=sha(delivery),
                     bytes=len(delivery), exactContentSha256=request["exactContentSha256"],
                     questions=questions, approvedInputSha256=sha(raw),
                     approvedQuestionSetSha256=request["questionSetSha256"], batchId=batch["batchId"])
        if portrait:
            entry["layout"] = "diary-portrait"
        reserve(entry)
        registry.append(entry)
        changes[folder / entry["filename"]] = delivery
        report.append({"title": title, "filename": entry["filename"], "bytes": len(delivery),
                       "supportedQuestions": len(questions),
                       "otherTapFormatsUnchanged": len(source_qs) - len(questions),
                       "inputSha256": sha(raw), "deliverySha256": sha(delivery)})
    component = component_path.read_text(encoding="utf-8")
    start = "const BANNERS = {\n"
    require(component.count(start) == 1, "Unexpected banner mapping")
    before, rest = component.split(start, 1)
    require("\n};" in rest, "Unexpected banner mapping end")
    old, after = rest.split("\n};", 1)
    expected_old = "\n".join('  "' + e["filename"] + '": require("./assets/story-illustrations/' +
                             e["filename"] + '"),' for e in registry[:original_count])
    require(old == expected_old, "Existing static mapping drift")
    new = "\n".join('  "' + e["filename"] + '": require("./assets/story-illustrations/' +
                     e["filename"] + '"),' for e in registry)
    changes[component_path] = (before + start + new + "\n};" + after).encode("utf-8")
    changes[registry_path] = pretty(registry)
    result = {"batchId": batch["batchId"], "existingStories": original_count,
              "existingQuestions": original_questions, "newStories": len(report),
              "totalStories": len(registry), "totalQuestions": sum(len(e["questions"]) for e in registry),
              "entries": report}
    return changes, result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    changes, report = plan(args.root.resolve(), args.archive.resolve())
    if args.apply:
        # CI works in an isolated checkout and publishes one commit only after tests pass.
        for path, content in changes.items():
            temporary = path.with_name(path.name + ".ips5-tmp")
            temporary.write_bytes(content)
            temporary.replace(path)
    print(json.dumps({"applied": args.apply, **report}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
