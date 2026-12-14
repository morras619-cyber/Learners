"""Create the one ZIP from reviewed source identities and exact approved image files.

A human-approved brief must provide the source and question fingerprints before art
production; packaging refuses drift. Never use this command to approve unreviewed art.
"""
import argparse
import json
import zipfile
from pathlib import Path

from import_batch import (DIGEST, INPUT, MAX_BATCH, MAX_FILE, MAX_TOTAL, OUTPUT, SOURCE,
                          compact, image_delivery, pretty, read_json, require, sha)


def pack(root, approved, image_dir, output):
    brief = read_json(approved.read_bytes())
    require(isinstance(brief, dict) and brief.get("schemaVersion") == 1, "Invalid brief")
    entries = brief.get("entries")
    require(isinstance(entries, list) and 1 <= len(entries) <= MAX_BATCH, "Invalid batch size")
    require(not output.exists(), "Output ZIP already exists")
    staged = {}
    manifest = []
    identities = set()
    names = set()
    hashes = set()
    for entry in entries:
        require(isinstance(entry, dict) and entry.get("visualApproved") is True,
                "Explicit human visual approval required")
        for field in ("source", "key", "language", "inputFile", "filename",
                      "exactContentSha256", "questionSetSha256"):
            require(isinstance(entry.get(field), str), "Missing field: " + field)
        require(SOURCE.fullmatch(entry["source"]) and entry["language"] in {"en", "af"},
                "Invalid source")
        require(INPUT.fullmatch(entry["inputFile"]) and OUTPUT.fullmatch(entry["filename"]),
                "Invalid image filename")
        require(all(DIGEST.fullmatch(entry[k]) for k in ("exactContentSha256", "questionSetSha256")),
                "Invalid source fingerprints")
        identity = (entry["source"], entry["key"], entry["language"])
        require(identity not in identities and entry["filename"] not in names
                and entry["inputFile"] not in staged, "Duplicate image or passage")
        bank = read_json((root / entry["source"]).read_bytes())
        passage = bank["passages"][entry["key"]][entry["language"]]
        questions = [q for q in bank["questions"] if q.get("passage") == entry["key"]]
        require(sha(compact([passage["title"], passage["text"]])) == entry["exactContentSha256"]
                and sha(compact(questions)) == entry["questionSetSha256"],
                "Source changed since review: " + passage["title"])
        image = image_dir / entry["inputFile"]
        require(image.is_file() and not image.is_symlink() and image.stat().st_size <= MAX_FILE,
                "Invalid approved image file")
        raw = image.read_bytes()
        digest = sha(raw)
        require(digest not in hashes, "Duplicate image")
        # If the approval already records exact image bytes, preserve that constraint.
        require(entry.get("approvedInputSha256", digest) == digest, "Approved bytes changed")
        image_delivery(raw)  # Ensure the approved input can meet delivery constraints.
        staged[entry["inputFile"]] = raw
        manifest.append({**entry, "approvedInputSha256": digest})
        identities.add(identity)
        names.add(entry["filename"])
        hashes.add(digest)
    require(sum(map(len, staged.values())) + len(pretty(brief)) <= MAX_TOTAL, "Batch too large")
    # The original approved bytes are packaged, not the optimised derivative.
    with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("batch.json", pretty({**brief, "entries": manifest}))
        for name, raw in staged.items():
            z.writestr(name, raw)
    return {"batch": brief["batchId"], "images": len(staged), "zip": str(output)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("approved", type=Path)
    parser.add_argument("image_dir", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    args = parser.parse_args()
    print(json.dumps(pack(args.root.resolve(), args.approved, args.image_dir, args.output)))


if __name__ == "__main__":
    main()
