---
sidebar_position: 3.2
title: Antigravity on Windows
tags: [Enterprise]
---

# Antigravity on Windows

Milvago Enterprise supports managed launches of **Antigravity App 2.24.0**, **Antigravity CLI 1.4.0** and **Antigravity IDE 2.5.5** on Windows with a personal Google account. Deploy an Enterprise agent package containing the catalogs for these client versions. Detecting Antigravity in inventory alone does not enable this integration.

Linux confinement and Business account configurations, including WIF, regional endpoints and mutual TLS, are not qualified for this deployment. Do not rely on this integration to protect those configurations.

## Prepare a device

1. Install the supported Antigravity client in its standard Windows location, then install the Enterprise agent package with its corresponding client catalog.
2. In **Shadow AI**, enable the intended native service and collection settings. In **Data Loss Prevention**, check native content inspection and start new rules in simulation.
3. In **Deployment**, verify both the native inspection engine and transmission control for the intended application. An applied engine alone is insufficient. Resolve **Unavailable**, **Pending** or **Update required** before relying on protection.
4. Launch the App or IDE from its usual shortcut, or run `agy` from your terminal. Complete Google sign-in yourself when requested. The App, CLI and IDE have separate managed profiles; a first sign-in may be necessary in each.
5. Send a harmless test message and check its session in [Agentic coding](../monitoring/agentic-coding.md).

Milvago redirects registered launches into a Windows AppContainer, using a protected copy of the supported client. It does not modify the vendor executable or require a Milvago kernel driver. The CLI keeps the terminal's input, output, working directory and exit status.

If Antigravity is installed after Milvago, repair or redeploy the matching agent package to register it. A new vendor version requires a matching catalog; an existing protected copy is not an automatic qualification of that update.

## Collection and protection

Native inspection and text retention are separate choices. Inspection can apply [DLP rules](data-loss-prevention.md) to supported outgoing text without retaining conversation text. Conversation content is available only when collection, retention and the reader's permissions allow it. Enabling text retention does not import earlier text.

Model attribution identifies the requested network model when it can be established for that exchange. A display alias is separate; missing or ambiguous evidence stays unknown. Token counters are shown when supplied by the client. These records are not a complete trace of commands or file changes.

Unsupported request formats and routes are refused when they cannot be inspected safely. Image bytes, OCR and general document extraction are outside text inspection. Do not solve a connection failure by allowing every Google API domain: that would not establish inspection of the new route.

Removing a rule affects subsequent decisions; it does not undo content already sent. After a blocked CLI turn, the client can retain an error status even when later responses succeed. If the error persists after policy deployment, start a new conversation.

## Coverage and diagnosis

Coverage applies to registered launch paths. Unknown copies, renamed executables at other paths and modified clients can run outside it. Organizations needing additional restrictions must deploy and verify their own Windows application-control policy. Hash rules cover only the exact binaries they identify; do not merge a permissive template into an existing restrictive policy without reviewing the result.

For a startup or transmission failure, collect the time, client version and Milvago deployment status. The filter service writes diagnostic categories to `%ProgramData%\Milvago\ModelFilter\logs\agent.log`, accessible to administrators. These diagnostics omit credentials and conversation text. Never include passwords, sign-in URLs or tokens in a support request.
