"""Regression tests for the review-only artwork archive gate.

Synthetic RIFF headers test the metadata parser, not image decoding or visual quality.
"""
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import struct
import tempfile
import unittest
import warnings
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("artwork", ROOT / "tools/check-exercise-artwork.py")
artwork = importlib.util.module_from_spec(spec)
spec.loader.exec_module(artwork)

def riff(tag, payload):
    chunk = tag + struct.pack("<I", len(payload)) + payload + (b"\0" if len(payload) % 2 else b"")
    return b"RIFF" + struct.pack("<I", 4 + len(chunk)) + b"WEBP" + chunk

def header(w=720, h=480, marker=0):
    return riff(b"VP8L", b"/" + ((w-1) | ((h-1)<<14)).to_bytes(4,"little") + bytes([marker]))

class ArtworkGate(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.old_root, self.old_catalog = artwork.ROOT, artwork.CATALOG
        self.addCleanup(self.restore)
        artwork.ROOT = self.root
        artwork.CATALOG = self.root / "catalog.json"
        artwork.CATALOG.write_text(json.dumps({"entries":[{"id":"one"},{"id":"two"}]}))
        (self.root / "assets/exercises").mkdir(parents=True)
        self.archive = self.root / "review.zip"

    def restore(self):
        artwork.ROOT, artwork.CATALOG = self.old_root, self.old_catalog

    def write(self, rows, extra=(), status="review-only-not-runtime", edit=None):
        manifest = {"status":status,"images":[]}
        for key,data in rows:
            manifest["images"].append({"id":key,"file":key+".webp","bytes":len(data),"width":720,"height":480,
                                       "sha256":hashlib.sha256(data).hexdigest(),"status":"candidate-not-approved"})
        if edit:
            edit(manifest)
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            with zipfile.ZipFile(self.archive,"w") as z:
                z.writestr("manifest.json",json.dumps(manifest))
                for key,data in rows:
                    z.writestr(key+".webp",data)
                for name,data in extra:
                    z.writestr(name,data)

    def verify(self, require_all=False):
        with contextlib.redirect_stdout(io.StringIO()):
            return artwork.verify(self.archive,require_all)

    def test_partial_review_not_full_release(self):
        self.write([("one",header())])
        self.assertEqual(self.verify(),{"one"})
        with self.assertRaisesRegex(ValueError,"incomplete set"):
            self.verify(True)

    def test_complete_metadata_set(self):
        self.write([("one",header(marker=1)),("two",header(marker=2))])
        self.assertEqual(self.verify(True),{"one","two"})

    def test_identical_candidates_rejected(self):
        self.write([("one",header()),("two",header())])
        with self.assertRaisesRegex(ValueError,"identical artwork"):
            self.verify()

    def test_identical_legacy_rejected(self):
        (self.root / "assets/exercises/legacy.webp").write_bytes(header())
        self.write([("one",header())])
        with self.assertRaisesRegex(ValueError,"identical artwork"):
            self.verify()

    def test_invalid_dimensions(self):
        self.write([("one",header(w=640))])
        with self.assertRaisesRegex(ValueError,"dimensions"):
            self.verify()

    def test_invalid_format(self):
        self.write([("one",b"not a picture")])
        with self.assertRaisesRegex(ValueError,"not WebP"):
            self.verify()

    def test_checksum(self):
        self.write([("one",header())],edit=lambda m:m["images"][0].update(sha256="0"*64))
        with self.assertRaisesRegex(ValueError,"checksum"):
            self.verify()

    def test_no_path_traversal(self):
        self.write([("one",header())],extra=[("../outside.webp",header())])
        with self.assertRaisesRegex(ValueError,"unknown"):
            self.verify()

    def test_duplicate_names(self):
        self.write([("one",header())],extra=[("one.webp",header(marker=1))])
        with self.assertRaisesRegex(ValueError,"duplicate"):
            self.verify()

    def test_status(self):
        self.write([("one",header())],status="approved")
        with self.assertRaisesRegex(ValueError,"review-only"):
            self.verify()

    def test_unknown_exercise(self):
        self.write([("other",header())])
        with self.assertRaisesRegex(ValueError,"unknown"):
            self.verify()

    def test_animated_header(self):
        payload=b"\x02\0\0\0"+(719).to_bytes(3,"little")+(479).to_bytes(3,"little")
        with self.assertRaisesRegex(ValueError,"animated"):
            artwork.dimensions(riff(b"VP8X",payload))

    def test_bad_riff_length(self):
        with self.assertRaisesRegex(ValueError,"RIFF"):
            artwork.dimensions(header()+b"\0")

if __name__ == "__main__":
    unittest.main(verbosity=2)
