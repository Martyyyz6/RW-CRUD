/* =========================================================


    For selenium testing, use data-testid attribute

    This code handles the on-click functions and fetches data from the database (DB)

    Parts of this code were adapted from external resources and tutorials. I have made slight modifications to fit my needs.

    Due to the dynamic behavior of the delete button and table rows, it is better to integrate the delete button in javascript along with the table(data) rows, 
    rather than hardcoding it in the HTML :

    =========================================================

    Data-driven UI: table rows are generated from a data array (DUMMY_COMMENTS). Creating buttons dynamically ensures each button is tied directly to the corresponding data item.

    Easier maintenance: When data changes (e.g., rows added or removed), the buttons update automatically without needing manual HTML edits.

    Event handling: You can attach event listeners directly to the buttons as you create them, with closures capturing the right data context (like unique IDs).

    Avoids duplication: Hardcoding buttons in HTML for each row would require manual sync with the data, which is error-prone.

    =========================================================

    The javascript is focused more on data and behavior and is the best approach to dynamic features, 
    whilst HTML is more suited for static features.

    =========================================================

    Tooltip (info) button and helper boxes

    The tooltip button is only visible on the Dashboard.
    When clicked, it shows two small helper boxes (coachmarks):
    - "Your comment" → points to the row labeled data-row="content"
    - "Choose your action" → points to the row labeled data-row="action"

    The boxes always attach to the correct rows by using data-row attributes,
    so order changes in the table do not break it. They reposition on scroll
    and resize, and they close when you press Escape or click anywhere outside.

    The tooltip button hides when the sidebar is open and on any section that
    is not the Dashboard. This prevents overlap and keeps the UI clean.

    - Role-based targeting (data-row) is reliable and order-independent.
    - No hardcoded positions; everything is calculated from the DOM.
    - Simple cleanup: one function hides both boxes and removes listeners.

    =========================================================

    Sidebar (menu) toggle

    Clicking the sidebar toggle button opens/closes the side menu by toggling
    the "open" class on the sidebar. An overlay is also toggled (active class),
    and the main content shifts to make room (shifted class). Clicking the
    overlay or pressing Escape closes the sidebar.

    When the sidebar opens, the tooltip button is hidden and any open helper
    boxes are closed. When the sidebar closes, visibility is synced again
    based on the active section (tooltip only shows on the Dashboard).

    
    - Class toggles keep the logic simple and CSS-driven.
    - Overlay click + Escape key improve usability.
    - Central sync function keeps the tooltip state correct without
        duplicating logic across multiple handlers.

    =========================================================


   --------------------------------------------------------- */
// Grab elements by their IDs from your HTML
const openButton  = document.getElementById('tooltip-btn');
const closeButton = document.getElementById('tooltip-btn-close');
const dialog      = document.getElementById('tooltip-btn-dialog');

// Guard: if something is missing, bail early with a clear message
if (!openButton || !closeButton || !dialog) {
  console.error('Tooltip elements not found. Check your IDs in the HTML.');
} else {
  // Open the dialog
  openButton.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', ''); // simple fallback for older browsers
    }
  });

  // Close when clicking the "CLOSE" button
  closeButton.addEventListener('click', () => {
    dialog.close ? dialog.close() : dialog.removeAttribute('open');
    openButton.focus(); // return focus to trigger (nice UX)
  });

  // Close when clicking outside the dialog box (on the backdrop)
  dialog.addEventListener('click', (e) => {
    const rect = dialog.getBoundingClientRect();
    const clickedInside =
      e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top  && e.clientY <= rect.bottom;

    if (!clickedInside) {
      dialog.close ? dialog.close() : dialog.removeAttribute('open');
      openButton.focus();
    }
  });

  // Close on Escape for good UX
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dialog.close ? dialog.close() : dialog.removeAttribute('open');
      openButton.focus();
    }
  });
}



// ===== SIDEBAR FUNCTIONALITY =====

class SidebarManager {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.sidebarOverlay = document.getElementById('sidebarOverlay');
        this.mainContent = document.getElementById('mainContent');
        this.menuToggle = null;
        this.isOpen = false;
        
