# Make a USB stick

A laptop can start from the stick and become IchuOs. Take the stick out, start again, and Windows is back. Nothing is written to the laptop's own drive.

> **The stick is erased.** Copy anything you want to keep first.

## You need

- A USB stick of **16 GB or more**. USB 3 makes a big difference. IchuOs itself needs 1.3 GB, and the rest is for your child's things
- A PC with Windows, with [Docker Desktop](https://www.docker.com/products/docker-desktop/), about 10 GB free, and the IchuOs folder from [[Try it on Windows]]
- [Rufus](https://rufus.ie) (free, nothing to install) or [balenaEtcher](https://etcher.balena.io)
- A laptop with a 64-bit Intel or AMD processor, UEFI (nearly all since 2013) and 4 GB of memory. Tablets and laptops with an ARM or Snapdragon processor do not work

## Step 1. Make the system file

1. Start Docker Desktop.
2. Open the IchuOs folder in File Explorer. Click the address bar, type `powershell` and press Enter.
3. Type this and press Enter:

   ```powershell
   docker build -f system/Dockerfile --output system/out .
   ```

It takes 5 to 20 minutes. When it is done, the file is `system\out\ichuos.img`.

Want to see it first? Double-click **Try the laptop**. A pretend laptop opens in your web browser.

## Step 2. Put it on the stick

**With Rufus**

1. Plug in the stick. Unplug other sticks and outside drives, so you cannot pick the wrong one.
2. Open Rufus. Under **Device**, check the name and the size of the stick.
3. Press **SELECT** and choose `ichuos.img`.
4. Press **START**. Rufus warns that everything on the stick is erased. Check the name once more, then press **OK**.
5. Wait for **READY**, then close Rufus.

**With balenaEtcher:** Flash from file → `ichuos.img` → Select target → the stick → Flash.

Windows now may ask to **format** the stick, because it cannot read it. Choose **Cancel**. Then eject the stick.

## Step 3. Start the laptop from it

1. **If the laptop uses BitLocker or device encryption, find your recovery key first** at [account.microsoft.com/devices/recoverykey](https://account.microsoft.com/devices/recoverykey). Windows may ask for it later, above all if you change a setting in the BIOS.
2. Shut Windows down completely: hold **Shift** while you choose **Shut down**.
3. Plug in the stick.
4. Switch on and tap the boot menu key again and again:

   | Make | Boot menu | BIOS settings |
   |---|---|---|
   | Lenovo | `F12`, or the small Novo button | `F2` |
   | HP | `F9` (after `Esc`) | `F10` |
   | Dell | `F12` | `F2` |
   | Acer | `F12` (may need switching on in the BIOS) | `F2` |
   | Asus | `Esc` | `F2` |
   | Microsoft Surface | Hold volume down and switch on | Hold volume up |

   No luck? In Windows, hold **Shift** while you choose **Restart**, then **Use a device**.
5. Choose the stick. It may be called *USB*, *UEFI: …* or the name of its maker.

The logo appears, and then **Welcome to IchuOs**. The first start is slower, because the free space on the stick is made ready. Go on with [[First start]].

**Secure Boot can stay on.** If the laptop says the stick is not allowed, open the BIOS settings, find Secure Boot and allow the **Microsoft 3rd Party UEFI CA**. Some newer laptops have that switched off.

## Back to Windows

Switch IchuOs off with the power button at the top right of the home screen, pull out the stick, and switch on.

## Before you think about installing

Use the stick for a few days and check:

- [ ] Wi-Fi connects (**Parents → Laptop**)
- [ ] Touch works everywhere, also when the laptop is turned
- [ ] You can hear it, and the sound and brightness sliders work
- [ ] It sleeps and wakes up
- [ ] The battery lasts about as long as you expect

A stick is slower than a real drive, so it gets faster once installed. Something not working? See [[Help]], and please [tell us the laptop's model](https://github.com/IchuOs/6/issues).
