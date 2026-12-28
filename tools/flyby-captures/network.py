"""Simulated network for the documentation bench. Fictional data, documentation addresses.

  network.py upstream              DNS resolver that answers every name
  network.py firewall v9|ipfix     flow exporter (IPFIX adds application names)
  network.py nat                   exporter placed after address translation
  network.py workstation <dns>...  DNS queries of an office
"""
import random
import socket
import struct
import sys
import time

PROBE = "192.0.2.10"
# Addresses of a prefix used by one vendor only: the probe may attribute their volume.
EXCLUSIVE = {"claude.ai": "160.79.104.10", "api.anthropic.com": "160.79.104.20"}
NAMES = [("chatgpt.com", 30), ("copilot.microsoft.com", 22), ("claude.ai", 20), ("gemini.google.com", 16),
         ("deepl.com", 14), ("githubcopilot.com", 10), ("perplexity.ai", 6), ("api.anthropic.com", 5),
         ("notebooklm.google.com", 3), ("chat.mistral.ai", 3)]
RARE = ["midjourney.com", "suno.com"]  # one lookup each: isolated hints


def answer(query):
    end = 12
    labels = []
    while query[end]:
        labels.append(query[end + 1:end + 1 + query[end]].decode("ascii", "replace").lower())
        end += query[end] + 1
    name, kind = ".".join(labels), struct.unpack("!H", query[end + 1:end + 3])[0]
    rr = b""
    if kind == 1:
        address = EXCLUSIVE.get(name, "203.0.113.%d" % (sum(name.encode()) % 250 + 1))
        rr = struct.pack("!HHHIH", 0xC00C, 1, 1, 300, 4) + socket.inet_aton(address)
    return query[:2] + struct.pack("!HHHHH", 0x8180, 1, 1 if rr else 0, 0, 0) + query[12:end + 5] + rr


def upstream():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.bind(("", 53))
    while True:
        data, peer = s.recvfrom(4096)
        try:
            s.sendto(answer(data), peer)
        except (IndexError, struct.error):
            pass


def workstation(servers):
    def ask(name, server):
        q = struct.pack("!HHHHHH", random.randrange(65536), 0x0100, 1, 0, 0, 0)
        q += b"".join(bytes([len(x)]) + x.encode() for x in name.split(".")) + b"\0" + struct.pack("!HH", 1, 1)
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(3)
        s.sendto(q, (server, 53))
        try:
            s.recv(4096)
        except OSError:
            pass
        s.close()
    time.sleep(5)
    for name in RARE:
        for server in servers:
            ask(name, server)
    names, weights = zip(*NAMES)
    while True:
        ask(random.choices(names, weights)[0], random.choice(servers))
        time.sleep(random.uniform(1, 5))


def record(src, dst, sport, dport, sent, app, ipfix):
    packets = max(4, sent // 900)
    head = socket.inet_aton(src) + socket.inet_aton(dst) + struct.pack("!HHBB", sport, dport, 6, 0x1B)
    if ipfix:
        now = int(time.time())
        return head + struct.pack("!QQII", sent, packets, now - 20, now) + bytes([len(app)]) + app.encode()
    up = uptime()
    return head + struct.pack("!IIII", sent, packets, max(0, up - 20000), up)


START = time.time() - 3600


def uptime():
    return int((time.time() - START) * 1000)


def firewall(ipfix, nat=False):
    base = [(8, 4), (12, 4), (7, 2), (11, 2), (4, 1), (6, 1)]
    fields = base + ([(1, 8), (2, 8), (150, 4), (151, 4), (96, 0xFFFF)] if ipfix else [(1, 4), (2, 4), (22, 4), (21, 4)])
    template = struct.pack("!HH", 300, len(fields)) + b"".join(struct.pack("!HH", *f) for f in fields)
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sequence = 0
    while True:
        records = []
        for _ in range(random.randint(4, 12)):
            src = "198.51.100.7" if nat else "10.%d.0.%d" % (30 if ipfix else 20, random.randint(10, 34))
            choice = random.random()
            if choice < 0.12:
                dst, app = "1.1.1.1", ""
            elif choice < 0.4:
                dst, app = "203.0.113.200", "" if not ipfix else random.choice(["web-browsing", "ssl"])
            elif ipfix:
                dst, app = "203.0.113.%d" % random.randint(1, 90), random.choice(["OpenAI.ChatGPT", "OpenAI.ChatGPT", "Microsoft.Copilot"])
            else:
                dst, app = random.choice([EXCLUSIVE["claude.ai"]] * 4 + [EXCLUSIVE["api.anthropic.com"]]), ""
            port = random.randint(49152, 65535)
            records.append(record(src, dst, port, 443, random.randint(6000, 90000), app, ipfix))
            records.append(record(dst, src, 443, port, random.randint(20000, 400000), app, ipfix))
        body = b"".join(records)
        now = int(time.time())
        if ipfix:
            sets = struct.pack("!HH", 2, 4 + len(template)) + template + struct.pack("!HH", 300, 4 + len(body)) + body
            message = struct.pack("!HHIII", 10, 16 + len(sets), now, sequence, 1) + sets
            sequence += len(records)
        else:
            body += b"\0" * (-len(body) % 4)
            sets = struct.pack("!HH", 0, 4 + len(template)) + template + struct.pack("!HH", 300, 4 + len(body)) + body
            message = struct.pack("!HHIIII", 9, 1 + len(records), uptime(), now, sequence, 1) + sets
            sequence += 1
        s.sendto(message, (PROBE, 4739 if ipfix else 2055))
        time.sleep(random.uniform(1, 4))


role = sys.argv[1]
if role == "upstream":
    upstream()
elif role == "workstation":
    workstation(sys.argv[2:])
elif role == "nat":
    firewall(False, nat=True)
else:
    firewall(sys.argv[2] == "ipfix")
