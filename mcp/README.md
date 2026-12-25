# BrandHue MCP server

Gives AI agents the exact colors of 3,000+ brands from [brandhue.xyz](https://brandhue.xyz). Ask Claude, Cursor or another agent to "make a button in Spotify's color", and it looks up `#1DB954` instead of recalling a HEX code from memory.

No account and no API key. Needs [Node.js](https://nodejs.org) 20 or newer.

## Install

**Claude Code**

```bash
claude mcp add --scope user brandhue -- npx -y brandhue-mcp
```

**Cursor** (`~/.cursor/mcp.json`) and **Claude Desktop** (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "brandhue": {
      "command": "npx",
      "args": ["-y", "brandhue-mcp"]
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "brandhue": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "brandhue-mcp"]
    }
  }
}
```

If the server does not start on Windows, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "brandhue-mcp"]`.

## Tools

| Tool | What it does | Try asking |
| --- | --- | --- |
| `get_brand_colors` | All colors of one brand: HEX, RGB, HSL, CMYK, nearest Pantone, WCAG contrast and the best text color | "Make a sign-in button in Slack's colors" |
| `search_brands` | Brands by part of a name or by industry, with their HEX codes | "What colors do finance brands use?" |
| `find_brands_by_color` | Brands with the closest colors to a HEX code | "Which brands look like #6C5CE7?" |

When a brand is not in the database, the agent is told so and gets similar names. It never silently gets another brand's color.

## About the data

- Colors come from [Simple Icons](https://simpleicons.org) and from palettes compiled by BrandHue. Those palettes are not checked against official brand books.
- Pantone codes are the nearest match by calculation, not official values. CMYK is calculated from HEX.
- Check the official brand guidelines before print or commercial use. Trademarks belong to their owners.

The server reads the public JSON files of brandhue.xyz ([description](https://brandhue.xyz/llms.txt)) and keeps them in memory for up to an hour. Searches run on your computer: the site only sees which of its files are requested.

## Development

```bash
npm install
npm test            # against a small local copy of the data
LIVE=1 npm test     # against brandhue.xyz
```

MIT license.