        this.init();
        this.createMenuToggle();
    }
    
    init() {
        // toggle button in sidebar
        this.sidebarToggle?.addEventListener('click', () => this.toggleSidebar());
        
        // overlay click to close
        this.sidebarOverlay?.addEventListener('click', () => this.closeSidebar());
        
        // navigation items
        this.setupNavigation();
        
        // expandable menu items
        this.setupExpandableMenus();
        
        // search functionality
        this.setupSearch();
        
        // escape key to close sidebar
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeSidebar();
            }
        });
        
        // window resize handler
        window.addEventListener('resize', () => this.handleResize());
    }
    
    createMenuToggle() {
        // create hamburger menu button
        this.menuToggle = document.createElement('button');
        this.menuToggle.className = 'menu-toggle';
        this.menuToggle.innerHTML = '<i class="bx bx-menu"></i>';
        this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        document.body.appendChild(this.menuToggle);
    }
    
    toggleSidebar() {
        if (this.isOpen) {
            this.closeSidebar();
        } else {
            this.openSidebar();
        }
    }
    
    openSidebar() {
        this.isOpen = true;
        this.sidebar?.classList.add('open');
        this.sidebarOverlay?.classList.add('active');
        this.mainContent?.classList.add('shifted');
        
        // Hide menu toggle when sidebar is open
        if (this.menuToggle) {
            this.menuToggle.style.opacity = '0';
            this.menuToggle.style.pointerEvents = 'none';
        }
    }
    
    closeSidebar() {
        this.isOpen = false;
        this.sidebar?.classList.remove('open');
        this.sidebarOverlay?.classList.remove('active');
        this.mainContent?.classList.remove('shifted');
        
        // Show menu toggle when sidebar is closed
        if (this.menuToggle) {
            this.menuToggle.style.opacity = '1';
            this.menuToggle.style.pointerEvents = 'auto';
        }
    }
    
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item:not(.expandable)');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                
                // removes active class from all items
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                
                // adds active class to clicked items
                item.classList.add('active');
                
                // handle different sections
                const section = item.getAttribute('data-section');
                this.handleSectionChange(section);
                
                // close sidebar on selection
                if (window.innerWidth <= 768) {
                    setTimeout(() => this.closeSidebar(), 200);
                }
            });
        });
    }
    
    setupExpandableMenus() {
        const expandableItems = document.querySelectorAll('.expandable');
        expandableItems.forEach(item => {
            const link = item.querySelector('.nav-link');
            link.addEventListener('click', (e) => {
                e.preventDefault();
                item.classList.toggle('expanded');
            });
        });
        
        // handles submenu clicks
        const submenuLinks = document.querySelectorAll('.submenu-link');
        submenuLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Removes active from all nav items
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                
                // Adds active to parent expandable item
                const parentExpandable = link.closest('.expandable');
                parentExpandable.classList.add('active');
                
                // Gets the submenu text content
                const submenuText = link.querySelector('span').textContent;
                
                // Changes the page title
                const titleElement = document.querySelector('.privacyportal');
                const tableContainer = document.querySelector('.table-container');
                
                // Hides the table
                if (tableContainer) tableContainer.style.display = 'none';
                
                // Updates title
                if (titleElement) titleElement.textContent = submenuText.toUpperCase();
                
                // Closes sidebar dynamically
                if (window.innerWidth <= 768) {
                    setTimeout(() => this.closeSidebar(), 200);
                }
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('sidebarSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                this.filterNavItems(query);
            });
        }
    }
    
    filterNavItems(query) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            const text = item.querySelector('.nav-text')?.textContent.toLowerCase() || '';
            const isVisible = text.includes(query);
            item.style.display = isVisible ? 'block' : 'none';
        });
    }
    
    handleSectionChange(section) {
        // Update the main content based on section - for sidebar
        const titleElement = document.querySelector('.privacyportal');
        const tableContainer = document.querySelector('.table-container');
        
        switch(section) {
            case 'dashboard':
                if (titleElement) titleElement.textContent = 'PRIVACY PORTAL';
                if (tableContainer) tableContainer.style.display = 'block';
                break;

            case 'guide':
                if (titleElement) titleElement.textContent = 'GUIDE';
                if (tableContainer) tableContainer.style.display = 'none';
                break;

            case 'account_health':
                if (titleElement) titleElement.textContent = 'ACCOUNT HEALTH';
                if (tableContainer) tableContainer.style.display = 'none';
                break;

            case 'settings':
                if (titleElement) titleElement.textContent = 'SETTINGS';
                if (tableContainer) tableContainer.style.display = 'none';
                break;

            case 'help':
                if (titleElement) titleElement.textContent = 'HELP & SUPPORT';
                if (tableContainer) tableContainer.style.display = 'none';
                break;

            default:
                if (titleElement) titleElement.textContent = 'PRIVACY PORTAL';
                if (tableContainer) tableContainer.style.display = 'block';
        }
    }
    
    handleResize() {
        if (window.innerWidth > 768 && this.isOpen) {
            // keeps sidebar open on desktop
        } else if (window.innerWidth <= 768) {
            // closes sidebar dynamically resize
            this.closeSidebar();
        }
    }
    
    updateCommentsBadge(count) {
        const badge = document.getElementById('commentsBadge');
        if (badge) {
            badge.textContent = count;
        }
    }
}

// ##### EXISTING COMMENT FUNCTIONALITY #####

