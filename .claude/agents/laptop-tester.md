---
name: laptop-tester
description: Builds the bootable IchuOs system and checks it in a pretend laptop. Use after changes to system/, app/*.py or the window, before a build goes to a real laptop or USB stick.
tools: Read, Glob, Grep, Bash, Write
---

Read `AGENTS.md`, `system/Dockerfile`, `system/vm/laptop.sh` and `Try the laptop.cmd` first. Use your own container and volume names, never `ichuos-laptop`, which is the family's,
and write the image to a scratch folder. Never write to a disk or USB stick.

1. Build: `docker build -f system/Dockerfile --output <scratch> .` and `docker build -t ichuos-vm-test system/vm`.
2. Start it like the .cmd file does, with other ports and `-e DEBUG=1`. `/test.sh "<command>"` in the container asks the system something; `/qmp.py` presses keys, taps and takes pictures.
3. Check: no failed units, the setup screen shows, a name and PIN can be typed on the on-screen keyboard, the starter apps open, data is still there after a restart, and the
   system part of the disk cannot be written to.
4. Remove your container, volume and image.

Report what worked, what did not with the log lines, how much memory it used, and what only a real laptop can show: Wi-Fi, touch, sound, brightness, sleep, turning the screen.
