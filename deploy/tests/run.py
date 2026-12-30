"""Run HTTP regressions without publishing ports or reaching external services."""
import json
from pathlib import Path
import subprocess
import sys
import uuid

image = sys.argv[1] if len(sys.argv) > 1 else 'milvago-docs:test'
helper = 'python@sha256:b7a9e5f6a93d6d4a31f129bbd4bdee69efccb6ded0fb230d78aafaf37af98377'
name = 'milvago-docs-http-' + uuid.uuid4().hex[:12]
volume = name + '-fixtures'
directory = Path(__file__).resolve().parent


def docker(*args, timeout=60):
    result = subprocess.run(['docker', *args], capture_output=True, text=True,
                            encoding='utf-8', timeout=timeout)
    if result.returncode:
        raise RuntimeError(result.stderr + result.stdout)
    return result.stdout.strip()


limits = ['--read-only', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
          '--memory', '256m', '--cpus', '1', '--pids-limit', '64']
fixture_code = '''from pathlib import Path
root=Path('/fixture')
for locale in ['', 'fr/', 'es/', 'pt-BR/']:
 p=root/locale/'docs';p.mkdir(parents=True)
 (p/'index.html').write_text('fixture-documentation '*1000)
(root/'index.html').write_text('fixture-root')
(root/'404.html').write_text('fixture-not-found')
(root/'empty').mkdir()
(root/'assets').mkdir()
(root/'assets/main.0123abcd.js').write_text('fixture-asset')
(root/'outside-link').symlink_to('/etc/passwd')
'''
try:
    docker('volume', 'create', volume)
    docker('run', '--rm', '--network', 'none', *limits,
           '--mount', f'type=volume,src={volume},dst=/fixture',
           '--entrypoint', 'python', helper, '-c', fixture_code)
    docker('run', '-d', '--name', name, '--network', 'none', *limits,
           '--tmpfs', '/tmp:rw,noexec,nosuid,nodev,size=32m,uid=65532,gid=65532,mode=0700',
           '--mount', f'type=volume,src={volume},dst=/srv,readonly', image)
    output = docker('run', '--rm', '--network', 'container:' + name, *limits,
                    '--user', '65532:65532', '--env', 'HOME=/tmp',
                    '--tmpfs', '/tmp:rw,noexec,nosuid,nodev,size=32m',
                    '--mount', f'type=bind,src={directory},dst=/tests,readonly',
                    '--entrypoint', 'python', helper, '-B', '/tests/http_checks.py')
    result = json.loads(output)
    metadata = json.loads(docker('inspect', name))[0]
    assert metadata['Config']['User'] == '65532:65532'
    assert metadata['HostConfig']['ReadonlyRootfs']
    assert metadata['HostConfig']['CapDrop'] == ['ALL']
    assert 'no-new-privileges' in metadata['HostConfig']['SecurityOpt']
    assert metadata['State']['Running']
    result['container_hardening_verified'] = True
    print(json.dumps(result, indent=2))
finally:
    subprocess.run(['docker', 'rm', '-f', name], capture_output=True, timeout=30)
    subprocess.run(['docker', 'volume', 'rm', volume], capture_output=True, timeout=30)
