# Try it on Windows

IchuOs opens in a window, like any other program. Nothing on your PC is changed or erased.

## You need

- Windows 10 or 11, 64-bit, with 8 GB of memory
- [Docker Desktop](https://www.docker.com/products/docker-desktop/). It runs IchuOs in a closed-off corner of your PC. Free for home use
- [Node.js](https://nodejs.org), the version marked LTS. It opens the window

## Install

1. Install Docker Desktop and restart if it asks. Open it once and wait until it says the engine is running.
2. Install Node.js. The standard choices are fine.
3. On the [IchuOs page](https://github.com/IchuOs/6), press **Code**, then **Download ZIP**. Right-click the file and choose **Extract all**. Pick a place where it can stay, such as Documents.
4. Open the folder and double-click **Start IchuOs**.

The first start takes 3 to 10 minutes because parts are downloaded. After that it takes seconds.

> Windows may say it protected your PC, because the file came from the internet. Choose **More info**, then **Run anyway**. The file is plain text: right-click it and choose **Edit** to read what it does.

## Use

| | |
|---|---|
| Open | Double-click **Start IchuOs** |
| Fill the screen, and back | `F11` |
| Close | The cross at the top right. Everything is saved |
| Stop it completely | **Stop IchuOs** |
| PIN forgotten | **Forgot PIN**. Progress and settings are kept |

Tip: right-click **Start IchuOs**, then **Show more options → Send to → Desktop** for a shortcut.

## A newer version

1. Download and unpack the new version over the old folder, or run `git pull`.
2. Double-click **Start IchuOs**.

What your child did is not in that folder, so it is safe. Apps update by themselves.

## Remove it

1. Double-click **Stop IchuOs**.
2. To erase your child's progress as well, open a terminal in the folder and type `docker compose down --volumes`. **This cannot be undone.**
3. Delete the folder. Remove Docker Desktop and Node.js in Windows' Settings if you do not need them for anything else.

[Home](Home.md) · [Guide for parents](Guide-for-parents.md) · [Help](Help.md)
