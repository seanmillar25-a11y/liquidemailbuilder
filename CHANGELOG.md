# Changelog

## 1.11.0 · 2026-12-03

- **Choose which PG course field comes first.** Next to UG / PG at the top there's now *PGT field first* or *PGT International first*. Pick International first for campaigns attached to the international form: contacts are matched on their International course, and the main PGT field is only used if that doesn't match. Saved with each email.

## 1.10.1 · 2026-12-03

- **PG emails now try the PGT International field whenever the main PGT field doesn't match a course**, not only when it's empty. For international contacts Gecko's main PGT field can look empty but hold a hidden character, so templates from 1.10.0 never moved on to the International field and the course sections were missing. Templates also no longer use Liquid's `blank` check anywhere, in case Gecko doesn't support it. UG + PG emails use the same rule: UG field first, then the PG fields if no UG course matched. Copy your PG emails into Gecko again.

## 1.10.0 · 2026-12-03

- **PG emails now always read the PGT International course field too.** International enquirers have their course in *Course of interest PGT International*, not the main PGT field. Templates only used that field if a setting was switched on, and it was off by default, so international contacts got emails with the course sections missing. Every PG template now uses the main PGT field and, when that's empty, the International one. Copy your PG emails into Gecko again to pick this up.

## 1.9.1 · 2026-12-03

- **Matrix import picks UG, PG or UG + PG from the tab's courses.** It used to start from the email that happened to be open, so a PG matrix opened next to a UG + PG email came in as UG + PG. A message says when it switches.

## 1.9.0 · 2026-12-03

- **“Everyone else” rows in content matrices.** Add a row called *Everyone else* (or *All other courses*, *General*, or just *PGT* / *UG*) and its copy becomes the version for contacts whose course or region isn't in the matrix, or is blank.
- **Tabs with one row for everyone now import.** A tab whose only row is labelled something like *PGT* used to be skipped by “Import every tab”. It now becomes an email that everyone gets.
- The import summary warns, tab by tab, when a section has a version for every course but nothing for everyone else, so contacts without a matching course would miss it.

## 1.8.1 · 2026-12-03

- **Checks now catch an empty “Everyone else” version too.** A course block whose “Everyone else” version is blank shows nothing to contacts without a matching course, exactly like a hidden one. The missing-sections warning now covers both.
- Checks warn when a UG + PG email only has courses from one list, and suggest switching it to UG or PG.

## 1.8.0 · 2026-12-03

- **UG + PG emails.** A third option next to UG and PG at the top, for one email that goes to both undergraduate and postgraduate contacts. The email uses the contact's UG course if they have one, otherwise their PG course. Each list keeps its own matching rules, so courses with the same name at both levels (Computer Games Technology BSc and MSc) don't get mixed up.
- **Matrix import spots mixed tabs.** A tab with both UG and PG courses switches the import to UG + PG by itself, including when importing every tab. You can also pick UG + PG in the import window.
- When an email is UG + PG, Team lists & settings shows both course lists. To edit one, switch the email to UG or PG first.

## 1.7.2 · 2026-12-03

- **UG courses in a PG email (or the other way round) are now obvious.** If an email is switched between UG and PG after its courses were picked, those courses are labelled, e.g. “Law with Criminology LLB (Hons) (UG course)”, and Checks explains they won't match anyone. Before, they showed as code names like “law-with-criminology-llb-hons”.
- Those courses are no longer swapped for a similar-sounding course on the other list when the email is reopened (for example, UG Law becoming Cyber Law and Ethics MSc). Switch back and they still work.
- The message after flipping the UG/PG switch is clearer and stays on screen longer.

## 1.7.1 · 2026-12-03

- **Checks now warn about missing sections.** If a block varies by course and is hidden for everyone else, anyone whose course field is blank, or holds a course that isn't on the list, gets the email with that section missing. Checks used to mention this quietly as a note. It's now a warning that names the blocks, and the list of courses with no version is a warning too.

## 1.7.0 · 2026-11-25

- **Phone view.** Switch between Desktop and Phone at the top to see the email about 375px wide, the way most people read it. Image + text rows stack as they would on a phone. Still do a Gecko test send to check it on a real phone.
- **Preview text.** A new block for the grey line inboxes show after the subject. It always goes at the top, doesn't appear in the email itself, and can vary by course, domicile or field like any other block. Checks warn if it isn't first or is very long.
- **Back up and restore.** Menu (⋯) → Back up all my work downloads every saved email and sequence in one file. Restore from a backup adds them back on any computer or browser, and never overwrites what's already there.
- **Real UG course list.** UG courses now use the Gecko dropdown values, including the Year 3 entry routes. Emails saved with the old list keep their course choices.
- Text boxes are marked as UK English for the spellchecker, and the boxes for course lists and pasted code are no longer spellchecked.

## 1.6.0 · 2026-11-25

