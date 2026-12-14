# Make an app

You do not have to be able to program. You need an idea, and [Claude Code](https://claude.com/claude-code) on your PC.

## With Claude

1. Open the IchuOs folder in Claude Code. The `AppStore` folder must be inside it:
   ```
   git clone https://github.com/IchuOs/AppStore.git AppStore
   ```
2. Type `/new-app` and your idea, the way you would tell a friend:

   > /new-app My child loves horses and finds subtraction hard. Can the horses leave the stable one by one?

3. Claude builds it, plays it and shows you pictures. Say what you would change.

Good ideas are small: one thing to do, clear in the first second without reading.

## By hand

An app is a folder with a card, a picture and a web page. [MAKING-APPS.md](https://github.com/IchuOs/AppStore/blob/main/MAKING-APPS.md) explains all of it. In short:

```
node AppStore/tools/store.mjs new horse-stable "Horse Stable"
node shell/try-app.mjs horse-stable
node AppStore/tools/store.mjs check
```

## Sharing it

Only the owner of the AppStore has the key to publish. Send your app as a [pull request](https://github.com/IchuOs/AppStore/pulls). Leave out names, photos and anything private.

You can also use an app just at home: on a laptop, switch on **Parents → Laptop → Receive from my computer**, then double-click **Send to laptop** on your PC.

[Home](Home.md) · [Guide for parents](Guide-for-parents.md) · [Help](Help.md)
