# StartMenu
Opens above the Start button. It holds every project, including ones without a desktop icon.

- `glass-strong`, `radius-lg`, 340px wide.
- Sections: **Projects** (a scrolling list that's 220px tall at most, so a long list never covers the screen), then About Me, How I Built This and Contact.
- Each row is 44px tall, with a 28px mini tile and the name. Long names truncate with an ellipsis, and the full name is in the title attribute.
- It closes on Escape, on an outside click, or after a row is chosen. Arrow keys move between rows.
