#!/usr/bin/env python3
"""Read-only validation of candidate exercise artwork; never modifies runtime assets."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import zipfile

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "docs/exercise-library-4.1-candidates.json"
MAX_IMAGE = 40000
MAX_ARCHIVE = 2_000_000

def dimensions(data):
    if len(data) < 20 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise ValueError("not WebP")
    if struct.unpack_from("<I", data, 4)[0] + 8 != len(data):
        raise ValueError("invalid RIFF size")
    pos = 12
    while pos + 8 <= len(data):
        tag = data[pos:pos+4]
        n = struct.unpack_from("<I", data, pos+4)[0]
        if pos + 8 + n + n % 2 > len(data):
            raise ValueError("truncated WebP chunk")
        p = data[pos+8:pos+8+n]
        if tag == b"VP8 " and len(p) >= 10 and p[3:6] == b"\x9d\x01\x2a":
            return tuple(v & 0x3fff for v in struct.unpack_from("<HH", p, 6))
        if tag == b"VP8L" and len(p) >= 5 and p[0] == 0x2f:
            bits = int.from_bytes(p[1:5], "little")
            return (1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff))
        if tag == b"VP8X" and len(p) == 10:
            if p[0] & 2:
                raise ValueError("animated image is not allowed")
            return (1 + int.from_bytes(p[4:7], "little"), 1 + int.from_bytes(p[7:10], "little"))
        pos += 8 + n + n % 2
    raise ValueError("missing image dimensions")

def verify(archive, require_all=False):
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    ids = {e["id"] for e in catalog["entries"]}
    old_hashes = {hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT / "assets/exercises").glob("*.webp")}
    if not ids or len(ids) != len(catalog["entries"]):
        raise ValueError("invalid candidate catalog")
    if archive.stat().st_size > MAX_ARCHIVE:
        raise ValueError("archive too large")
    with zipfile.ZipFile(archive) as z:
        names = z.namelist()
        if len(set(names)) != len(names) or not set(names) <= {"manifest.json"} | {i + ".webp" for i in ids}:
            raise ValueError("unknown or duplicate archive member")
        if "manifest.json" not in names or z.getinfo("manifest.json").file_size > 65536:
            raise ValueError("missing or oversized manifest")
        manifest = json.loads(z.read("manifest.json"))
        if manifest.get("status") != "review-only-not-runtime":
            raise ValueError("archive must be review-only")
        seen, hashes = set(), set()
        for row in manifest["images"]:
            key = row["id"]
            if key not in ids or key in seen or row["file"] != key + ".webp":
                raise ValueError("unknown or duplicate exercise ID")
            name = row["file"]
            if name not in names or not 0 < z.getinfo(name).file_size <= MAX_IMAGE:
                raise ValueError("missing or oversized image: " + name)
            data = z.read(name)
            digest = hashlib.sha256(data).hexdigest()
            if digest != row["sha256"] or digest in hashes or digest in old_hashes:
                raise ValueError("checksum mismatch or identical artwork: " + name)
            if dimensions(data) != (720, 480) or (row["width"], row["height"]) != (720, 480) or row["bytes"] != len(data):
                raise ValueError("unexpected image dimensions or manifest metadata: " + name)
            if row["status"] != "candidate-not-approved":
                raise ValueError("unapproved status format")
            seen.add(key)
            hashes.add(digest)
        if not seen or set(names) != {"manifest.json"} | {i + ".webp" for i in seen}:
            raise ValueError("manifest/archive mismatch")
        if require_all and seen != ids:
            raise ValueError("incomplete set: " + ", ".join(sorted(ids - seen)))
    print(f"PASS: {len(seen)}/{len(ids)} candidates; technical checks only, no visual or clinical approval.")
    return seen

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--require-all", action="store_true")
    args = parser.parse_args()
    verify(args.archive, args.require_all)
