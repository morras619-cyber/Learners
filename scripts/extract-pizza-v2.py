#!/usr/bin/env python3
"""Extract the immutable audited Pizza Shop V2 package into an isolated workspace."""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
import re
import shutil
import tempfile
import zipfile

EXPECTED_SHA256 = '5609eb673bacd51afbb514575dd26986416de4b5f24eb1785cccb2da766dd958'
EXPECTED_COUNT = 55
EXPECTED_SIZE = 6435112
ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ARCHIVE = ROOT / 'mobile/assets/games/pizza-shop/Wraggies-Pizza-Shop-V2-integration.zip'


def extract(archive: Path, destination: Path) -> None:
    if destination.exists():
        raise ValueError('Destination already exists; choose a new empty workspace path.')
    if hashlib.sha256(archive.read_bytes()).hexdigest() != EXPECTED_SHA256:
        raise ValueError('Archive SHA-256 does not match the audited baseline.')
    with zipfile.ZipFile(archive) as package:
        entries = package.infolist()
        if len(entries) != EXPECTED_COUNT or sum(x.file_size for x in entries) != EXPECTED_SIZE:
            raise ValueError('Unexpected archive manifest.')
        seen = set()
        for item in entries:
            path = PurePosixPath(item.filename)
            if (not re.fullmatch(r'[A-Za-z0-9_./-]+', item.filename)
                    or path.is_absolute() or any(p in ('', '.', '..') for p in item.filename.split('/'))
                    or item.is_dir() or item.filename in seen
                    or (item.external_attr >> 16) & 0o170000 == 0o120000):
                raise ValueError(f'Unsafe archive member: {item.filename}')
            seen.add(item.filename)
        if package.testzip() is not None:
            raise ValueError('Archive CRC verification failed.')
        destination.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix='.pizza-intake-', dir=destination.parent) as tmp:
            staging = Path(tmp) / 'source'
            staging.mkdir()
            for item in entries:
                target = staging.joinpath(*PurePosixPath(item.filename).parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with package.open(item) as source, target.open('xb') as output:
                    shutil.copyfileobj(source, output)
            if destination.exists():
                raise ValueError('Destination appeared during extraction.')
            staging.rename(destination)
    print(f'Verified and extracted {EXPECTED_COUNT} files to {destination}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=DEFAULT_ARCHIVE)
    parser.add_argument('--output', type=Path, required=True, help='New isolated workspace outside app source')
    args = parser.parse_args()
    extract(args.archive.resolve(), args.output.resolve())
