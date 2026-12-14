# Make a USB stick

A laptop can start from the stick and become IchuOs. Take the stick out, start again, and whatever was on the laptop is back. The same stick can also [install IchuOs](Install-on-a-computer.md), and one stick is enough for as many laptops as you like.

> **The stick is erased.** Copy anything you want to keep first.

## With the stick maker

You need Windows 10 or 11, [Docker Desktop](https://www.docker.com/products/docker-desktop/), [Node.js](https://nodejs.org), about 10 GB free, and a stick of **16 GB or more**.

1. Get the IchuOs folder: **Code → Download ZIP** on the [IchuOs page](https://github.com/IchuOs/6), then **Extract all**.
2. Double-click **Make a stick** and press **Start**.
3. Plug in the stick, check its name and size, and hold the button. Windows asks for your **Yes**.
4. Wait until it says **Your stick is ready**. It also shows which key to press on your laptop.

<img src="../images/stick-4.jpg" alt="The stick fills with blocks" width="640">
<img src="../images/stick-5.jpg" alt="Your stick is ready" width="640">

How it keeps you safe:

- It shows only USB sticks between 14 and 300 GB. The drive with Windows can never be chosen.
- Right before it erases, it checks again that this is still the stick you chose.
- It reads everything back. A stick that does not keep what was written is refused.
- The part that makes a stick startable is written last, so a half-made stick never looks finished.

> The stick maker is new. Its writing and checking were tested with a pretend stick, not yet with many real ones. Does it stop with an error? Use the way below, and [tell us](https://github.com/IchuOs/6/issues).

## By hand

1. Start Docker Desktop. Open the IchuOs folder in File Explorer, click the address bar, type `powershell` and press Enter. Then type:

   ```powershell
   docker build -f system/Dockerfile --output system/out .
   ```

   After 5 to 20 minutes the file is `system\out\ichuos.img`.
2. Open [Rufus](https://rufus.ie) or [balenaEtcher](https://etcher.balena.io).
   - **Rufus:** check the name and size under **Device**, press **SELECT**, choose `ichuos.img`, then **START**.
   - **balenaEtcher:** **Flash from file**, choose `ichuos.img`, **Select target**, then **Flash**.
3. If Windows asks to **format** the stick, choose **Cancel**.

Want to see it first, without a stick? Double-click **Try the laptop**. A pretend laptop opens in your web browser.

## Use it

Plug it into a laptop that is switched off, switch on, and keep tapping the key for the boot menu: `F12` on Lenovo, Dell and Acer, `F9` on HP, `Esc` on Asus. The [whole table is here](Install-on-a-computer.md#3-start-the-laptop-from-the-stick).

If the laptop uses BitLocker, find your key first at [account.microsoft.com/devices/recoverykey](https://account.microsoft.com/devices/recoverykey). Windows may ask for it later.

A stick is slower than a real drive, so IchuOs gets faster once it is installed.

[Home](Home.md) · [Install on a computer](Install-on-a-computer.md) · [Help](Help.md)
