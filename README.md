# RW-CRUD
Simple CRUD web app that auto-populates records from related data in the database and lets users manage tables through an options menu. Users can create, edit and delete entries, making it easy to keep data up to date without touching the database directly. Built as a learning project focused on clean code and a simple UX. Handy for daily data use.


############### Privacy Portal – CRUD Extension ###############

This repository contains a small “Privacy Portal” module built as an extension to an existing web application. It presents a data-driven table of user privacy-related comments and allows users to review and modify their data (currently: delete entries), with a structure that can be wired up to real CRUD endpoints. 


############### Features ###############

 Data-driven comments table

- Renders a table of comments (or other user records) with columns for:

  - Row number (`#`)
  - Date
  - Content
  - Action (Delete button) 
- Rows are generated in JavaScript from a data array (`DUMMY_COMMENTS`) instead of being hardcoded in the HTML.
- Each record is represented by a `PrivacySectionComment` object, including a unique ID so actions map cleanly to specific records.
- Deleting an item:

   - Updates the in-memory list.
   - Re-numbers the `#` column so it stays sequential.
   - Re-renders the table.
   - Updates a sidebar badge with the current count of comments.

This design keeps the DOM in sync with the underlying data model and avoids error-prone manual HTML duplication.


############### Dynamic delete action (CRUD-ready behavior) ###############

 Each row gets its own Delete button, created in JavaScript and wired to `deleteCommentById(id, onDeleted, onFailureToDelete)`.
- The click handler:

  - Uses the unique `id` of the record.
  - Calls `deleteCommentById`.
  - On success, reloads the table via `loadPrivacySectionComments(renderCommentsTable)`.
  - On failure, surfaces a simple error message.
- Delete buttons receive a `data-testid="delete-btn"` attribute to make them straightforward to target in Selenium tests.

This provides a realistic pattern for wiring in real DELETE calls to your backend while keeping the UI logic isolated in one place.

############### Tooltip + coachmark helper boxes ###############

The module includes an “info” tooltip button that acts as an in-product helper:

- A red info button (`#tooltip-btn`) is visible only on the Dashboard. 
- When triggered, JavaScript shows two coachmark/helper boxes that:

  - Point at the column marked `data-row="content"` with a label like “Your comment”.
  - Point at the column marked `data-row="action"` with a label like “Choose your action”. 
- The coachmarks:

  - Attach to elements using `data-row` attributes instead of hardcoded positions.
  - Recalculate their positions on scroll and resize.
  - Close when you press Escape or click outside.
- The tooltip button hides when the sidebar is open or when the user navigates away from the Dashboard, keeping the UI clean and uncluttered.


############### Sidebar navigation & layout ###############

The UI includes an application-style sidebar that can be embedded into a larger app:

- Fixed left sidebar with:

  - App title: **Privacy Portal**
  - Sections: Dashboard, Guide, Account Health (with submenu), Settings, Help & Support.
- Expandable “Account Health” section with a submenu.
- Sidebar search box that filters navigation items as you type.
- A user profile area at the bottom (currently showing “Hilary Duff” as placeholder text).
- Sign-out button with `data-testid="sidebar-signout"`, ready to be wired to the host app’s authentication flow. 
- A semi-transparent overlay behind the sidebar on smaller viewports.
- A floating hamburger menu button (`.menu-toggle`) for opening the sidebar when it is hidden. 

All sidebar interactions (open/close, overlay click, ESC key, resize behavior, navigation state) are managed by a `SidebarManager` class in JavaScript.

############### Dark, glassmorphism-style UI ###############

The project uses a modern, dark theme with a “glass” table container:

- Full-screen dark background overlayed on `darkrays.jpg`.
- Glass-blur table container with rounded corners, subtle border, and drop shadow. 
- Styled Delete button with a red animated gradient and hover effects.
- Boxicons for all icons via a CDN in `index.html`. 

The result is a compact, standalone module that can be dropped into an existing web app without bringing in a front-end framework.


############### Testability (Selenium-friendly) ###############

The JavaScript is explicitly written with automated testing in mind:

- Top-level comments document that Selenium should target elements via `data-testid` attributes.
- The sidebar toggle and sign-out button are already tagged:

  - `data-testid="sidebar-toggle"`
  - `data-testid="sidebar-signout"` 
- Row actions (Delete buttons) are tagged programmatically (`data-testid="delete-btn"`), so tests can reliably locate and interact with them even as the table changes.

This makes it straightforward to automate end-to-end flows around viewing and modifying user data.

No front-end frameworks are required; the module is intentionally lightweight and framework-agnostic.

---

############### How it fits into a larger web application ###############

This module is designed as a plug-in privacy/CRUD extension rather than a full standalone app:

- Can be hosted under a route like `/privacy` inside an existing app.
- Data access is abstracted behind functions (`loadPrivacySectionComments`, `deleteCommentById`), so you can:

  - Replace the dummy data with real API calls (REST, GraphQL, etc.).
  - Map your own backend entities to `PrivacySectionComment` objects.
  - Extend the UI to support **Create** and **Update** flows (e.g., with a form modal) using the same pattern.

This keeps the current implementation focused on view/delete while making it straightforward to grow into a full CRUD feature.
