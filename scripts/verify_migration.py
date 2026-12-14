#!/usr/bin/env python3
"""Verify migrated content, built routes, media integrity, and secret hygiene."""

from __future__ import annotations

import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "src" / "data" / "migration-report.json"
EXPECTED = {
    "publishedPosts": 42,
    "effectivePublishedPages": 5,
    "friends": 26,
    "galleryImages": 31,
    "approvedComments": 2,
    "selectedMediaFiles": 157,
}
FORBIDDEN_TEXT = (
    "116.62.4.97",
    "http://blog.tolinchan.xyz",
    "<wp:author_email>",
    "<wp:comment_author_email>",
    "<wp:comment_author_IP>",
    "CREATE TABLE `wp_users`",
)
FORBIDDEN_SUFFIXES = (
    ".sql",
    ".sql.gz",
    ".tar",
    ".tar.gz",
    ".wordpress.2025-07-05.xml",
)


def fail(message: str) -> None:
    print(f"FAIL: {message}", file=sys.stderr)
    raise SystemExit(1)


def route_file(dist: Path, route: str) -> Path:
    relative = PurePosixPath(route.strip("/"))
    return dist.joinpath(*relative.parts, "index.html")


def code_blocks(source: str) -> list[str]:
    # Highlighting adds spans and a space on otherwise empty lines.
    return [
        re.sub(r"(?m)^ +$", "", html.unescape(re.sub(r"<[^>]+>", "", block))).rstrip()
        for block in re.findall(r"<pre\b[^>]*>(.*?)</pre>", source, re.S)
    ]


def iter_project_files() -> list[Path]:
    excluded = {"node_modules", "dist", ".astro", ".git"}
    return [
        path
        for path in ROOT.rglob("*")
        if path.is_file() and not any(part in excluded for part in path.parts)
    ]


def verify() -> None:
    if not REPORT.is_file():
        fail("migration report is missing; run npm.cmd run migrate")
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    for key, expected in EXPECTED.items():
        if report.get(key) != expected:
            fail(f"{key}: expected {expected}, got {report.get(key)}")
    if report.get("illegalXmlCharactersRemoved") != {"0x02": 42}:
        fail("unexpected illegal XML character cleanup result")

    posts = sorted((ROOT / "src" / "content" / "blog").glob("legacy-*.md"))
    if len(posts) != EXPECTED["publishedPosts"]:
        fail(f"expected 42 legacy Markdown files, found {len(posts)}")

    friends = json.loads((ROOT / "src" / "data" / "friends.json").read_text(encoding="utf-8"))
    if len(friends) != EXPECTED["friends"]:
        fail(f"expected 26 friends, found {len(friends)}")
    if sum(bool(friend.get("avatar")) for friend in friends) != 25:
        fail("expected 25 friends with restored WordPress avatars")

    media_root = ROOT / "public" / "wp-content" / "uploads"
    media = [path for path in media_root.rglob("*") if path.is_file()]
    if len(media) != EXPECTED["selectedMediaFiles"]:
        fail(f"expected 157 selected media files, found {len(media)}")

    for path in iter_project_files():
        lower_name = path.name.lower()
        if any(lower_name.endswith(suffix) for suffix in FORBIDDEN_SUFFIXES):
            fail(f"backup-like file is inside the site: {path.relative_to(ROOT)}")
        if path.suffix.lower() not in {".md", ".html", ".json", ".ts", ".js", ".mjs", ".astro", ".txt", ".yml", ".yaml"}:
            continue
        value = path.read_text(encoding="utf-8", errors="ignore")
        for forbidden in FORBIDDEN_TEXT:
            if forbidden in value:
                fail(f"forbidden backup or old-host text in {path.relative_to(ROOT)}: {forbidden}")

    dist = ROOT / "dist"
    if not dist.is_dir():
        fail("dist is missing; run npm.cmd run build before verification")
    routes = report["postRoutes"] + report["legacyPageRoutes"]
    for route in routes:
        if not route_file(dist, route).is_file():
            fail(f"built legacy route is missing: {route}")

    summaries = json.loads((ROOT / "src/data/legacy-descriptions.json").read_text(encoding="utf-8"))
    feed = ET.parse(dist / "rss.xml").findall("channel/item")
    descriptions = {item.findtext("title"): item.findtext("description") for item in feed}
    for post in posts:
        source = post.read_text(encoding="utf-8")
        summary = summaries.get(post.stem.removeprefix("legacy-"))
        title = json.loads(re.search(r"^title: (.+)$", source, re.M)[1])
        if summary and descriptions.get(title) != summary:
            fail(f"RSS summary changed: {post.name}")
        route = json.loads(re.search(r"^route: (.+)$", source, re.M)[1])
        built = route_file(dist, route).read_text(encoding="utf-8")
        if code_blocks(source) != code_blocks(built):
            fail(f"code changed during Markdown rendering: {post.name}")
        if source.count("<mjx-container") != built.count("<mjx-container"):
            fail(f"MathJax formula count changed: {post.name}")
        if '<script type="math/tex"' in built or built.count("<h1") != 1:
            fail(f"unrendered formula or duplicate heading: {post.name}")

    for path in dist.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in {".html", ".xml", ".txt", ".js", ".css"}:
            continue
        value = path.read_text(encoding="utf-8", errors="ignore")
        for forbidden in FORBIDDEN_TEXT[:2]:
            if forbidden in value:
                fail(f"old host remains in built output: {path.relative_to(dist)}")
        for match in re.findall(r"[\"'](/wp-content/uploads/[^\"'?#]+)", value):
            target = dist.joinpath(*PurePosixPath(match.lstrip("/")).parts)
            if not target.is_file():
                fail(f"built page references missing media: {match}")

    cname = (dist / "CNAME").read_text(encoding="utf-8").strip()
    if cname != "blog.tolinchan.xyz":
        fail(f"unexpected CNAME: {cname}")

    print(
        "PASS: 42 posts, 5 pages, 26 friends with 25 avatars, 31 gallery images, "
        "2 comments, 157 media files, routes and secret hygiene verified"
    )


if __name__ == "__main__":
    verify()
