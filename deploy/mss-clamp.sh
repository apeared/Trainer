#!/usr/bin/env bash
# Keeps TCP packets small enough for Iranian networks that silently drop large ones (the site then
# times out with ERR_TIMED_OUT on some networks only). Installs a systemd service that sets the rule on
# every boot. Run as root; safe to run again. MSS=1300 ./mss-clamp.sh for a smaller size, MSS=0 to remove.
set -euo pipefail
MSS="${MSS:-1360}"
RULE="POSTROUTING -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --set-mss"

# Drop any earlier copies of the rule (whatever size), then add the current one.
while read -r size; do
  iptables -t mangle -D $RULE "$size"
done < <(iptables -t mangle -S POSTROUTING | sed -n 's/.*TCPMSS --set-mss \([0-9]*\).*/\1/p')

if [ "$MSS" = "0" ]; then
  systemctl disable --now baseline-mss.service 2>/dev/null || true
  rm -f /etc/systemd/system/baseline-mss.service
  systemctl daemon-reload
  echo "MSS clamping removed."
  exit 0
fi

cat > /etc/systemd/system/baseline-mss.service <<UNIT
[Unit]
Description=Baseline: clamp TCP MSS to $MSS (networks that drop large packets)
After=network-online.target docker.service
Wants=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/bin/sh -c 'iptables -t mangle -C $RULE $MSS 2>/dev/null || iptables -t mangle -A $RULE $MSS'
ExecStop=/bin/sh -c 'iptables -t mangle -D $RULE $MSS 2>/dev/null || true'

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable baseline-mss.service >/dev/null 2>&1
systemctl restart baseline-mss.service
echo "MSS clamping on ($MSS), also after reboots:"
iptables -t mangle -S POSTROUTING | grep TCPMSS || true
