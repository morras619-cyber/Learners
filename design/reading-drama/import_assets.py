"""One-off, deterministic R2.3 import of the exact approved archive."""
import hashlib
import json
from pathlib import Path
import zipfile

here = Path(__file__).resolve().parent
root = here.parent.parent
manifest = json.loads((here / "manifest.json").read_text())
archive = here / manifest["archive"]
target = root / manifest["runtimeDirectory"]


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git_blob(data):
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


require(sha256(archive.read_bytes()) == manifest["archiveSha256"], "Archive hash mismatch")
expected = {item["file"]: item for item in manifest["assets"]}
require(len(expected) == 9, "Expected exactly nine runtime assets")
payloads = {}
with zipfile.ZipFile(archive) as bundle:
    require(bundle.testzip() is None, "Archive CRC failure")
    source = json.loads(bundle.read("manifest.json"))
    require(sha256(bundle.read("originals/" + source["source"])) == source["source_sha256"],
            "Original artwork hash mismatch")
    require({item["file"] for item in source["assets"]} == set(expected), "Manifest mismatch")
    require({name for name in bundle.namelist() if name.startswith("runtime/")} ==
            {"runtime/" + name for name in expected}, "Unexpected runtime entry")
    for item in source["assets"]:
        name = item["file"]
        ref = expected[name]
        data = bundle.read("runtime/" + name)
        require(len(data) == ref["bytes"], "Byte count mismatch: " + name)
        require(sha256(data) == ref["sha256"] == item["sha256"], "SHA-256 mismatch: " + name)
        require(git_blob(data) == ref["gitBlobSha"], "Git blob mismatch: " + name)
        require(data[:4] == b"RIFF" and data[8:12] == b"WEBP", "Invalid WebP: " + name)
        require(sha256(bundle.read("masters/" + item["master"])) == item["master_sha256"],
                "Master hash mismatch: " + name)
        require(not (target / name).exists() or (target / name).read_bytes() == data,
                "Refusing to overwrite different artwork: " + name)
        payloads[name] = data

require(sum(map(len, payloads.values())) == manifest["runtimeTotalBytes"], "Total bytes mismatch")
require(not target.exists() or {p.name for p in target.iterdir()} <= set(expected),
        "Unexpected existing files in runtime folder")
target.mkdir(parents=True, exist_ok=True)
for name, data in sorted(payloads.items()):
    (target / name).write_bytes(data)
    print(f"Verified {name}: {len(data)} bytes; {git_blob(data)}")
print("Nine approved runtime files verified and staged for commit.")