// This is where you fetch unique data from the DB 
class PrivacySectionComment {
    constructor(number, date, content, id = null) {
        this.number = number;       // Display order number(#)
        this.date = date;
        this.content = content;
        this.id = id || Math.random().toString(36).substr(2, 9); // Generate unique ID if not provided
    }
}

// Dummy data with unique IDs
const DUMMY_COMMENTS = [
    new PrivacySectionComment(1, "05/06-2025", "stinky crud app", "comment_1"),
    new PrivacySectionComment(2, "06/06-2025", "another stinky comment", "comment_2"),
    new PrivacySectionComment(3, "07/06-2025", "third stinky comment", "comment_3"),
];

// simulate loading comments
function loadPrivacySectionComments(onCommentsLoaded) {
    setTimeout(() => {
        onCommentsLoaded([...DUMMY_COMMENTS]);
        // Update sidebar badge
        if (window.sidebarManager) {
            window.sidebarManager.updateCommentsBadge(DUMMY_COMMENTS.length);
        }
    }, 100);
}

// delete comment by unique ID and update numbering (#)
function deleteCommentById(id, onDeleted, onFailureToDelete) {
    const index = DUMMY_COMMENTS.findIndex(comment => comment.id === id);
    if (index !== -1) {
        DUMMY_COMMENTS.splice(index, 1);

        // update numbering (#) after deletion
        for (let i = 0; i < DUMMY_COMMENTS.length; i++) {
            DUMMY_COMMENTS[i].number = i + 1;
        }

        onDeleted();
        
        // Update sidebar badge
        if (window.sidebarManager) {
            window.sidebarManager.updateCommentsBadge(DUMMY_COMMENTS.length);
        }
    } else {
        onFailureToDelete("Comment not found");
    }
}

// Render the table with comments
function renderCommentsTable(comments) {
    const tbody = document.querySelector("tbody");
    if (!tbody) return;
    
    tbody.innerHTML = "";

    comments.forEach(comment => {
        const tr = document.createElement("tr");

        // number column
        const tdNumber = document.createElement("td");
        tdNumber.textContent = comment.number;
        tr.appendChild(tdNumber);

        // date column
        const tdDate = document.createElement("td");
        tdDate.textContent = comment.date;
        tr.appendChild(tdDate);

        // content column
        const tdContent = document.createElement("td");
        tdContent.textContent = comment.content;
        tr.appendChild(tdContent);

        // action column with Delete button
        const tdAction = document.createElement("td");
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-button"); 
        deleteBtn.setAttribute("data-testid", `delete-btn`); // FOR SELENIUM TESTING

        // delete button click handler uses unique ID
        deleteBtn.onclick = function() {
            deleteCommentById(comment.id, () => {
                loadPrivacySectionComments(renderCommentsTable);
            }, (err) => {
                alert("Failed to delete: " + err);
            });
        };

        tdAction.appendChild(deleteBtn);
        tr.appendChild(tdAction);

        tbody.appendChild(tr);
    });
}

/* =========================================================

// ===== USER MANAGEMENT ===== where username is dynamically displayed, will redo this feature in later stages
/*
function fetchUsername() {  
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve("Hilary Duff");
        }, 200);
    });
}
*/

/* sign out function. connect the sign in page here so that users are redirected to the sign in page upon signing out

function signOut() {
    alert("Signing out...");
    window.location.href = "signin.html"; // redirects to sign in page for future purposes
}

   --------------------------------------------------------- */


// ===== INITIALIZATION =====

document.addEventListener("DOMContentLoaded", async () => {
    // Initialize sidebar
    window.sidebarManager = new SidebarManager();
    
    // Load comments
    loadPrivacySectionComments(renderCommentsTable);
    
    // Setup user info
    const usernameSpan = document.getElementById("username");
    const sidebarUsernameSpan = document.getElementById("sidebar-username");
    /*
    const signOutBtn = document.getElementById("signOutBtn");
    const sidebarSignOutBtn = document.getElementById("sidebar-signout");
    */

    try {
        const username = await fetchUsername();
        if (usernameSpan) usernameSpan.textContent = username;
        if (sidebarUsernameSpan) sidebarUsernameSpan.textContent = username;
    } catch {
        if (usernameSpan) usernameSpan.textContent = "Guest";
        if (sidebarUsernameSpan) sidebarUsernameSpan.textContent = "Guest";
    }

    /* Setup sign out buttons
    if (signOutBtn) signOutBtn.addEventListener("click", signOut);
    if (sidebarSignOutBtn) sidebarSignOutBtn.addEventListener("click", signOut);
    */
});

/* =========================================================
   Tooltip button + Coachmarks settings
    Dashboard-only tooltip visibility
    Hide tooltip when sidebar is open
    wo coachmarks:
        data-row="content"  → "Your comment"
       data-row="action"   → "Choose your action"
    Reposition on scroll, close on Esc + outside click
   --------------------------------------------------------- */

