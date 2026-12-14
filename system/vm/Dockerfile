# A pretend laptop: runs ichuos.img and shows its screen in a web browser.
FROM debian:trixie-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends qemu-system-x86 qemu-utils qemu-system-modules-spice- ovmf novnc websockify kmod python3 socat ncat >/dev/null
COPY laptop.sh qmp.py page.html test.sh /
RUN cp /page.html /usr/share/novnc/index.html && chmod +x /laptop.sh /test.sh
CMD ["/laptop.sh"]
