# TagBack front-page design

![Desktop homepage and mobile finder concept](front-page-concept.jpg)

The concept shows the editorial homepage and the separate finder screen. Use its composition and lighting as a reference. The production page uses real HTML and a separately prepared product image. Generate every usable QR from the actual demo or tag URL. The QR in the concept is illustrative.

## Visual system

- Porcelain background #F7F5EE, ink text #111820, cobalt product stage #123EB4 and lime action fill #C9F35B. Use ink text on lime. Reserve lime for primary actions, focus accents and the physical tag.
- Use Geist for UI and headlines. Desktop headline 64–88 px, mobile 42–52 px, body 16–20 px. Use a 12-column desktop grid, 1,240 px content cap, and 20 px phone gutters.
- Use a quiet wordmark, fine separators, an 8–12 px radius on controls and cards, and real product photography for depth. Keep branded treatments away from field validation, the printed QR and the finder form.

## Homepage

1. Header with the TagBack wordmark, How it works and Sign in.
2. Split hero. The left column reads “Lost things. Found quietly.” with “A printable QR tag lets finders message you without seeing your contact details.” Main action “Create a tag” leads to sign-in then tag creation. “Try the scan demo” opens an accessible demo with a working sample QR and a direct link for visitors already on a phone. The right column shows a cobalt studio product photo of keys and a lime tag.
3. Three-step strip describing who acts. “Create a tag” and “Get a message” are owner actions. “Scan it” is the finder action. On narrow screens, stack these in order.
4. Interactive demo. The visitor sends a sample message and sees the corresponding sample inbox card. No login or camera permission required. Clearly label it as a demo. The sample inbox is isolated from real accounts, and the fixture does not accept real personal details.
5. Short privacy note and footer with Privacy and a link to the public project repository when available.

## Finder and owner screens

- Finder page prioritizes the item category, a labeled message field and the submit button. Explain who receives the message. Include pending, sent, field error, rate limit, unavailable tag and retry states. Confirm delivery only after the server accepts it.
- Dashboard shows item cards with category, tag state and unread message count. Item detail has QR preview, Print label, Disable tag and the inbox thread list. Disable and rotation explain how the current label is affected. Provide a private nickname and show finders only a category by default.
- Use a dedicated print layout with high contrast, standard quiet zone and no branding over the QR. Test physically printed labels with iOS and Android at two target sizes.
- Mobile order is header, pitch and actions, compact hero image, then how it works. Test 360, 390, 768, 1024 and 1440 px widths. Keep the scan form usable at 320 px and 200% zoom.

## Motion

| Event | Effect | Timing |
|---|---|---|
| First homepage load | Photo fades in while a highlight passes across the blue stage once. Text and actions render immediately. | 360 ms |
| Open scan demo | The demo expands into view with a short scan beam over the sample tag. Keep the scannable code sharp and unobscured. | 180 ms open, 600 ms beam |
| Sample message accepted | An inbox card enters and a “Message sent” status appears. | 220 ms |
| Keyboard focus and button press | Visible focus ring and a brief state transition. Feedback is available without hover. | 120–160 ms |

Use CSS transforms and opacity plus small React state transitions. Stop motion offscreen and omit repeating motion. With reduced motion, omit travel and show state changes immediately. Use an accessible dialog with focus restoration if the demo opens in a dialog. Announce form outcomes through a status region. Test keyboard navigation, screen-reader labels, contrast and tap targets. Target at least 44 px for primary touch controls.

## Performance targets

Use one optimized responsive AVIF/WebP hero image with explicit dimensions and an appropriate high-priority load on the homepage. Reserve browser-side JavaScript for interaction. Keep finder pages free of hero media, analytics and third-party assets. On mobile throttling, target landing LCP under 2.5 s and finder-page LCP under 2 s. Verify in a production preview.