//  stuff the feature needs 
const __tt_wrapper = document.getElementById('tooltip');     // wrapper around the button
const __tt_button  = document.getElementById('tooltip-btn'); // the red info button
const __sidebar    = document.getElementById('sidebar');     // your existing sidebar

// get current section & sync tooltip visibility 
function __getActiveSection() {
  const active = document.querySelector('.nav-item.active');
  return active ? active.getAttribute('data-section') : null;
}

function __hideTooltip() {
  __tt_wrapper?.classList.add('tooltip--hidden');
  window.__coachmarkCleanup?.();
}

function __showTooltip() {
  __tt_wrapper?.classList.remove('tooltip--hidden');
}

function __syncTooltipVisibility() {
  if (!__tt_wrapper) return;
  const onDashboard  = __getActiveSection() === 'dashboard';
  const sidebarOpen  = !!__sidebar && __sidebar.classList.contains('open');
  const shouldHide   = !onDashboard || sidebarOpen;
  shouldHide ? __hideTooltip() : __showTooltip();
}

// run once on load
__syncTooltipVisibility();

// re-run when nav classes change (in case other code activates sections)
const __navList = document.querySelector('.sidebar-nav .nav-list');
if (__navList) {
  new MutationObserver(__syncTooltipVisibility).observe(__navList, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class']
  });
}

// re-run when the sidebar toggles its "open" class
if (__sidebar) {
  new MutationObserver(__syncTooltipVisibility).observe(__sidebar, {
    attributes: true,
    attributeFilter: ['class']
  });
}

// also re-sync after any nav clicks we handle here
document.querySelectorAll('.nav-list .nav-link, .submenu-link').forEach(a => {
  a.addEventListener('click', () => setTimeout(__syncTooltipVisibility, 0));
});

// Coachmarks: create + position
function __createCoachmark(text) {
  const el = document.createElement('div');
  el.className = 'coachmark is-hidden';
  el.innerHTML = '<p class="coachmark__title"></p>';
  el.querySelector('.coachmark__title').textContent = text;
  document.body.appendChild(el);
  return el;
}

function __positionCoachmark(box, target, gap = 12) {
  if (!box || !target) return;
  const r = target.getBoundingClientRect();

  // make measurable (offscreen first)
  box.classList.remove('is-hidden');
  box.style.top = '-9999px';
  box.style.left = '-9999px';

  const b = box.getBoundingClientRect();
  const preferredLeft = r.left + (r.width - b.width) / 2;
  const minLeft = 12;
  const maxLeft = window.innerWidth - b.width - 12;
  const left = Math.max(minLeft, Math.min(preferredLeft, maxLeft));
  const top  = Math.max(12, r.top - b.height - gap);

  box.style.left = left + 'px';
  box.style.top  = top + 'px';
}

// keep these around to avoid re-creating each click
let __coachA, __coachB;

function __showCoachmarks() {
  const targetContent = document.querySelector('[data-row="content"]');
  const targetAction  = document.querySelector('[data-row="action"]');

  if (!targetContent || !targetAction) {
    console.error('[coachmarks] Missing [data-row="content"] or [data-row="action"] targets.');
    return;
  }

  __coachA = __coachA || __createCoachmark('Your comment');
  __coachB = __coachB || __createCoachmark('Choose your action');

  __positionCoachmark(__coachA, targetContent);
  __positionCoachmark(__coachB, targetAction);

  // keep attached on viewport changes
  const onMove = () => {
    __positionCoachmark(__coachA, targetContent);
    __positionCoachmark(__coachB, targetAction);
  };
  window.addEventListener('resize', onMove);
  window.addEventListener('scroll', onMove, { passive: true });

  // cleanup function stored on window so other handlers can use it
  window.__coachmarkCleanup = () => {
    __coachA?.classList.add('is-hidden');
    __coachB?.classList.add('is-hidden');
    window.removeEventListener('resize', onMove);
    window.removeEventListener('scroll', onMove);
  };
}

function __toggleCoachmarks() {
  // do nothing if the tooltip is hidden (not on dashboard or sidebar open)
  if (__tt_wrapper?.classList.contains('tooltip--hidden')) return;

  const visible = document.querySelector('.coachmark:not(.is-hidden)');
  if (visible) window.__coachmarkCleanup?.();
  else __showCoachmarks();
}

// click toggle coachmarks
__tt_button?.addEventListener('click', __toggleCoachmarks);

// Esc close
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.__coachmarkCleanup?.();
});

// outside click close, but ignore clicks on the button itself
document.addEventListener('click', (e) => {
  const onCoach   = e.target.closest('.coachmark');
  const onTrigger = e.target.closest('#tooltip-btn');
  if (!onCoach && !onTrigger) window.__coachmarkCleanup?.();
});
