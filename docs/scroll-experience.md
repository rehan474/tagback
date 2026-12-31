# TagBack front view and scroll sequence

The homepage opens with the full graphite rolling suitcase, the lime return tag and a small TagBack maker badge on the suitcase shell. Keep the return tag consistent with the backpack reference and reserve the real QR for the print screen.

The desktop hero briefly pins while the camera pushes from the full suitcase toward the tag. After the how-it-works strip, a separate panel shows the tag and a sample inbox notification. Scroll controls the pace in both directions. It uses light image motion and layered UI rather than forcing video playback. There is no sound. On phones, the image and notification reveal as you pass the section without pinning the page. The content works as a static section in browsers without scroll-timeline support and when reduced motion is enabled.

## View sequence

1. Front page: TagBack header, one headline, a short privacy promise, and a visible demo link beside the suitcase product image.
2. Product detail: scroll toward the attached tag, see the scan effect, then see a preview of the private message.
3. Interactive demo: choose a preset sample message and verify its arrival in the sample inbox.
4. Local workspace: create a tag, print its generated QR, open the finder page and verify a persisted message. Keep this separate from the homepage simulation.
5. Production readiness: replace local owner sessions with managed sign-in, apply owner-scoped database policies, use a stable HTTPS origin for QR URLs, and verify the flow on a printed label from a phone.

## Acceptance

Check reverse scroll, quiet static content with reduced motion, mobile width, actual image loading, tags generated from the configured origin, and the finder-to-owner flow. Record completed checks in the Codex evidence log with the corresponding commit.

## Gallery and sharing controls

Place the use-case gallery after the interactive demo. Use three horizontal snap panels for the rolling suitcase, commuter backpack and printable tag. Let visitors swipe, use previous and next, jump with the visible category buttons, or press the arrow keys while the gallery is focused. Avoid autoplay. Use immediate jumps and remove hover movement when reduced motion is preferred.

Use compact footer icons for GitHub, LinkedIn sharing and email sharing. The latter two open an unsent share composer using the public repository URL. No personal profile or email address is embedded.

Design references: [Apple AirTag](https://www.apple.com/airtag/) for showing a tag in context, [Linear](https://linear.app/) for restrained product UI, and [Away](https://www.awaytravel.com/) for luggage presentation. Use TagBack artwork and interface assets throughout.

## Hero and visual refresh

The hero now contains the primary scroll effect. The full suitcase image scales up, then a second photo fades into the same frame to reveal the lime tag. On wide screens the two-column hero pins briefly. On a phone it can animate within the normal scroll flow. The hero still shows the wide shot with motion disabled. The lower scan panel continues the product story with an illustrative notification.

The navigation is a disclosure with contextual shortcuts and a separate demo action. It uses a compact mobile trigger, closes on outside clicks, and returns focus on Escape. The selection controls use the native select model with a styled picker where supported. Geist Sans handles headings and body copy, with Geist Mono reserved for section labels. The demo uses light finder and inbox cards on a cobalt-tinted dark surface.

References: [Envato](https://elements.envato.com/) for grouped navigation, [ElevenLabs](https://elevenlabs.io/) for separating navigation from the main action, [Vercel](https://vercel.com/) for typography and borders, and [Framer](https://www.framer.com/) for image-led interaction patterns.
