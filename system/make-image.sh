#!/bin/sh
# Puts the finished system into one disk image: a start partition (signed, so Secure Boot can stay on), the system, and the child's data.
set -eu
R=/root-of-it; O=/out; T=/tmp/make; mkdir -p $O $T
# Docker keeps its own versions of these during a build.
ln -sfn /run/NetworkManager/resolv.conf $R/etc/resolv.conf
echo ichuos > $R/etc/hostname
printf '127.0.0.1 localhost ichuos\n::1 localhost\n' > $R/etc/hosts
: > $R/etc/machine-id
mkdir -p $R/data $R/proc $R/sys $R/dev $R/run $R/tmp; chmod 1777 $R/tmp
# Left out: things only needed while building
mksquashfs $R $T/root.sqfs -comp zstd -Xcompression-level 15 -noappend -quiet -no-progress -wildcards -e \
  'boot/*' 'opt/vmlinuz' 'opt/initrd.img' 'var/cache/*' 'var/lib/apt/lists/*' 'var/log/*' 'usr/share/doc/*' 'usr/share/man/*' 'tmp/*' '.dockerenv' 'root/.*cache*'

DISK=$(uuidgen) ESP=$(uuidgen) ROOT=$(uuidgen) DATA=$(uuidgen)
LINE="root=PARTUUID=$ROOT rootfstype=squashfs ro ichu.data=$DATA panic=15 quiet splash loglevel=3 rd.udev.log_level=3 systemd.show_status=false vt.global_cursor_default=0"
cat > $T/grub.cfg <<G
set timeout=0
set timeout_style=hidden
search --no-floppy --file --set=root /ichuos/$ROOT
linux /ichuos/vmlinuz $LINE
initrd /ichuos/initrd.img
boot
G
MB=1048576; size() { echo $(( ($(stat -c %s "$1") + MB - 1) / MB )); }
E=256; S=$(( $(size $T/root.sqfs) + 8 )); D=256
truncate -s ${E}M $T/esp; mkfs.vfat -F 32 -n ICHUOS $T/esp >/dev/null
mmd -i $T/esp ::/EFI ::/EFI/BOOT ::/EFI/debian ::/ichuos
mcopy -i $T/esp /usr/lib/shim/shimx64.efi.signed ::/EFI/BOOT/BOOTX64.EFI
mcopy -i $T/esp /usr/lib/shim/mmx64.efi.signed ::/EFI/BOOT/mmx64.efi
mcopy -i $T/esp /usr/lib/grub/x86_64-efi-signed/grubx64.efi.signed ::/EFI/BOOT/grubx64.efi
mcopy -i $T/esp $T/grub.cfg ::/EFI/debian/grub.cfg
mcopy -i $T/esp $R/opt/vmlinuz $R/opt/initrd.img ::/ichuos/
echo ichuos > $T/mark; mcopy -i $T/esp $T/mark ::/ichuos/$ROOT
truncate -s ${D}M $T/data.ext4; mkfs.ext4 -q -L ichuos-new $T/data.ext4

I=$O/ichuos.img; truncate -s $((E + S + D + 2))M $I
sfdisk -q $I <<P
label: gpt
label-id: $DISK
start=1MiB, size=${E}MiB, type=U, uuid=$ESP, name=ichuos-start
size=${S}MiB, type=4F68BCE3-E8CD-4DB1-96E7-FBCAF984B709, uuid=$ROOT, name=ichuos-system
size=${D}MiB, type=L, uuid=$DATA, name=ichuos-data
P
put() { dd if="$1" of=$I bs=1M seek="$2" conv=notrunc,sparse status=none; }
put $T/esp 1; put $T/root.sqfs $((1 + E)); put $T/data.ext4 $((1 + E + S))
cp $R/opt/vmlinuz $R/opt/initrd.img $R/opt/ichuos/version $O/; echo "$LINE" > $O/cmdline
sfdisk -l $I; ls -lh $O
