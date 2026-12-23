# ExpenseFlow — independent hosting edition
An expense review workspace with a real remote MCP connector. No AI model, AI API key or ChatGPT dependency exists in the application. Claude is the external MCP client.

## Run locally
Requires Node.js 24. Run `npm install`, then `npm start` and open http://localhost:3000. Local development uses SQLite. Automated test: `npm test`.

## Deploy on Render
1. Upload the unzipped project to a new GitHub repository.
2. In Render, choose New > Blueprint and connect that repository. Review the free web service and free PostgreSQL database before approving deployment. Alternatively create them separately and set DATABASE_URL from the database's internal connection string.
3. Wait for deployment to complete; open the verified Render URL and use Load sample data on the empty dashboard.
4. The MCP endpoint is the verified site's origin followed by /claude-mcp. In Claude's Connectors page, add a custom web connector with that endpoint and No sign-in.
5. Test initialize, tools/list, create_expense, dashboard editing, and persistence before submitting the links.

The free Render database expires after 30 days and web services may sleep; these limitations make the free tier suitable for the assignment demo, not production. PostgreSQL persistence is required on Render. See https://render.com/docs/free. 

## Demo
Use fictional records only. Open the connector page in the application for the test prompt and connection steps. New records are always pending and managers can edit and approve them. The demo is shared and unauthenticated. This is not a payment application.
