---
sidebar_position: 1
title: Sign in
description: Session, language, theme and lost password
---

# Sign in

Open `https://<probe-address>:8443` from an allowed network, then enter the administrator name and password.

![Sign-in page](/img/flyby/en/login.png)

## Session

- You are signed out after 30 minutes without activity, and after 12 hours in every case.
- After 5 failed attempts, the probe adds a delay that doubles each time. After 10, it refuses sign-in for 15 minutes, even with the right password.
- The message is the same for a wrong name, a wrong password and a lock.
- Sessions that are already open keep working during a lock.
- To sign out, select **Sign out** at the bottom of the menu.

If you lost the password, [reset it](administration.md#recover-access).

## Language and theme

Choose the language and the theme at the bottom of the menu. The interface is available in English, French, Spanish and Brazilian Portuguese. The choice is kept in this browser.

The language of the interface does not limit the report: you choose the language of each report.

Times are shown in UTC.
