"""Build a two-skill archive without local dependencies or historical corpus."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import stat
import tempfile
import sys
import zipfile


def digest(data):
    return hashlib.sha256(data).hexdigest()


def linked_directory(folder):
    return folder.is_symlink() or getattr(folder.lstat(), 'st_reparse_tag', 0) == getattr(stat, 'IO_REPARSE_TAG_MOUNT_POINT', -1)


def source_files(root):
    for directory, folders, names in os.walk(root, followlinks=False):
        folders[:] = sorted(name for name in folders if name.casefold() not in {'node_modules', '.git', '__pycache__'})
        for name in folders:
            folder = Path(directory) / name
            if linked_directory(folder):
                raise SystemExit('Linked directory is not portable: ' + str(folder))
        for name in sorted(names):
            yield Path(directory) / name


creator = Path(__file__).resolve().parents[1]
guard = creator.parent / 'spec-agent-recording-guard'
output = Path(sys.argv[1]).resolve()
required_creator = [
    'SKILL.md', 'package.json', 'package-lock.json', 'Quick-Guide.html',
    'scripts/batch.ts', 'scripts/check-runtime.mjs', 'scripts/share-imports.mjs', 'references/sharing.md',
]
for name in required_creator:
    if not (creator / name).is_file():
        raise SystemExit('Required creator file missing: ' + name)
required_guard = [
    'SKILL.md', 'package.json', 'references/recording-and-incidents.md',
    'scripts/record-session.ts', 'scripts/recording-health.ts',
    'scripts/recording-stop-control.ts',
]
for name in required_guard:
    if not (guard / name).is_file():
        raise SystemExit('Required recording guard file missing: ' + name)
if json.loads((guard / 'package.json').read_text(encoding='utf-8-sig')).get('type') != 'module':
    raise SystemExit('Recording guard requires type=module')
if any(output.is_relative_to(root) for root in (creator, guard)):
    raise SystemExit('Output must be outside both skill directories')
if output.exists():
    raise SystemExit('Output already exists')
checksum = output.with_suffix(output.suffix + '.sha256')
if checksum.exists() or checksum.is_symlink():
    raise SystemExit('Checksum output already exists')
def collect_payload():
    payload = {}
    for root in (creator, guard):
        for file in source_files(root):
            relative = file.relative_to(root)
            if any(p.casefold() in {'node_modules', '.git', '__pycache__'} for p in relative.parts):
                continue
            if file.is_symlink():
                raise SystemExit('Symlink is not portable: ' + str(file))
            if len(relative.parts) == 1 and file.name not in {
                'SKILL.md', 'package.json', 'package-lock.json', 'CHANGELOG.md',
                'Quick-Guide.html', 'VISUAL-ACCEPTANCE.json',
            }:
                continue
            if not file.is_file():
                continue
            if file.name.casefold() in {'corpus-compiled.json', 'share-manifest.json'} or file.suffix.casefold() in {'.pyc', '.sha256'}:
                continue
            payload[root.name + '/' + relative.as_posix()] = file.read_bytes()
    return payload

payload = collect_payload()
for root, required, label in ((creator, required_creator, 'creator'), (guard, required_guard, 'recording guard')):
    for name in required:
        if root.name + '/' + name not in payload:
            raise SystemExit('Required ' + label + ' file missing: ' + name)
if json.loads(payload[guard.name + '/package.json'].decode('utf-8-sig')).get('type') != 'module':
    raise SystemExit('Recording guard requires type=module')
dependencies = []
with tempfile.TemporaryDirectory(prefix='ebug-share-snapshot-') as temporary:
    snapshot = Path(temporary)
    for name, data in payload.items():
        target = snapshot / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    for original_root in (creator, guard):
        root = snapshot / original_root.name
        entries = [str(source) for source in source_files(root / 'scripts')
                   if source.suffix in {'.ts', '.mjs', '.js'}]
        result = subprocess.run(
            ['node', str(snapshot / creator.name / 'scripts/share-imports.mjs'),
             str(root), str(creator / 'package.json')],
            input=json.dumps(entries), capture_output=True, text=True, encoding='utf-8',
        )
        if result.returncode:
            raise SystemExit(result.stderr)
        for record in json.loads(result.stdout):
            dependency = Path(record['resolved']).resolve()
            if not dependency.is_relative_to(root) or not dependency.is_file():
                raise SystemExit('Missing or external script dependency: ' + record['specifier'])
            dependencies.append(root.name + '/' + dependency.relative_to(root).as_posix())
if collect_payload() != payload:
    raise SystemExit('Source changed during packaging; no archive created')
for dependency in dependencies:
    if dependency not in payload:
        raise SystemExit('Script dependency is excluded from archive: ' + dependency)
manifest = {
    'version': json.loads(payload[creator.name + '/package.json'].decode('utf-8-sig'))['version'],
    'skills': ['ebug-creator', 'spec-agent-recording-guard'],
    'files': [{'path': name, 'bytes': len(data), 'sha256': digest(data)} for name, data in sorted(payload.items())],
}
output.parent.mkdir(parents=True, exist_ok=True)
owned = {}


def claim(target, mode, **kwargs):
    stream = target.open(mode, **kwargs)
    owned[target] = os.fstat(stream.fileno())
    return stream


def still_owned(target, identity):
    try:
        return os.path.samestat(target.lstat(), identity)
    except FileNotFoundError:
        return False


try:
    with claim(output, 'x+b') as stream:
        with zipfile.ZipFile(stream, 'w', zipfile.ZIP_DEFLATED) as archive:
            for name, data in sorted(payload.items()):
                archive.writestr(name, data)
            archive.writestr('SHARE-MANIFEST.json', json.dumps(manifest, ensure_ascii=False, indent=2))
        stream.seek(0)
        with zipfile.ZipFile(stream) as archive:
            names = archive.namelist()
            if archive.testzip() is not None or len(names) != len(set(names)) or set(names) != set(payload) | {'SHARE-MANIFEST.json'}:
                raise RuntimeError('Archive inventory or CRC verification failed')
            for row in manifest['files']:
                data = archive.read(row['path'])
                if len(data) != row['bytes'] or digest(data) != row['sha256']:
                    raise RuntimeError('Archive content verification failed: ' + row['path'])
        stream.seek(0)
        archive_hash = digest(stream.read())
    with claim(checksum, 'x', encoding='utf-8') as stream:
        stream.write(archive_hash + '  ' + output.name + '\n')
    if not all(still_owned(target, identity) for target, identity in owned.items()):
        raise RuntimeError('Output replaced during packaging')
except BaseException:
    # Never remove a pre-existing or competing writer's output.
    for target, identity in reversed(list(owned.items())):
        if still_owned(target, identity):
            target.unlink()
    raise
print(json.dumps({'zip': str(output), 'files': len(payload), 'sha256': archive_hash}))
