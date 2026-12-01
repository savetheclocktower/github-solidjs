# Troubleshooting

When something goes wrong, the more information you can include in an issue, the more likely it can be fixed.

## Check the developer tools

If the package seems to crash (the Git and GitHub status bar buttons vanish, a tab goes blank, commands disappear from the command palette), there’s almost certainly an error waiting in the developer tools. Open them with **View → Developer → Toggle Developer Tools** and look in the console. Paste any stack trace into your issue inside a fenced code block; it often makes the difference between a problem that can be fixed and one that can’t.

## Git diagnostics

For problems with specific git operations, like committing, pushing, or fetching, turn on git diagnostics:

1. Open the settings (**Pulsar → Settings** on macOS, **Edit → Preferences** elsewhere).
2. Go to **Packages** and find this package.
3. Open its settings and check **Git Diagnostics**.

Then reproduce the problem. Every git command the package runs is logged to the developer console, with its input, output, and exit code. Expand the entries for the relevant commands and include them in your issue.

Passphrases are left out of the log, but you may want to remove usernames, paths, or repository URLs yourself before sharing it.
