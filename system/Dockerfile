# Makes ichuos.img: the whole IchuOs system as one disk, for the pretend laptop, a USB stick, and later the laptop itself.
#   docker build -f system/Dockerfile --output system/out .

FROM node:24-slim AS window
WORKDIR /w
COPY shell/engines/electron/package.json shell/engines/electron/package-lock.json ./
RUN apt-get update -qq && apt-get install -y -qq ca-certificates unzip >/dev/null && npm ci --no-audit --no-fund && for i in 1 2 3 4; do timeout 150 node node_modules/electron/install.js && break; done && test -x node_modules/electron/dist/electron

# The AI helper's library and the listener for reading aloud, which works without the internet. Debian trixie has the same Python 3.13.
FROM python:3.13-slim AS libs
RUN pip install --no-cache-dir --quiet --root-user-action=ignore --target /libs anthropic==2.20.0 pocketsphinx==5.1.1

# The picture that stays on the screen between the start screen and IchuOs
FROM debian:trixie-slim AS splash
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends gcc libc6-dev libwayland-dev libwayland-bin wayland-protocols python3-pil >/dev/null
COPY system/boot/splash.c system/boot/last.png /s/
RUN cd /s && X=/usr/share/wayland-protocols/stable/xdg-shell/xdg-shell.xml && wayland-scanner client-header $X xdg-shell.h && wayland-scanner private-code $X xdg-shell.c \
 && gcc -O2 -Wall -o splash splash.c xdg-shell.c -lwayland-client \
 && python3 -c "from PIL import Image; i = Image.open('last.png').convert('RGBA'); assert i.size == (1600, 900); open('last.raw', 'wb').write(i.tobytes('raw', 'BGRA'))"

FROM debian:trixie-slim AS root
ENV DEBIAN_FRONTEND=noninteractive
RUN sed -i 's/^Components: .*/Components: main non-free-firmware/' /etc/apt/sources.list.d/debian.sources \
 && echo 'deb http://deb.debian.org/debian trixie-backports main non-free-firmware' > /etc/apt/sources.list.d/backports.list \
 && echo 'APT::Install-Recommends "0";' > /etc/apt/apt.conf.d/90small
# (-q and not -qq: then apt says what it downloads, and system/build.mjs can show it)
# The machine: kernel and drivers for a new laptop, from backports
RUN apt-get update -qq && apt-get install -y -q systemd systemd-sysv udev dbus dbus-user-session polkitd libpam-systemd initramfs-tools zstd kmod fdisk e2fsprogs parted nftables systemd-timesyncd tzdata plymouth ca-certificates iproute2 dosfstools efibootmgr \
 && echo 'MODULES=most' > /etc/initramfs-tools/conf.d/ichuos && printf 'squashfs\noverlay\nuas\nusb_storage\nvirtio_gpu\ni915\nxe\n' >> /etc/initramfs-tools/modules \
 && apt-get install -y -q -t trixie-backports linux-image-amd64 firmware-iwlwifi firmware-realtek firmware-mediatek firmware-atheros firmware-intel-graphics firmware-intel-misc firmware-misc-nonfree intel-microcode firmware-sof-signed
# The screen, sound and Wi-Fi, and what the window program needs
RUN apt-get install -y -q cage wlr-randr swayidle iio-sensor-proxy brightnessctl network-manager wpasupplicant wireless-regdb pipewire pipewire-pulse pipewire-alsa wireplumber alsa-ucm-conf \
    speech-dispatcher speech-dispatcher-espeak-ng espeak-ng python3 mesa-vulkan-drivers libgl1-mesa-dri libegl1 libgles2 intel-media-va-driver \
    libnss3 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libgtk-3-0t64 libgbm1 libasound2t64 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libxfixes3 libpango-1.0-0 libcairo2 libatspi2.0-0t64 libnotify4 libxss1 fonts-noto-core fonts-noto-color-emoji
COPY --from=window /w/node_modules/electron/dist /opt/ichuos/electron
COPY --from=libs /libs /usr/local/lib/python3.13/dist-packages
COPY app/ichuos.py app/claude_apps.py app/market.py app/moved.py app/device.py app/receive.py app/helper.py app/phone.py app/phone.html app/hear.py /opt/ichuos/app/
COPY app/web /opt/ichuos/app/web
COPY app/starter /opt/ichuos/app/starter
COPY shell/engines/electron/main.js shell/engines/electron/preload.js shell/engines/electron/site.js shell/engines/electron/rules.js shell/engines/electron/icon.png shell/engines/electron/package.json /opt/ichuos/window/
COPY system/version /opt/ichuos/version
COPY --from=splash /s/splash /s/last.raw /opt/ichuos/splash/
COPY system/files /
RUN useradd --create-home --uid 1000 --groups video,render,audio,input --shell /usr/sbin/nologin ichu && passwd -l root >/dev/null \
 && chmod 755 /opt/ichuos/bin/* /etc/initramfs-tools/scripts/init-bottom/ichuos && mkdir -p /data \
 && find /etc/systemd /etc/modprobe.d /etc/sysctl.d /etc/polkit-1 /etc/NetworkManager/conf.d /etc/nftables.conf /usr/share/plymouth/themes/ichuos /opt/ichuos/app /opt/ichuos/window -type f -exec chmod 644 {} + \
 && systemctl enable ichuos-grow ichuos-data ichuos-live ichuos-install ichuos ichuos-screen NetworkManager nftables systemd-timesyncd \
 && systemctl mask getty@.service autovt@.service serial-getty@.service getty.target console-getty.service apt-daily.timer apt-daily-upgrade.timer dpkg-db-backup.timer NetworkManager-wait-online.service \
 && systemctl set-default graphical.target && plymouth-set-default-theme ichuos \
 && echo RESUME=none > /etc/initramfs-tools/conf.d/resume && update-initramfs -u -k all && cp /boot/vmlinuz-* /opt/vmlinuz && cp /boot/initrd.img-* /opt/initrd.img

FROM debian:trixie-slim AS maker
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends squashfs-tools dosfstools mtools fdisk e2fsprogs uuid-runtime shim-signed grub-efi-amd64-signed >/dev/null
COPY --from=root / /root-of-it
COPY system/make-image.sh /
RUN sh /make-image.sh

FROM scratch
COPY --from=maker /out/ /
