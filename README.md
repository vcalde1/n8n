# Notion MCP Server

A Model Context Protocol (MCP) server that enables AI assistants like Claude to interact with your Notion databases. Query, filter, and analyze your Notion data using natural language.

## Features

- Query Notion databases with complex filters
- Automatic pagination handling
- Database discovery and schema inspection
- Support for all Notion property types
- Easy integration with Claude Desktop

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Configure with Claude Desktop

See [MCP_SETUP.md](./MCP_SETUP.md) for detailed setup instructions.

Quick config for `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/absolute/path/to/index.js"],
      "env": {
        "NOTION_API_KEY": "your_notion_api_key"
      }
    }
  }
}
```

### 3. Use with Claude

Once configured, you can ask Claude to:
- "List my Notion databases"
- "Show me all active tasks from my Tasks database"
- "Get the schema of my Projects database"

---

## Legacy: n8n Integration

This repository also includes standalone code for n8n automation workflows.

## Quick Start for n8n

### 1. Get Your Credentials

- **Notion API Key**: Create an integration at https://www.notion.so/my-integrations
- **Database ID**: Extract from your database URL
  - URL format: `https://www.notion.so/{workspace}/{database_id}?v=...`
  - Or use the share link and extract the ID

### 2. Share Database with Integration

- Open your Notion database
- Click "..." → "Connections" → Add your integration

### 3. Use in n8n Code Node

Copy the relevant functions from `notion-database-query.js` into your n8n Code node:

```javascript
// Paste the queryAllPages function here (from the main file)

// Your workflow code
const apiKey = 'secret_your_notion_key';
const databaseId = 'your_database_id';

// Define your filter
const filter = {
  property: 'Status',
  select: {
    equals: 'Active'
  }
};

// Query database
const pages = await queryAllPages(apiKey, databaseId, filter);

// Return formatted results for n8n
return pages.map(page => ({
  json: {
    id: page.id,
    url: page.url,
    properties: page.properties,
    created_time: page.created_time,
    last_edited_time: page.last_edited_time
  }
}));
```

## Filter Examples

### Status/Checkbox Filter
```javascript
const filter = {
  property: 'Done',
  checkbox: {
    equals: true
  }
};
```

### Select/Dropdown Filter
```javascript
const filter = {
  property: 'Category',
  select: {
    equals: 'Important'
  }
};
```

### Text Contains
```javascript
const filter = {
  property: 'Title',
  rich_text: {
    contains: 'meeting'
  }
};
```

### Date Filters
```javascript
// Created in last week
const filter = {
  property: 'Created',
  date: {
    past_week: {}
  }
};

// After specific date
const filter = {
  property: 'Due Date',
  date: {
    after: '2024-01-01'
  }
};

// Before specific date
const filter = {
  property: 'Due Date',
  date: {
    before: '2024-12-31'
  }
};
```

### Number Filters
```javascript
const filter = {
  property: 'Price',
  number: {
    greater_than: 100
  }
};
// Options: equals, does_not_equal, greater_than, less_than, greater_than_or_equal_to, less_than_or_equal_to
```

### Multiple Conditions (AND)
```javascript
const filter = {
  and: [
    {
      property: 'Status',
      select: {
        equals: 'Active'
      }
    },
    {
      property: 'Priority',
      select: {
        equals: 'High'
      }
    }
  ]
};
```

### Multiple Conditions (OR)
```javascript
const filter = {
  or: [
    {
      property: 'Status',
      select: {
        equals: 'Active'
      }
    },
    {
      property: 'Status',
      select: {
        equals: 'In Progress'
      }
    }
  ]
};
```

### Complex Nested Filters
```javascript
const filter = {
  and: [
    {
      property: 'Status',
      select: {
        equals: 'Active'
      }
    },
    {
      or: [
        {
          property: 'Priority',
          select: {
            equals: 'High'
          }
        },
        {
          property: 'Priority',
          select: {
            equals: 'Critical'
          }
        }
      ]
    }
  ]
};
```

## Sorting

Add sorting to your query:

```javascript
const sorts = [
  {
    property: 'Created',
    direction: 'descending' // or 'ascending'
  }
];

const pages = await queryAllPages(apiKey, databaseId, filter, sorts);
```

## Property Types Reference

| Property Type | Filter Example |
|--------------|----------------|
| Checkbox | `{ checkbox: { equals: true } }` |
| Select | `{ select: { equals: 'value' } }` |
| Multi-select | `{ multi_select: { contains: 'value' } }` |
| Rich Text | `{ rich_text: { contains: 'text' } }` |
| Number | `{ number: { greater_than: 100 } }` |
| Date | `{ date: { after: '2024-01-01' } }` |
| People | `{ people: { contains: 'user_id' } }` |
| Files | `{ files: { is_not_empty: true } }` |
| URL | `{ url: { contains: 'example.com' } }` |
| Email | `{ email: { contains: '@example.com' } }` |
| Phone | `{ phone_number: { equals: '+1234567890' } }` |

## Tips

- **Pagination**: The `queryAllPages` function automatically handles pagination
- **Rate Limits**: Notion API has a rate limit of 3 requests per second
- **Property Names**: Use exact property names as they appear in your Notion database
- **API Version**: Currently using Notion API version `2022-06-28`

## Error Handling

Add try-catch in your n8n workflow:

```javascript
try {
  const pages = await queryAllPages(apiKey, databaseId, filter);
  return pages.map(page => ({ json: page }));
} catch (error) {
  throw new Error(`Failed to query Notion: ${error.message}`);
}
```

## Resources

- [Notion API Documentation](https://developers.notion.com/)
- [Filter Documentation](https://developers.notion.com/reference/post-database-query-filter)
- [Property Value Documentation](https://developers.notion.com/reference/property-value-object)
