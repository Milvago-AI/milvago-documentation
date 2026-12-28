#!/usr/bin/env bash
# Documentation bench: a fresh probe inside an isolated Docker network, driven by Playwright.
#   FLYBY_IMAGE=<image> PLAYWRIGHT_MODULES=<dir with node_modules> ./lab.sh start|traffic|shots <phase>|stop
# Nothing is published on the host and the network has no way out.
set -euo pipefail
export MSYS_NO_PATHCONV=1
here=$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd)); repo=${here%/tools/*}
name=${LAB_NAME:-flyby-docs}; net=${LAB_NET:-$name-net}
work=${LAB_WORK:?set LAB_WORK to a scratch directory outside the repository}
run() { docker run -d --name "$name-$1" --network "$net" --ip "$2" "${@:3}"; }

case ${1:-} in
start)
  mkdir -p "$work"
  docker network inspect "$net" >/dev/null 2>&1 || docker network create --internal --subnet 192.0.2.0/24 --gateway 192.0.2.254 "$net"
  docker volume create "$name-data"
  run upstream 192.0.2.53 flyby-docs-lab upstream
  # Same options as the installation page, without the published ports.
  docker run -d --name "$name-probe" --network "$net" --ip 192.0.2.10 \
    --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
    --security-opt no-new-privileges --memory 4g -v "$name-data:/data" "${FLYBY_IMAGE:?}"
  until docker logs "$name-probe" 2>&1 | grep -q '"token"'; do sleep 1; done
  ;;
traffic) # after the assistant and the "dns" phase, which saves the downloaded files in $work/dns
  run bind 192.0.2.21 -v "$work/dns:/dns:ro" --entrypoint sh flyby-docs-lab -c \
    'printf "options { directory \"/tmp\"; recursion yes; allow-query { any; }; dnssec-validation no; listen-on-v6 { none; }; forwarders { 192.0.2.53; }; };\ninclude \"/dns/bind.conf\";\n" > /tmp/named.conf && named-checkconf /tmp/named.conf && exec named -g -c /tmp/named.conf'
  run unbound 192.0.2.22 -v "$work/dns:/dns:ro" --entrypoint sh flyby-docs-lab -c \
    'printf "server:\n interface: 0.0.0.0\n access-control: 0.0.0.0/0 allow\n module-config: \"iterator\"\n do-ip6: no\n use-syslog: no\n chroot: \"\"\n username: \"\"\ninclude: /dns/unbound.conf\nforward-zone:\n name: \".\"\n forward-addr: 192.0.2.53\n" > /tmp/unbound.conf && unbound-checkconf /tmp/unbound.conf && exec unbound -d -c /tmp/unbound.conf'
  run dnsmasq 192.0.2.23 -v "$work/dns:/dns:ro" --entrypoint sh flyby-docs-lab -c \
    'printf "no-resolv\nserver=192.0.2.53\nconf-file=/dns/dnsmasq.conf\n" > /tmp/d.conf && dnsmasq --test -C /tmp/d.conf && exec dnsmasq -k -C /tmp/d.conf'
  run firewall1 192.0.2.1 flyby-docs-lab firewall v9
  run firewall2 192.0.2.2 flyby-docs-lab firewall ipfix
  run office 192.0.2.50 flyby-docs-lab workstation 192.0.2.21 192.0.2.22 192.0.2.23
  ;;
shots)
  token=$(docker logs "$name-probe" 2>&1 | sed -n 's/.*"token":"\([^"]*\)".*/\1/p' | tail -1)
  docker run --rm --network "$net" --ip "${LAB_IP:-192.0.2.100}" --shm-size 1g -e SETUP_TOKEN="$token" -e PROBE_URL -e PROBE_USER -e WORK=/work -e LANGS="${LANGS:-en,fr,es,pt-BR}" \
    -v "$here:/lab:ro" -v "${PLAYWRIGHT_MODULES:?}/node_modules:/node_modules:ro" -v "$work:/work" -v "$repo/static/img/flyby:/out" \
    mcr.microsoft.com/playwright:v1.58.2-noble node /lab/capture.mjs "$2"
  ;;
stop)
  docker rm -f $(docker ps -aq --filter "name=^$name-") ; docker network rm "$net"; docker volume rm "$name-data"
  ;;
*) sed -n 2,4p "$0"; exit 2 ;;
esac
