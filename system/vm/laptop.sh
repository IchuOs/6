#!/bin/sh
# /image holds ichuos.img, /disk keeps this pretend laptop's own disk between starts.
set -e
modprobe kvm_amd 2>/dev/null || modprobe kvm_intel 2>/dev/null || true
[ -e /dev/kvm ] || mknod /dev/kvm c 10 232 2>/dev/null || true
fast="-accel tcg"; [ -w /dev/kvm ] && grep -q kvm /proc/misc && fast="-accel kvm -cpu host" || echo "No hardware help: this will be slow."
stamp=$(stat -c %Y-%s /image/ichuos.img)
if [ ! -f /disk/laptop.qcow2 ] || [ "$(cat /disk/made-from 2>/dev/null)" != "$stamp" ]; then
  # A new build starts with an empty pretend laptop. (A real laptop keeps its data: it gets updates instead.)
  echo "Getting the disk ready..."
  qemu-img convert -f raw -O qcow2 /image/ichuos.img /disk/new.qcow2
  qemu-img resize -q /disk/new.qcow2 16G
  mv /disk/new.qcow2 /disk/laptop.qcow2; echo "$stamp" > /disk/made-from
fi
[ -f /disk/vars.fd ] || cp /usr/share/OVMF/OVMF_VARS_4M.ms.fd /disk/vars.fd
websockify --web /usr/share/novnc 6080 127.0.0.1:5900 >/dev/null 2>&1 &
W=${WIDTH:-1366} H=${HEIGHT:-768}
start() {
  exec qemu-system-x86_64 -name IchuOs $fast -machine q35,smm=on -smp "${CPUS:-4}" -m "${MEMORY:-4096}" \
    -global driver=cfi.pflash01,property=secure,value=on \
    -drive if=pflash,format=raw,unit=0,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.ms.fd -drive if=pflash,format=raw,unit=1,file=/disk/vars.fd \
    -drive file=/disk/laptop.qcow2,if=none,id=d,format=qcow2 -device virtio-blk-pci,drive=d,bootindex=1 \
    -device virtio-vga,xres=$W,yres=$H,edid=on -device qemu-xhci -device usb-tablet -device usb-kbd \
    -nic user,model=virtio-net-pci,hostfwd=tcp::4790-:4790,hostfwd=tcp::4791-:4791 -audiodev none,id=a -device ich9-intel-hda -device hda-duplex,audiodev=a \
    -vnc 127.0.0.1:0 -qmp unix:/tmp/qmp,server=on,wait=off "$@"
}
# DEBUG=1 starts the same system without the hidden messages, and writes them to the log.
if [ -n "$DEBUG" ]; then
  line=$(sed 's/quiet splash loglevel=3//; s/systemd.show_status=false//' /image/cmdline)
  start -kernel /image/vmlinuz -initrd /image/initrd.img -append "$line console=ttyS0 systemd.journald.forward_to_console=1 systemd.debug_shell=ttyS1 $LINE" -serial file:/tmp/log -serial unix:/tmp/shell,server=on,wait=off
fi
start
