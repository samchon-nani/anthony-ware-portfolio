# ProjectWindow
A project window shows a live project site on the left and an info panel on the right.

- The live site fills the left side (an iframe in the build; the dark stand-in here). It scrolls inside the window, and the title bar never scrolls away.
- The info panel (`glass-strong`, 260px) holds: the project name, what it is, why I built it, what it shows, how to try it, the stack as chips, and links (Open in new tab, GitHub).
- The panel collapses to a 44px strip with an "Info" button, giving the site the full width.
- The window's `mode` comes from the projects list: `live` (this component), `walkthrough` (Walkthrough) or `link` (EmbedFallback).
- On phones the panel moves below the site, as a sheet the visitor can pull up.
