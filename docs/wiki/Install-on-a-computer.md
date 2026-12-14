# Install on a computer

This makes IchuOs the only system on a laptop. **It erases Windows and every file on that computer. There is no undo.**

> IchuOs has no installer of its own yet. This guide copies the finished system onto the drive with a well-known free tool. It works in our pretend laptop, but has been tried on few real computers, if any. Do it on a spare laptop, and only after the [[USB stick|Make-a-USB-stick]] worked well on that same laptop.

Not sure? Stay with the stick. It does the same, and Windows stays.

## Before you begin

- [ ] IchuOs ran from the stick on **this** laptop, and Wi-Fi, touch and sound worked
- [ ] Photos, documents, passwords and anything else you want are copied to another place, and you opened a few of the copies to be sure
- [ ] You can go back to Windows: on any PC, make a Windows stick with Microsoft's [Media Creation Tool](https://www.microsoft.com/software-download). The license is normally tied to the laptop, so Windows activates itself again
- [ ] The laptop is on its charger
- [ ] All other drives and memory cards are unplugged

## You need

- `ichuos.img` from step 1 of [[Make a USB stick]]
- **Stick 1:** 8 GB or more, for Ubuntu. It is erased
- **Stick 2:** 4 GB or more, to carry `ichuos.img`. Format it as **exFAT** in Windows, then copy the file onto it

Ubuntu is only a helper here. It runs from the stick and is never installed.

## Step 1. Make the Ubuntu stick

1. Download [Ubuntu Desktop](https://ubuntu.com/download/desktop), the file that ends in `.iso`.
2. Open [Rufus](https://rufus.ie), choose stick 1 and the Ubuntu file, and press **START**. If it asks, keep **ISO Image mode**.

## Step 2. Start Ubuntu on the laptop

1. Plug in stick 1 and start from it, in the same way as [before](Make-a-USB-stick#step-3-start-the-laptop-from-it).
2. Choose **Try or Install Ubuntu**. When the welcome window comes, choose **Try Ubuntu**, or close it. **Do not choose Install.**
3. Plug in stick 2.

## Step 3. Find the right drive

1. Open the app **Disks**.
2. On the left, find the laptop's **own** drive. It usually has the size the laptop was sold with, such as 128 GB or 256 GB, and a name with *SSD*, *NVMe* or *eMMC*. The sticks are there too, with their own sizes.
3. Read the name, the size and the address (such as `/dev/nvme0n1`, `/dev/sda` or `/dev/mmcblk0`) and write them down.

If two drives look alike, stop and unplug until you are certain.

## Step 4. Copy IchuOs onto it

**This is the moment everything on the laptop is erased.**

1. In **Disks**, click the laptop's own drive on the left.
2. Open the menu at the top right (⋮) and choose **Restore Disk Image…**
3. Choose `ichuos.img` on stick 2.
4. Check name and size once more. Press **Start Restoring…**, then **Restore**.
5. Wait until it is done. It takes a few minutes.

<details>
<summary>The same on the command line, for people who know it</summary>

```sh
lsblk -o NAME,SIZE,MODEL,TRAN      # find the laptop's own drive; nvme0n1 is only an example
sudo dd if=/media/ubuntu/STICK/ichuos.img of=/dev/nvme0n1 bs=4M conv=fsync status=progress
```

`of=` is the whole drive, not a part of it (`nvme0n1`, not `nvme0n1p1`). A wrong letter erases the wrong drive.

</details>

## Step 5. Start IchuOs

1. Shut Ubuntu down. Take out **both** sticks, **and the IchuOs stick too**. The laptop cannot tell the stick and the drive apart when both hold IchuOs.
2. Switch on. The first start makes the data part as big as the drive, so it can take a minute.
3. Go on with [[First start]].

Does it say there is nothing to start? Open the BIOS settings, choose the inside drive as the first to start from, and check that the mode is **UEFI**, not Legacy or CSM.

## How the drive is divided

| Part | Size | What for |
|---|---|---|
| `ichuos-start` | 256 MB | Starts the laptop. Signed, so Secure Boot stays on |
| `ichuos-system` | 0.8 GB | The system. It can only be read, so a child, an app or a power cut cannot break it |
| `ichuos-data` | The rest | Your child's things, apps, Wi-Fi and your settings |

## Back to Windows

Start from the Windows stick you made, and follow Microsoft's steps. Delete the three IchuOs parts when it asks where to install. That erases IchuOs and your child's progress.
