#!/usr/bin/env python3
"""Build, pack and exercise this checkout against an isolated local emulator."""
import hashlib
import json
import os
import pathlib
import shutil
import socket
import subprocess
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parents[2]
JAR = pathlib.Path(os.environ['FIRESTORE_EMULATOR_JAR']).resolve(strict=True)
JAVA = pathlib.Path(os.environ['FIRESTORE_JAVA']).resolve(strict=True)
EXPECTED = '05fc86a1b77fd2c2cb145b54a23755a48fdd990699aff2916b8d560bff55867a'
with JAR.open('rb') as f:
    if hashlib.file_digest(f, 'sha256').hexdigest() != EXPECTED:
        raise SystemExit('Unexpected emulator JAR digest; see README')

with tempfile.TemporaryDirectory(prefix='fjell-firestore-packed-') as tmp:
    out = pathlib.Path(tmp)
    # Do not pass cloud credentials to the test or emulator.
    env = {'HOME': tmp, 'TMPDIR': tmp, 'PATH': os.environ['PATH'], 'CI': '1',
           'npm_config_registry': 'https://registry.npmjs.org'}
    subprocess.run(['npm', 'run', 'build'], cwd=ROOT, env=env, check=True)
    subprocess.run(['npm', 'pack', '--ignore-scripts', '--pack-destination', tmp], cwd=ROOT, env=env, check=True)
    packs = list(out.glob('*.tgz'))
    if len(packs) != 1:
        raise RuntimeError('expected exactly one package archive')
    with packs[0].open('rb') as f:
        print('Scratch archive SHA-512:', hashlib.file_digest(f, 'sha512').hexdigest(), flush=True)
    consumer = out / 'consumer'
    consumer.mkdir()
    (consumer / 'package.json').write_text(json.dumps({'name': 'firestore-packed-test', 'version': '1.0.0', 'private': True, 'type': 'module', 'dependencies': {'@fjell/lib-firestore': packs[0].as_uri()}}))
    shutil.copyfile(ROOT / 'tests/packed-firestore/probe.mjs', consumer / 'probe.mjs')
    subprocess.run(['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund'], cwd=consumer, env=env, check=True)
    lock = json.loads((consumer / 'package-lock.json').read_text())['packages']
    fjell = {k: v['version'] for k, v in lock.items() if k.startswith('node_modules/@fjell/') and k != 'node_modules/@fjell/lib-firestore'}
    if not fjell or any(v != '5.0.0' for v in fjell.values()) or any(k.count('node_modules/') > 1 and '/@fjell/' in k for k in lock):
        raise RuntimeError('Expected a deduplicated stable 5.0.0 Fjell dependency graph')
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    with (out / 'emulator.log').open('w+') as log:
        proc = subprocess.Popen([str(JAVA), '-jar', str(JAR), '--host', '127.0.0.1', '--port', str(port), '--project_id', 'demo-fjell5-fixture'], cwd=out, env=env, stdout=log, stderr=subprocess.STDOUT)
        try:
            deadline = time.monotonic() + 30
            while True:
                if proc.poll() is not None:
                    raise RuntimeError('Emulator exited before readiness')
                try:
                    with socket.create_connection(('127.0.0.1', port), timeout=.5):
                        break
                except OSError:
                    if time.monotonic() > deadline:
                        raise TimeoutError('Emulator startup')
                    time.sleep(.2)
            subprocess.run(['node', 'probe.mjs'], cwd=consumer, env=env | {'FIRESTORE_EMULATOR_HOST': f'127.0.0.1:{port}'}, check=True, timeout=90)
        except Exception:
            log.flush()
            log.seek(0)
            print(log.read(), flush=True)
            raise
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=5)
