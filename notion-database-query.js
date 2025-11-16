/**
 * Notion API - Query Database Pages with Filters
 *
 * This code queries a Notion database and returns filtered pages.
 * Plug this into your n8n automation workflow.
 */

/**
 * Query Notion database with filters
 * @param {string} apiKey - Your Notion integration API key
 * @param {string} databaseId - The database ID to query
 * @param {object} filter - Filter object (optional)
 * @param {array} sorts - Sort array (optional)
 * @param {number} pageSize - Number of results per page (max 100)
 * @returns {Promise<object>} - Database query results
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
 * @param {string} apiKey - Your Notion integration API key
 * @param {string} databaseId - The database ID to query
 * @param {object} filter - Filter object (optional)
 * @param {array} sorts - Sort array (optional)
 * @returns {Promise<array>} - All pages from the database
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

// ============================================
// EXAMPLE USAGE FOR N8N
// ============================================

// --- Configuration ---
const NOTION_API_KEY = 'your_notion_integration_key_here';
const DATABASE_ID = 'your_database_id_here';

// --- Example 1: Simple filter (checkbox is checked) ---
const filterExample1 = {
  property: 'Status',
  checkbox: {
    equals: true
  }
};

// --- Example 2: Text property equals ---
const filterExample2 = {
  property: 'Category',
  select: {
    equals: 'Important'
  }
};

// --- Example 3: Date filter (created in last 7 days) ---
const filterExample3 = {
  property: 'Created',
  date: {
    past_week: {}
  }
};

// --- Example 4: Compound filter (AND) ---
const filterExample4 = {
  and: [
    {
      property: 'Status',
      checkbox: {
        equals: true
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

// --- Example 5: Compound filter (OR) ---
const filterExample5 = {
  or: [
    {
      property: 'Category',
      select: {
        equals: 'Urgent'
      }
    },
    {
      property: 'Category',
      select: {
        equals: 'Important'
      }
    }
  ]
};

// --- Example 6: Rich text contains ---
const filterExample6 = {
  property: 'Name',
  rich_text: {
    contains: 'project'
  }
};

// --- Example 7: Number filter ---
const filterExample7 = {
  property: 'Budget',
  number: {
    greater_than: 1000
  }
};

// --- Example with sorting ---
const sortExample = [
  {
    property: 'Created',
    direction: 'descending'
  }
];

// ============================================
// HOW TO USE IN N8N
// ============================================

// For n8n Code Node, use this pattern:
/*
// Set your credentials and database ID
const apiKey = $input.first().json.notionApiKey; // or hardcode it
const databaseId = 'your_database_id';

// Define your filter
const filter = {
  property: 'Status',
  select: {
    equals: 'Active'
  }
};

// Query the database
const pages = await queryAllPages(apiKey, databaseId, filter);

// Return the results
return pages.map(page => ({
  json: {
    id: page.id,
    url: page.url,
    properties: page.properties,
    created_time: page.created_time,
    last_edited_time: page.last_edited_time
  }
}));
*/

// Export functions for use
module.exports = {
  queryNotionDatabase,
  queryAllPages
};
