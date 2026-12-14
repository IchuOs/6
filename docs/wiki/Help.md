# Help

## On Windows

| What you see | What to do |
|---|---|
| *Docker did not start* | Open Docker Desktop, wait until it runs, then try again. If it mentions virtualization, switch on Intel VT-x or AMD SVM in the BIOS |
| *The IchuOs window needs Node.js* | Install it from [nodejs.org](https://nodejs.org), then start again |
| The window does not open | Open a terminal in the folder, type `docker compose logs`, and put the last lines in an [issue](https://github.com/IchuOs/6/issues), without names |
| A new version does not show | Close the window, then **Start IchuOs** |
| The PIN is gone | **Forgot PIN** |

## On a laptop

| What you see | What to do |
|---|---|
| The stick maker says *Windows is still using the stick* | Close File Explorer windows that show the stick, pull it out, plug it in and try again |
| The installer finds no inside drive | See the question about AHCI in [Install on a computer](Install-on-a-computer.md#questions) |
| The stick is not in the boot menu | Use another USB port, plug it in before you switch on, and check that the BIOS is set to UEFI. Write the stick again |
| *Security violation* or *not signed* | Allow **Microsoft 3rd Party UEFI CA** under Secure Boot in the BIOS |
| Windows asks for a BitLocker key | It is at [account.microsoft.com/devices/recoverykey](https://account.microsoft.com/devices/recoverykey) |
| No Wi-Fi | Try a cable or your phone's USB tethering, and tell us the laptop's model |
| The time is wrong | **Parents → Laptop → Time zone** |
| No sound, or touch is off | **Controls → About → Check it** shows what works. Restart once. Still wrong? Tell us the model |
| The picture does not turn | **Parents → Laptop → Turn the picture** |

## In IchuOs

| What you see | What to do |
|---|---|
| **Get** says it needs the internet | Check Wi-Fi. Fetched apps work without it |
| A new app is not in the store | GitHub can take five minutes. Then **Parents → Apps → Look for new apps** |
| A website looks broken | It may need a second address, for example its sign-in page. Add that too |
| Nothing is read aloud | **Parents → Settings → Read questions aloud**, and the volume of the computer. Windows needs an English voice |
| *IchuOs is resting now* | Time is up, or it is outside the hours you set. **Parents → Today → +15 min** |

## Ask us

[Open an issue](https://github.com/IchuOs/6/issues). Say what you did, what happened and what you expected, with the model of the laptop if it is about a laptop. A picture helps. Please leave out your child's name and face.

[Home](Home.md) · [Guide for parents](Guide-for-parents.md) · [Help](Help.md)