- **Sequences.** Work on a series of emails (Email 1, Email 2, …) as tabs above the email. Each tab shows its number of Checks issues, or whether it has been copied to Gecko (✓), changed since copying (●) or not copied yet (○). Drag tabs or use the ⋯ menu to reorder, duplicate or remove.
- While a sequence is open, new, imported and opened emails are added as tabs, so nothing on screen is replaced.
- **Import every tab as a sequence** in the matrix import: one email per tab, with UG or PG worked out per tab from its course names.
- Sequence menu: rename, download the sequence file, download all Gecko code, switch between sequences, close or delete.
- Sequence files open through Save / open → Open from project code.

## 1.5.0 · 2026-11-23

- Undo and Redo buttons in the text editor toolbar.
- Bold, Link, First name, Insert field, Saved link, Snippet and the automatic link conversion on paste can now all be undone (with the buttons or Ctrl+Z). Previously they cleared the undo history.

## 1.4.1 · 2026-11-20

- Emoji show properly in the builder's text boxes and canvas on Windows (they appeared as a box with a cross). The self-hosted Source Sans files now declare the Latin characters they cover, and emoji fonts are named in the builder's font stacks.

## 1.4.0 · 2026-11-20

From the second test send:
- Email width now matches the 700px Gecko header (was 600px). Width and side margin are team settings (`emailWidth`, `emailPadding` in `team-lists.json`, or Team lists & settings → Email layout). Images resize to match.
- The whole button is clickable, not just its text. The link fills the button and gets its height from line height rather than padding, so it can't collapse.
- Emoji show in Outlook on Windows (they appeared as a box): they're now wrapped in an emoji font.
- Self-test checks for all three.

## 1.3.1 · 2026-11-20

Smarter choice of linked words (found with the test content matrix):
- "Apply to the Student Awards Agency Scotland (SAAS) (https://…)" links "Student Awards Agency Scotland (SAAS)", not "Apply to the…".
- Words with capitals inside, like "rUK", stay in the link ("Abertay rUK Scholarship").
- Without a capitalised name, the link covers the phrase ("cyber security labs", "international scholarships") instead of just the last two words.

## 1.3.0 · 2026-11-20

Matrix import fixes, found in "Email 1 Course 2025 Version":
- Buttons with a link but an empty button-text column now appear, as "Find out more" (they were silently left out, so the CTA had no button).
- The programme/variant column, header image (Gecko's wrapper already adds the banner) and social-icon columns are no longer turned into blocks by default. The import report lists every column it didn't use.
- An image cell with several addresses uses the first one, and the report says so.
- New checks: image addresses containing spaces; buttons without text.

## 1.2.1 · 2026-11-20

- Shows a "newer version available" bar when the live site has been updated, so nobody builds or copies emails with an old cached copy.
- Every generated template now starts with `Made with Liquid Email Builder vX.Y.Z` (a Liquid comment, invisible to recipients), so you can tell which version produced a template in Gecko.

## 1.2.0 · 2026-11-20

Fixes from the first test send (new Outlook, through Abertay's email security):
- A web address in brackets after some words is now linked wherever the text comes from (typed, pasted or imported), so addresses no longer go out as plain text.
- Buttons: padding moved from the link to the table cell. Outlook and the security gateway were stripping link padding, which squashed the button into a thin bar.
- Email width: the 600px column no longer depends on a mobile media query (`width:600px;max-width:100%` with fixed-layout wrapper tables), so it can't stretch across the reading pane and still shrinks to fit phones.
- New check: warns when a web address would show as plain text.
- Self-test: checks for the link, button and width fixes.

## 1.1.0 · 2026-11-20

- Matrix import now links words followed by a web address in brackets, e.g. `Studying Accounting and Finance (https://…) at Abertay` → "Accounting and Finance" becomes the link. Bracketed text that isn't a web address, like "(Guardian University Guide 2027)", is left alone. `www.` addresses work too.
- Pasting matrix copy into a text block converts these links (and the `{?url?}`, `{?b?}` and `*link to:*` shorthand) automatically.
- Self-test: new "Matrix links" checks.
- Automated checks: the drag-and-drop test waits for the page to settle, so it no longer fails at random.

## 1.0.0 · 2026-11-20

First release on GitHub Pages.

- Drag-and-drop canvas with block palette, inspector and "Viewing as" contact preview.
- Block versions by course (UG or PG), domicile, or any Gecko contact or response field.
- Course matching with single-word keywords and most-specific-first ordering (Gecko hidden-character fix).
- Outlook-safe buttons, alt-text and empty-link checks, optional UTM tracking, saved links and snippets.
- Edit live templates by pasting their HTML; import from a content matrix (.xlsx).
- Team lists loaded from `team-lists.json`.
- Built-in self-test (Menu → Run self-test) and automated checks on every push.
- Fonts, spreadsheet reader and Liquid engine hosted in the repository: no requests to other servers.
