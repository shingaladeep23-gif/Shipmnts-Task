# PROTOTYPE V2 — make it complete and generic

Read this alongside the original context file. This supersedes it where they conflict.

Three problems to fix, in priority order.

---

## Problem 1 — Only one chat opens

Right now only Priya Shah is wired up. Every other conversation is dead, so a reviewer clicking around hits nothing.

**Fix: every chat in the list must open, and each must have its own conversation, its own metadata and its own orders.**

Six customers, each demonstrating a different state so the reviewer sees range:

| Customer | What it shows |
|---|---|
| **Priya Shah** | The full case — rich metadata, three orders, one unpaid. The demo path. |
| **Meera Patel** | A message worth saving that is **not yet saved** — an address sitting in the chat with an empty Address field on her profile. Reviewer can perform the save themselves. |
| **Anjali Desai** | Payment chase — two unpaid orders, largest outstanding. |
| **Kavita Joshi** | Brand new customer, profile almost empty. Shows the starting state. |
| **Ritu Mehta** | Long-standing customer, six past orders, everything paid. Shows what it looks like after a year. |
| **Sneha Trivedi** | Mid-order — one order in progress, customer asking for status. |

Each conversation should be 4–8 messages, in Hinglish where natural, and should make sense with that customer's metadata.

---

## Problem 2 — Features are unreachable

Everything must be discoverable by clicking, without the jump-nav.

**Wire up all of these:**

- Long-press (click) on **any** message opens the context menu, not just the measurements one
- "Add to metadata" works from any message, and the field picker adapts to the current business type
- Tapping the chat header always opens that customer's profile
- "+ Add order" opens the order form with that customer pre-filled
- The product picker in the order form opens the catalogue
- Catalogue is reachable from a main-menu entry too, not only through an order
- Search is reachable from the chat list header, and typing filters live across all six customers' metadata
- "+ Add field" shows how a business adds a custom field

**Make search live.** Typing "unpaid" shows unpaid customers; "Satellite" shows customers at that address; "red" shows customers who ordered red. Filter the hardcoded data client-side — still no backend, but it should respond.

---

## Problem 3 — It only looks like a boutique

The brief asked for something generic. WhatsApp Business serves thousands of business types, and right now the prototype argues for one.

**Fix: a business-type switcher.** A small control (top of the chat list, or in the jump-nav) that swaps the entire demo between three businesses. This is the single most important addition — it turns a claim into a demonstration.

### Boutique (default)
- Metadata fields: Measurements · Address · Material preference · Buys during · Age group
- Catalogue: Cotton Anarkali Kurta — variants are **colours** (Red, Blue, Black, Green, White), sub-options are **sizes** (S/M/L/XL)
- Customers: Priya Shah, Meera Patel, Anjali Desai, Kavita Joshi, Ritu Mehta, Sneha Trivedi
- Sample message worth saving: "Bust 36, waist 30, length 42"

### Cake shop
- Metadata fields: Eggless · Cream preference · Delivery address · Occasion · Allergies
- Catalogue: Chocolate Truffle Cake — variants are **flavours** (Chocolate, Butterscotch, Red Velvet, Pineapple, Black Forest), sub-options are **weights** (500g / 1kg / 1.5kg / 2kg)
- Customers: Rohan Mehta, Divya Nair, Farhan Ali, Sunita Rao, Karthik Iyer, Neha Bansal
- Sample message worth saving: "Eggless chahiye, aur cream kam rakhna"

### Coaching class
- Metadata fields: Batch · Fee status · Parent contact · Subjects · Attendance
- Catalogue: JEE Foundation Course — variants are **batches** (Morning, Afternoon, Evening, Weekend), sub-options are **durations** (3 months / 6 months / 1 year)
- Customers: Aarav Sharma, Ishita Gupta, Vivek Menon, Tanya Kapoor, Siddharth Jain, Riya Chauhan
- Sample message worth saving: "Papa ka number 98xxx hai, fees ke liye"

**When the reviewer switches business type, everything changes** — chat list, conversations, metadata fields, catalogue product, variant names. The screens stay identical in structure.

**Add one line of text near the switcher:** *"Same feature, different business. Only the fields change."*

That sentence is the entire argument for why this generalises.

---

## What stays the same

- Still a mock. Hardcoded data, no backend, no persistence, no fetch, no localStorage.
- Still `useState`, no router.
- Still 390px mobile in a phone bezel, no breakpoints.
- Still WhatsApp Business visual language, same hex values.
- Keep the garment silhouettes approach — extend it to cakes and course cards with the same flat-SVG treatment.
- Keep the labels row and encryption notice.
- **Remove the per-size stock counts** — inventory is not in the PRD and it invites questions about a feature that was not proposed.

## Scope note

More complexity is acceptable here. Restructure the data layer so business type is a top-level switch and everything else reads from it — that will be cleaner than branching in components.

Build it, then tell me what you changed and anything you were unsure about.
