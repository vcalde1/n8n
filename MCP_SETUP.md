# Notion MCP Server Setup Guide

This guide explains how to set up and use the Notion MCP (Model Context Protocol) server with Claude Desktop and other MCP clients.

## What is MCP?

Model Context Protocol (MCP) is a standard protocol that allows AI assistants like Claude to interact with external tools and data sources. This Notion MCP server exposes Notion database operations as tools that Claude can use to query and analyze your Notion data.

## Prerequisites

- Node.js 18 or higher
- A Notion account with an integration created
- Notion API key (integration token)
- Database(s) shared with your integration

## Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Test the server** (optional)
   ```bash
   npm start
   ```
   You should see: "Notion MCP Server running on stdio"
   Press Ctrl+C to stop.

## Notion Setup

### 1. Create a Notion Integration

1. Go to https://www.notion.so/my-integrations
2. Click "+ New integration"
3. Give it a name (e.g., "MCP Server")
4. Select the workspace you want to use
5. Click "Submit"
6. Copy the "Internal Integration Token" (this is your API key)

### 2. Share Databases with Integration

For each database you want to query:
1. Open the database in Notion
2. Click the "..." menu in the top right
3. Go to "Connections"
4. Select your integration from the list

### 3. Get Database IDs

Database IDs can be found in the URL:
- Format: `https://www.notion.so/{workspace}/{database_id}?v=...`
- The database ID is the 32-character string (with dashes removed)

Example:
- URL: `https://www.notion.so/myworkspace/a1b2c3d4e5f6?v=...`
- Database ID: `a1b2c3d4e5f6` (the part between workspace name and `?v=`)

## Claude Desktop Configuration

### macOS

Edit the config file at:
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

### Windows

Edit the config file at:
```
%APPDATA%\Claude\claude_desktop_config.json
```

### Linux

Edit the config file at:
```
~/.config/Claude/claude_desktop_config.json
```

### Configuration Format

Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/absolute/path/to/notion-mcp-server/index.js"],
      "env": {
        "NOTION_API_KEY": "your_notion_integration_secret_key_here"
      }
    }
  }
}
```

**Important:**
- Replace `/absolute/path/to/notion-mcp-server/` with the actual absolute path to this directory
- Replace `your_notion_integration_secret_key_here` with your Notion integration token
- Alternatively, you can omit the `env` section and provide the API key when calling tools

### Example with API Key in Config

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/Users/username/projects/notion-mcp-server/index.js"],
      "env": {
        "NOTION_API_KEY": "secret_abc123xyz789..."
      }
    }
  }
}
```

## Using with Claude Desktop

After configuration, restart Claude Desktop. The Notion tools will be automatically available.

### Available Tools

1. **list_databases** - List all accessible databases
2. **get_database_schema** - Get database properties and schema
3. **query_notion_database** - Query with pagination control
4. **query_all_pages** - Query all pages automatically

### Example Conversations

**Discover databases:**
> "List my Notion databases"

**Get database structure:**
> "Show me the properties of database [database-id]"

**Query with filters:**
> "Get all pages from database [database-id] where Status equals 'Active'"

**Complex queries:**
> "From my Tasks database, show me all high-priority items that are not done, sorted by due date"

## Filter Examples

When asking Claude to query your databases, you can use natural language. Here are some examples:

### Simple Filters
- "Show me all checked items"
- "Get pages where Category is 'Important'"
- "Find pages created last week"

### Complex Filters
- "Show me active tasks with high priority"
- "Get pages where status is either 'Active' or 'In Progress'"
- "Find pages created after January 1st where the budget is over 1000"

### With Sorting
- "Show me all tasks sorted by due date descending"
- "Get recent pages sorted by creation time"

## Security Notes

- **API Key Storage**: Your Notion API key is stored in the Claude Desktop config file. Keep this file secure.
- **Database Access**: The integration can only access databases that are explicitly shared with it.
- **Permissions**: The integration has the permissions you granted when creating it in Notion.

## Troubleshooting

### Server not connecting
- Verify the path in `claude_desktop_config.json` is absolute and correct
- Ensure Node.js is installed and accessible from the command line
- Check that `npm install` was run successfully

### API errors
- Verify your Notion API key is correct
- Ensure databases are shared with your integration
- Check that database IDs are correct

### No tools appearing in Claude
- Restart Claude Desktop completely
- Check the Claude Desktop logs for errors
- Verify JSON syntax in config file

## Manual Testing (Without Claude Desktop)

You can test the server manually using the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node index.js
```

This will open a web interface where you can test the tools directly.

## Environment Variables

Instead of putting the API key in the config file, you can use environment variables:

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/path/to/index.js"],
      "env": {
        "NOTION_API_KEY": "${NOTION_API_KEY}"
      }
    }
  }
}
```

Then set the environment variable in your shell before starting Claude Desktop.

## Advanced Usage

### Multiple Integrations

You can configure multiple Notion integrations for different workspaces:

```json
{
  "mcpServers": {
    "notion-work": {
      "command": "node",
      "args": ["/path/to/index.js"],
      "env": {
        "NOTION_API_KEY": "work_integration_key"
      }
    },
    "notion-personal": {
      "command": "node",
      "args": ["/path/to/index.js"],
      "env": {
        "NOTION_API_KEY": "personal_integration_key"
      }
    }
  }
}
```

### Using with Other MCP Clients

This server follows the standard MCP protocol and can be used with any MCP-compatible client, not just Claude Desktop.

## Resources

- [Notion API Documentation](https://developers.notion.com/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/sdk)
- [Filter Syntax Reference](https://developers.notion.com/reference/post-database-query-filter)

## Support

For issues with:
- **This MCP server**: Open an issue in this repository
- **Notion API**: Check [Notion API docs](https://developers.notion.com/)
- **Claude Desktop**: Contact Anthropic support
- **MCP Protocol**: Check [MCP documentation](https://modelcontextprotocol.io/)
