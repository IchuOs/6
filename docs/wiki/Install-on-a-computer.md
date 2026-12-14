# From Windows to IchuOs, step by step

This takes you from a laptop with Windows (or with nothing at all on it) to a laptop that starts straight into IchuOs. You need no Linux, no commands and no second operating system.

<img src="../images/start.webp" alt="The blocks fall, the sun rises and IchuOs opens" width="640">

| | Step | Time | Erased |
|---|---|---|---|
| 1 | [Save what is on the laptop](#1-save-what-is-on-the-laptop) | 30 to 60 min | Nothing |
| 2 | [Make the stick on a Windows PC](#2-make-the-stick) | 10 to 30 min | The stick |
| 3 | [Start the laptop from the stick](#3-start-the-laptop-from-the-stick) | 5 min | Nothing |
| 4 | [Try it](#4-try-it-first) | As long as you like | Nothing |
| 5 | [Install](#5-install) | About 5 min | **Windows and everything on that laptop** |

> [!IMPORTANT]
> IchuOs is young. Installing was tested from start to finish in a **pretend laptop**: over Windows, on an empty drive, on a drive that is too small, and with the power cut in the middle. Very few real laptops have tried it, if any. So do steps 3 and 4 first. If something does not work on your laptop, you take out the stick and Windows is still there.

## What you need

- **The laptop.** A 64-bit Intel or AMD processor, 4 GB of memory, a drive of 8 GB or more, and UEFI (nearly everything since 2013). Laptops with an ARM or Snapdragon processor do not work
- **A PC with Windows 10 or 11** to make the stick. This may be the same laptop. It needs about 10 GB free, [Docker Desktop](https://www.docker.com/products/docker-desktop/) and [Node.js](https://nodejs.org)
- **A USB stick of 16 GB or more.** Everything on it is erased. USB 3 is much faster
- **A second stick or drive** for your copies from step 1

**The laptop has no system at all?** That is fine. Skip step 1.

## 1. Save what is on the laptop

Only if you plan to install. To just try IchuOs from the stick, you need only the BitLocker key.

**Your files.** Copy Documents, Pictures, Desktop and Downloads to another drive, or check that OneDrive says they are all uploaded. Open a few of the copies. Think of browser bookmarks, saved passwords and game saves as well.

**Your BitLocker key.** Many laptops lock the drive without saying so. Find the key at [account.microsoft.com/devices/recoverykey](https://account.microsoft.com/devices/recoverykey) and write it down.

**A way back to Windows.** You do not need a product key: Windows 10 and 11 remember the laptop and switch themselves on again. Make one of these:

| | What it is | How |
|---|---|---|
| **Windows stick** (recommended) | A clean Windows from Microsoft | On any PC, get the **Media Creation Tool** from [microsoft.com/software-download](https://www.microsoft.com/software-download) and use a stick of 8 GB or more |
| **Recovery drive** | Windows with the drivers of your laptop | On the laptop, search for **Create a recovery drive** and keep *Back up system files* on. It needs a stick of 32 GB and can take an hour |

Use another stick than the one for IchuOs.

## 2. Make the stick

1. Install **Docker Desktop** and **Node.js** with the standard choices. Open Docker once and wait until it runs.
2. On the [IchuOs page](https://github.com/IchuOs/6), press **Code → Download ZIP**. Right-click the file and choose **Extract all**.
3. Open the folder and double-click **Make a stick**.

   <img src="../images/stick-1.jpg" alt="The stick maker" width="640">

4. Press **Start**. The first time, IchuOs itself is made on your PC. That takes 5 to 20 minutes.
5. Plug in the stick. It appears by itself. Only USB sticks are shown, never the drive of your PC, and a very big one is left alone because it may be a backup drive.

   <img src="../images/stick-2.jpg" alt="Found your stick" width="640">

6. Check the name and the size, tick the box and **hold** the button. Windows asks if this may change your PC. Choose **Yes**. The writing is done by *Windows PowerShell*, so that is the name you see.
7. Watch it fill up. Every block is read back and checked.

   <img src="../images/stick-4.jpg" alt="Filling the stick" width="640">

8. Does Windows ask to **format** the stick? Choose **Cancel**. Windows cannot read it, and that is fine.

**Why Docker and Node.js?** IchuOs for laptops is not a finished download yet, so your PC puts it together itself, and Docker is the closed-off workshop for that. Node.js starts the window. They are needed only on the PC that makes the stick, never on the laptop. One stick works for every laptop, so this is done once.

Want to do it with Rufus or balenaEtcher? See [Make a USB stick](Make-a-USB-stick.md#by-hand).

## 3. Start the laptop from the stick

1. Switch the laptop off completely. In Windows, hold **Shift** while you choose **Shut down**.
2. Plug in the stick.
3. Switch on and tap this key again and again:

   | Make | Boot menu | BIOS settings |
   |---|---|---|
   | **Lenovo** | `F12`, or press the small **Novo** button (a tiny hole on some) and choose *Boot Menu* | `F2` |
   | **HP** | `F9`, or `Esc` and then `F9` | `F10` |
   | **Dell** | `F12` | `F2` |
   | **Acer** | `F12`. Nothing? Switch on *F12 Boot Menu* in the BIOS | `F2` |
   | **Asus** | `Esc` or `F8` | `F2` |
   | **Microsoft Surface** | Hold volume down and press power | Hold volume up and press power |

   On some keyboards you also hold `Fn`. With Windows running, this works too: hold **Shift**, choose **Restart**, then **Use a device**.
4. Choose the stick. It is called *USB*, *UEFI* or the name of its maker.

The blocks fall, the sun rises, and you see this:

<img src="../images/install-1.jpg" alt="Shall we make this an IchuOs computer?" width="640">

Secure Boot can stay on. If the laptop says the stick is not allowed, open the BIOS settings and, under Secure Boot, allow **Microsoft 3rd Party UEFI CA**.

## 4. Try it first

Press **Try it first**, type a name, choose a PIN and pick your city. Use it for an hour or a week. Open **Controls** at the top right, then **About → Check it**, and test everything:

<img src="../images/check-it.jpg" alt="Check sound, touch, camera, keyboard, drive and internet" width="640">

- [ ] Wi-Fi connects
- [ ] Touch works everywhere, also when the laptop is turned
- [ ] You can hear it, and the volume and brightness change
- [ ] It sleeps and wakes up

Not happy? Choose **Turn off**, take out the stick, switch on, and Windows is back as it was.

## 5. Install

> [!CAUTION]
> This erases Windows and every file on that laptop. Nobody can bring them back.

Put the laptop on its charger, and **unplug all other drives and memory cards**. Then nothing but the inside drive can be chosen.

 On the first page press **Install IchuOs**, or later go to **Parents → Laptop → Install**.

| | |
|---|---|
| **It looks at the laptop** first. Anything that does not fit is shown here.<br><br><img src="../images/install-2.jpg" alt="This laptop fits" width="400"> | **Choose the inside drive.** The stick you started from cannot be chosen by mistake.<br><br><img src="../images/install-3.jpg" alt="Where should IchuOs live?" width="400"> |
| **The last moment to stop.** On a new stick a sum comes first, so a child cannot get here alone. Tick the box, then **hold** the button for two seconds.<br><br><img src="../images/install-4.jpg" alt="This erases Windows" width="400"> | **It copies and checks every piece.** Leave the stick and the charger in.<br><br><img src="../images/install-5.jpg" alt="80 percent" width="400"> |

When it says **All done!**, press **Start IchuOs** and take out the stick when the screen goes dark.

<img src="../images/install-6.jpg" alt="All done" width="640">

The name, PIN, apps and progress from trying it come along. Go on with [First start](First-start.md), and keep the stick: it can repair the laptop or install another one.

## Questions

**Does it work on a laptop without any system, or with a new empty drive?** Yes. IchuOs brings everything it needs. Skip step 1.

**Can I keep Windows next to it?** Not on the inside drive. Keep IchuOs on the stick instead: with the stick in, it is IchuOs, and without it, Windows.

**The power went off while installing.** Start from the stick and install again. A half-finished drive never pretends to be finished.

**"None was found" instead of a drive.** Some laptops hide their drive behind *Intel RST* or *RAID*. In the BIOS settings, change the storage mode to **AHCI**, if it is there. Do this only when you are going to install, because Windows may not start afterwards.

**It still starts Windows, or says there is nothing to start.** Take out the stick. In the BIOS settings, put **IchuOs** or the inside drive first, and check that the mode is UEFI.

**How do I go back to Windows?** Start from the Windows stick of step 1 in the same way, choose **Custom**, delete all the parts on the drive, and press **Next**. That erases IchuOs and your child's progress.

## How the drive is divided

| Part | Size | What for |
|---|---|---|
| `ichuos-start` | 256 MB | Starts the laptop. Signed, so Secure Boot stays on |
| `ichuos-system` | 0.7 GB | The system. It can only be read, so a child, an app or a power cut cannot break it |
| `ichuos-data` | The rest | Your child's things, apps, Wi-Fi and your settings |

[Home](Home.md) · [First start](First-start.md) · [Help](Help.md)
