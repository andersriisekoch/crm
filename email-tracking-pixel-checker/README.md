# Email Tracking Pixel Checker for Marketers: Consent Rules in France and Italy

For marketers who want to review their own email tracking. It finds the tracking pixels in your emails and says
whether they probably need consent in France or Italy, based on the
[CNIL recommendation of 12 March 2026](https://cnil.fr/fr/recommandation-pixel-suivi-courriels) and the
[Garante guidelines of 17 April 2026](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/10241943) (no. 284).
Available in English and French.

**Use it:** open `pixel-checker.html` in a browser, choose France, Italy or both, paste the source of a campaign you sent and received yourself, and answer two or three questions.

## What it does

- Finds tiny or hidden images, images with no size, background images and Outlook-only images that look like trackers.
- Recognises the usual open tracking addresses of common sending tools, such as Salesforce Marketing Cloud, Klaviyo, Bloomreach, HubSpot, Adobe Campaign, Emarsys and SparkPost.
- Names Braze when an email shows pictures hosted by Braze and a pixel from SparkPost, SendGrid or Amazon SES, because Braze sends through those services.
- Asks what you use the opens for, because the code of your email cannot show it. Your answer decides whether consent is needed.
- Gives the reason and the section of the French or Italian text for each answer.
- Checks for personal links and for a link to refuse open tracking.

## Privacy

Everything runs in the page. A security rule in the file blocks all network requests, so the images and links of your email are never loaded and no open is added to your statistics. Personal parts of the addresses are hidden in the result.

## Rules applied

| Use of the opens | France (CNIL) | Italy (Garante) |
|---|---|---|
| Measuring opens per person to improve campaigns, profiling, detecting suspicious opens | Consent | Consent |
| Overall open rates for deliverability, nothing kept per person | Consent | Exempt if truly anonymous, for example the same pixel for everyone |
| Stopping or slowing emails to inactive people | Exempt only if the person asked for the email and only the day of the last open is kept | Consent |
| Securing a sign-in, in a sign-in email | Exempt if only the day of the last open is kept | Exempt |
| Showing that a legally required message was opened | Exempt if only the day of the last open is kept | Exempt |

Italy also requires you to tell people about the pixel in advance, even when it is exempt. The six months given to comply
ended on 29 October 2026, counted from publication in the Gazzetta Ufficiale no. 98 of 29 April 2026.

Sources: sections 3.1 and 3.2 of the CNIL recommendation, questions 5, 6, 7, 12, 13, 15 and 16 of the
[CNIL FAQ](https://cnil.fr/fr/faq-recommandation-pixels-courriers-electroniques), and sections 4, 5 and 6 of the Garante guidelines.

## Limits

- This is a first check, not legal advice, and it does not certify that your tracking is compliant.
- It does not check how you collect, record or withdraw consent. Confirm the result with your data protection officer or a lawyer.
- It looks for known patterns, so it can miss an unusual pixel or flag an image used for layout.
- Sending tools can change their addresses. A pixel with a new address may only be listed for a manual check, or be missed.
- The Italian guidelines do not name the detection of suspicious opens or ordinary order confirmations. The answers for those are a reading of the text.
- It checks the message you give it. Many tools add the pixel only when they send, so use a campaign you received, not your template.
- It does not cover contacts collected before the French recommendation, which have their own transition rules (section 7).

## For developers

No dependency. `npm test` runs the tests and `npm run build` rebuilds `pixel-checker.html` from `src/`.
All sample emails are invented.

## Licence

MIT, see [LICENSE](LICENSE).
