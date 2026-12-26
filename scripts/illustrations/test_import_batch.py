"""Synthetic fixtures only: no fake approval enters the real registry."""
import io
import json
import tempfile
import unittest
import zipfile
from pathlib import Path

from PIL import Image
from import_batch import compact, plan, pretty, sha
from prepare_batch import pack


class BatchTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.mobile = self.root / "mobile"
        (self.mobile / "assets/story-illustrations").mkdir(parents=True)
        self.registry = self.mobile / "storyIllustrationRegistry.json"
        self.registry.write_text("[]\n")
        self.component = self.mobile / "StoryReading.js"
        self.component.write_text("const BANNERS = {\n\n};\n// layout untouched\n")
        self.source = "data/questions/afrhl/grade1.json"
        bank = self.root / self.source
        bank.parent.mkdir(parents=True)
        self.story = {"title": "Die toets", "text": "Een sin.\n\nNog een."}
        self.questions = [{"id": "Q1", "passage": "test", "format": "choose_one",
                           "af": {"prompt": "Wat?"}, "answer": "a"}]
        bank.write_bytes(pretty({"passages": {"test": {"af": self.story}}, "questions": self.questions}))
        out = io.BytesIO()
        Image.new("RGB", (1536, 768), "#105b56").save(out, "PNG")
        self.raw = out.getvalue()
        self.entry = {"source": self.source, "key": "test", "language": "af",
                      "filename": "die-toets-v01.webp", "inputFile": "approved.png",
                      "visualApproved": True, "approvedInputSha256": sha(self.raw),
                      "exactContentSha256": sha(compact([self.story["title"], self.story["text"]])),
                      "questionSetSha256": sha(compact(self.questions))}
        self.zip = self.root / "batch.zip"

    def archive(self, entry=None, extra=None, raw=None):
        with zipfile.ZipFile(self.zip, "w") as z:
            z.writestr("batch.json", pretty({"schemaVersion": 1, "batchId": "TEST-01",
                                            "entries": [entry or self.entry]}))
            z.writestr("approved.png", self.raw if raw is None else raw)
            if extra:
                z.writestr(extra, b"bad")

    def test_success_and_dry_run(self):
        self.archive()
        changes, report = plan(self.root, self.zip)
        self.assertEqual(report["totalStories"], 1)
        self.assertEqual(report["totalQuestions"], 1)
        self.assertEqual(self.registry.read_text(), "[]\n")
        new = json.loads(changes[self.registry])
        self.assertEqual(new[0]["text"], self.story["text"])
        self.assertIn(b"// layout untouched", changes[self.component])
        image = changes[self.mobile / "assets/story-illustrations/die-toets-v01.webp"]
        self.assertLessEqual(len(image), 153600)
        with Image.open(io.BytesIO(image)) as im:
            self.assertEqual(im.size, (1440, 720))
            self.assertEqual(im.format, "WEBP")
        for path, value in changes.items():
            path.write_bytes(value)
        with self.assertRaisesRegex(ValueError, "already registered"):
            plan(self.root, self.zip)

    def test_registry_grows_from_ten_to_twenty_without_changing_existing_art(self):
        # Two synthetic approved batches exercise the next real import's registry size.
        entries, images, passages, questions = [], {}, {}, []
        for i in range(20):
            key = f"story-{i:02d}"
            story = {"title": f"Storie {i}", "text": f"Een sin oor {i}."}
            question = {"id": f"Q{i}", "passage": key, "format": "choose_one",
                        "af": {"prompt": f"Vraag {i}?"}, "answer": "a"}
            passages[key] = {"af": story}
            questions.append(question)
            out = io.BytesIO()
            Image.new("RGB", (1440, 720), (i * 12, 91, 86)).save(
                out, "WEBP", lossless=True)
            raw = out.getvalue()
            input_file = f"{key}.webp"
            images[input_file] = raw
            entries.append({**self.entry, "key": key, "filename": f"{key}-v01.webp",
                            "inputFile": input_file, "approvedInputSha256": sha(raw),
                            "exactContentSha256": sha(compact([story["title"], story["text"]])),
                            "questionSetSha256": sha(compact([question]))})
        (self.root / self.source).write_bytes(pretty(
            {"passages": passages, "questions": questions}))

        def make_batch(start, end):
            with zipfile.ZipFile(self.zip, "w") as z:
                z.writestr("batch.json", pretty({"schemaVersion": 1,
                                                "batchId": f"TEST-{start}",
                                                "entries": entries[start:end]}))
                for entry in entries[start:end]:
                    name = entry["inputFile"]
                    z.writestr(name, images[name])

        make_batch(0, 10)
        changes, report = plan(self.root, self.zip)
        self.assertEqual(report["totalStories"], 10)
        for path, value in changes.items():
            path.write_bytes(value)
        original_registry = json.loads(self.registry.read_bytes())
        folder = self.mobile / "assets/story-illustrations"
        original_art = {p: p.read_bytes() for p in folder.iterdir()}

        make_batch(10, 20)
        changes, report = plan(self.root, self.zip)
        self.assertEqual(report["existingStories"], 10)
        self.assertEqual(report["newStories"], 10)
        self.assertEqual(report["totalStories"], 20)
        self.assertEqual(report["totalQuestions"], 20)
        updated = json.loads(changes[self.registry])
        self.assertEqual(updated[:10], original_registry)
        self.assertEqual(len({e["filename"] for e in updated}), 20)
        self.assertTrue(all(p not in changes for p in original_art))
        self.assertEqual(json.loads(self.registry.read_bytes()), original_registry)
        for path, value in changes.items():
            path.write_bytes(value)
        self.assertEqual(len(list(folder.iterdir())), 20)
        self.assertTrue(all(p.read_bytes() == raw for p, raw in original_art.items()))
        for entry in updated:
            self.assertIn(entry["filename"], self.component.read_text())

    def test_packager_round_trip(self):
        approved = self.root / "approved.json"
        entry = dict(self.entry)
        del entry["approvedInputSha256"]
        approved.write_bytes(pretty({"schemaVersion": 1, "batchId": "TEST-01",
                                     "entries": [entry]}))
        (self.root / "approved.png").write_bytes(self.raw)
        result = pack(self.root, approved, self.root, self.zip)
        self.assertEqual(result["images"], 1)
        changes, report = plan(self.root, self.zip)
        self.assertEqual(report["newStories"], 1)
        self.assertEqual(json.loads(changes[self.registry])[0]["approvedInputSha256"], sha(self.raw))
        with self.assertRaisesRegex(ValueError, "already exists"):
            pack(self.root, approved, self.root, self.zip)

    def test_missing_approval_and_stale_hashes(self):
        for field, value in (("visualApproved", False), ("approvedInputSha256", "0"*64),
                             ("exactContentSha256", "0"*64), ("questionSetSha256", "0"*64)):
            with self.subTest(field=field):
                self.archive({**self.entry, field: value})
                with self.assertRaises(ValueError):
                    plan(self.root, self.zip)
                self.assertEqual(self.registry.read_text(), "[]\n")

    def test_path_traversal_and_extra_member(self):
        for extra in ("../evil.png", "extra.png"):
            self.archive(extra=extra)
            with self.assertRaises(ValueError):
                plan(self.root, self.zip)

    def test_diary_portrait_requires_review_and_preserves_ratio(self):
        out = io.BytesIO()
        Image.new("RGB", (480, 600), "#105b56").save(out, "PNG")
        raw = out.getvalue()
        entry = {**self.entry, "layout": "diary-portrait", "approvedInputSha256": sha(raw)}
        review = self.mobile / "diaryReview.json"
        review.write_bytes(pretty([]))
        self.archive(entry, raw=raw)
        with self.assertRaisesRegex(ValueError, "reviewed personal diary"):
            plan(self.root, self.zip)
        review.write_bytes(pretty([{**entry, "kind": "personal"}]))
        changes, report = plan(self.root, self.zip)
        self.assertEqual(report["newStories"], 1)
        self.assertEqual(json.loads(changes[self.registry])[0]["layout"], "diary-portrait")
        with Image.open(io.BytesIO(changes[self.mobile / "assets/story-illustrations/die-toets-v01.webp"])) as im:
            self.assertEqual(im.size, (480, 600))
        self.archive({**entry, "layout": "story-banner"}, raw=raw)
        with self.assertRaisesRegex(ValueError, "exactly 2:1"):
            plan(self.root, self.zip)

    def test_reject_wrong_aspect_or_alpha(self):
        for mode, size in (("RGB", (1440, 900)), ("RGBA", (1440, 720))):
            out = io.BytesIO()
            Image.new(mode, size).save(out, "PNG")
            raw = out.getvalue()
            self.archive({**self.entry, "approvedInputSha256": sha(raw)}, raw=raw)
            with self.assertRaises(ValueError):
                plan(self.root, self.zip)


if __name__ == "__main__":
    unittest.main()
