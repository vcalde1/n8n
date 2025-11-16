#!/usr/bin/env node

/**
 * Notion MCP Server
 *
 * Model Context Protocol server that exposes Notion database query functionality
 * to AI assistants like Claude.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fetch from 'node-fetch';

// Make fetch globally available
global.fetch = fetch;

/**
 * Query Notion database with filters
 */
async function queryNotionDatabase(apiKey, databaseId, filter = null, sorts = null, pageSize = 100) {
  const url = `https://api.notion.com/v1/databases/${databaseId}/query`;

  const requestBody = {
    page_size: pageSize
  };

  if (filter) {
    requestBody.filter = filter;
  }

  if (sorts) {
    requestBody.sorts = sorts;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Notion API Error: ${error.message || response.statusText}`);
  }

  return await response.json();
}

/**
 * Query all pages (handles pagination)
 */
async function queryAllPages(apiKey, databaseId, filter = null, sorts = null) {
  let allPages = [];
  let hasMore = true;
  let startCursor = undefined;

  while (hasMore) {
    const url = `https://api.notion.com/v1/databases/${databaseId}/query`;

    const requestBody = {
      page_size: 100
    };

    if (filter) {
      requestBody.filter = filter;
    }

    if (sorts) {
      requestBody.sorts = sorts;
    }

    if (startCursor) {
      requestBody.start_cursor = startCursor;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Notion API Error: ${error.message || response.statusText}`);
    }

    const data = await response.json();
    allPages = allPages.concat(data.results);
    hasMore = data.has_more;
    startCursor = data.next_cursor;
  }

  return allPages;
}

/**
 * List Notion databases accessible to the integration
 */
async function listDatabases(apiKey) {
  const url = 'https://api.notion.com/v1/search';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      filter: {
        value: 'database',
        property: 'object'
      },
      sort: {
        direction: 'descending',
        timestamp: 'last_edited_time'
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Notion API Error: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return data.results;
}

/**
 * Get database schema/properties
 */
async function getDatabaseSchema(apiKey, databaseId) {
  const url = `https://api.notion.com/v1/databases/${databaseId}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Notion-Version': '2022-06-28'
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Notion API Error: ${error.message || response.statusText}`);
  }

  return await response.json();
}

// Create MCP server
const server = new Server(
  {
    name: 'notion-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'query_notion_database',
        description: 'Query a Notion database with optional filters and sorting. Returns a single page of results (up to 100 items). Use this for quick queries or when you need pagination control.',
        inputSchema: {
          type: 'object',
          properties: {
            apiKey: {
              type: 'string',
              description: 'Notion API key (integration token)',
            },
            databaseId: {
              type: 'string',
              description: 'The ID of the Notion database to query',
            },
            filter: {
              type: 'object',
              description: 'Optional filter object following Notion API filter syntax. Supports properties like checkbox, select, rich_text, number, date, etc.',
            },
            sorts: {
              type: 'array',
              description: 'Optional array of sort objects. Each object should have "property" and "direction" (ascending/descending) fields.',
            },
            pageSize: {
              type: 'number',
              description: 'Number of results to return (max 100, default 100)',
            },
          },
          required: ['apiKey', 'databaseId'],
        },
      },
      {
        name: 'query_all_pages',
        description: 'Query all pages from a Notion database with automatic pagination. Returns all matching results by handling pagination internally. Use this when you need complete results without manual pagination.',
        inputSchema: {
          type: 'object',
          properties: {
            apiKey: {
              type: 'string',
              description: 'Notion API key (integration token)',
            },
            databaseId: {
              type: 'string',
              description: 'The ID of the Notion database to query',
            },
            filter: {
              type: 'object',
              description: 'Optional filter object following Notion API filter syntax. Supports properties like checkbox, select, rich_text, number, date, etc.',
            },
            sorts: {
              type: 'array',
              description: 'Optional array of sort objects. Each object should have "property" and "direction" (ascending/descending) fields.',
            },
          },
          required: ['apiKey', 'databaseId'],
        },
      },
      {
        name: 'list_databases',
        description: 'List all Notion databases accessible to the integration. Useful for discovering available databases and their IDs.',
        inputSchema: {
          type: 'object',
          properties: {
            apiKey: {
              type: 'string',
              description: 'Notion API key (integration token)',
            },
          },
          required: ['apiKey'],
        },
      },
      {
        name: 'get_database_schema',
        description: 'Get the schema/properties of a Notion database. Returns all property definitions including their types and configurations. Useful for understanding what properties are available for filtering and sorting.',
        inputSchema: {
          type: 'object',
          properties: {
            apiKey: {
              type: 'string',
              description: 'Notion API key (integration token)',
            },
            databaseId: {
              type: 'string',
              description: 'The ID of the Notion database',
            },
          },
          required: ['apiKey', 'databaseId'],
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'query_notion_database': {
        const { apiKey, databaseId, filter, sorts, pageSize } = args;
        const result = await queryNotionDatabase(apiKey, databaseId, filter, sorts, pageSize);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'query_all_pages': {
        const { apiKey, databaseId, filter, sorts } = args;
        const pages = await queryAllPages(apiKey, databaseId, filter, sorts);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(pages, null, 2),
            },
          ],
        };
      }

      case 'list_databases': {
        const { apiKey } = args;
        const databases = await listDatabases(apiKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(databases, null, 2),
            },
          ],
        };
      }

      case 'get_database_schema': {
        const { apiKey, databaseId } = args;
        const schema = await getDatabaseSchema(apiKey, databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(schema, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Notion MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
