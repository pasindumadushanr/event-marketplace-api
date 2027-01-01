#!/usr/bin/env bash
# Installed by the operator, never executed from a downloaded image.
set -Eeuo pipefail
umask 077
case "${1:-}" in
  web) port=3000; path=/memories ;;
  api) port=3001; path=/health ;;
  *) exit 64 ;;
esac
name=nakathata-$1
base=/etc/nakathata
image=ghcr.io/pasindumadushanr/event-marketplace-$1:production
exec 9>/run/nakathata-deploy.lock
flock -w 120 9
test -s "$base/$1.env"
opts=()
if [[ $1 == api ]]; then
  test -d "$base/api-secrets"
  opts+=(--mount "type=bind,src=$base/api-secrets,dst=/etc/secrets,readonly")
fi
docker pull "$image"
id=$(docker image inspect --format '{{.Id}}' "$image")
[[ $id == sha256:* ]]
current=$(docker ps -a --filter "name=^/${name}$" --format '{{.Names}}')
if [[ -n $current ]]; then
  [[ $(docker inspect -f '{{.Config.Labels.nakathata_managed}}' "$name") == yes ]]
  if [[ $(docker inspect -f '{{.Image}}' "$name") == "$id" ]]; then exit 0; fi
fi
if [[ -f $base/$1.failed && $(<"$base/$1.failed") == "$id" ]]; then exit 1; fi
candidate=$name-candidate
# Fail before touching the live container if the candidate cannot be created.
docker create --name "$candidate" --label nakathata_managed=yes --init \
  --env-file "$base/$1.env" -e PORT="$port" -e HOSTNAME=0.0.0.0 \
  --security-opt=no-new-privileges --cap-drop ALL --memory 1536m \
  --log-driver local -p "127.0.0.1:$port:$port" "${opts[@]}" "$id"
healthy() {
  for attempt in {1..30}; do
    if [[ $(curl -s --max-time 3 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$path") == 200 ]]; then return 0; fi
    sleep 2
  done
  return 1
}
rollback() {
  trap - ERR INT TERM
  set +e
  docker rm -f "$candidate"
  if [[ -n $current ]]; then
    docker start "$name" && healthy || echo "ALERT: rollback failed" >&2
  fi
  echo "$id" > "$base/$1.failed"
  exit 1
}
trap rollback ERR INT TERM
if [[ -n $current ]]; then docker stop -t 30 "$name"; fi
docker start "$candidate"
healthy
docker update --restart unless-stopped "$candidate"
trap - ERR INT TERM
if [[ -n $current ]]; then docker rm "$name"; fi
docker rename "$candidate" "$name"
echo "Healthy: $name $id"
