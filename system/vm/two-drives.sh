#!/bin/sh
# For testing the installer: a pretend laptop with ichuos.img in a USB stick and another drive inside.
#   two-drives.sh stick   starts with the stick in        two-drives.sh drive   starts without it
# INSIDE=empty|windows|small says what the inside drive is when it is made. Pictures and keys: qmp.py. The drives are in /disk.
set -e
modprobe kvm_amd 2>/dev/null || modprobe kvm_intel 2>/dev/null || true
[ -e /dev/kvm ] || mknod /dev/kvm c 10 232 2>/dev/null || true
fast="-accel tcg"; [ -w /dev/kvm ] && fast="-accel kvm -cpu host"
if [ ! -f /disk/inside.raw ]; then
  case "${INSIDE:-empty}" in small) size=4G;; *) size=24G;; esac
  truncate -s $size /disk/inside.raw
  if [ "$INSIDE" = windows ]; then # looks like a Windows drive: a start partition, the reserved one, and a big one with the NTFS mark
    printf 'label: gpt\nsize=100MiB, type=U, name="EFI system partition"\nsize=16MiB, type=E3C9E316-0B5C-4DB8-817D-F92DF00215AE, name="Microsoft reserved partition"\ntype=EBD0A0A2-B9E5-4433-87C0-68B6B72699C7, name="Basic data partition"\n' | sfdisk -q /disk/inside.raw
    printf '\353R\220NTFS    \000\002\010\000\000\000\000\000\000\370\000\000?\000\377\000\000\010\000\000\000\000\000\000\200\000\200\000\377\377\057\000\000\000\000\000\000\000\014\000\000\000\000\000\002\000\000\000\000\000\000\000\366\000\000\000\001\000\000\000' | dd of=/disk/inside.raw bs=1 seek=$((117 * 1048576)) conv=notrunc status=none
    printf '\125\252' | dd of=/disk/inside.raw bs=1 seek=$((117 * 1048576 + 510)) conv=notrunc status=none
    echo "a photo" | dd of=/disk/inside.raw bs=1M seek=5000 conv=notrunc status=none
  fi
fi
[ -f /disk/stick.qcow2 ] || { qemu-img create -q -f qcow2 -b /image/ichuos.img -F raw /disk/stick.qcow2 16G; }
[ -f /disk/vars.fd ] || cp /usr/share/OVMF/OVMF_VARS_4M.ms.fd /disk/vars.fd
stick="-drive file=/disk/stick.qcow2,if=none,id=s,format=qcow2 -device usb-storage,bus=x.0,drive=s,removable=on" # no bootindex: that would make the start list new every time, which no real laptop does
[ "$1" = drive ] && stick=""
rm -f /tmp/qmp
exec qemu-system-x86_64 -name IchuOs $fast -machine q35,smm=on -smp 4 -m 4096 -global driver=cfi.pflash01,property=secure,value=on \
  -drive if=pflash,format=raw,unit=0,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.ms.fd -drive if=pflash,format=raw,unit=1,file=/disk/vars.fd \
  -device qemu-xhci,id=x $stick -drive file=/disk/inside.raw,if=none,id=n,format=raw,discard=unmap -device nvme,drive=n,serial=inside1 \
  -device virtio-vga,xres=1366,yres=768,edid=on -device usb-tablet,bus=x.0 -device usb-kbd,bus=x.0 -nic user,model=virtio-net-pci \
  -audiodev none,id=a -device ich9-intel-hda -device hda-duplex,audiodev=a -display none -qmp unix:/tmp/qmp,server=on,wait=off $MORE
