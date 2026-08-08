# PROTOTYPE CONTEXT

## What this is

A clickable prototype for a product assignment. It is a **mock, not an app**. No backend, no database, no persistence, no API calls. Hardcoded data, `useState` for navigation. Tapping things moves between screens that already contain the result.

This is deliberate. The brief says: *"It does not need to be fully functional — a clickable mock-up that shows the main idea and how the user journey will be, is good enough."*

Do not build real functionality. Do not add a backend. Do not persist anything.

## The product

Two additions to **WhatsApp Business**, pitched as native Meta features.

### Feature 1 — Customer metadata on the contact profile

A boutique owner runs his business on WhatsApp. He knows his repeat customers' measurements, addresses and material preferences, but there is nowhere in WhatsApp Business to store any of it. He keeps separate Google Sheets and switches screens mid-conversation.

The fix: the contact profile holds structured metadata for that customer. Fields are defined by the business, so a boutique stores measurements and a cake shop stores "eggless" or "less cream".

**Data gets in manually, in two steps.** Long-press a message → "Add to metadata" → pick which field. The information is already in the chat; he is tagging, not typing.

### Feature 2 — Catalogue variants

The current catalogue stores multiple images of one product, but cannot bifurcate a product. Five colours of one kurta means five separate unrelated entries.

The fix: one product → colour variants → each colour has its own images and its own sizes with stock.

### The link

An order on the contact profile references a specific variant — red kurta, size M. Price fills in from the catalogue.

---

## Visual direction

Must look like **WhatsApp Business on Android**. Familiarity is the argument — this is pitched as a native feature, so if it looks foreign the pitch fails.

- Header green `#075E54` · accent green `#25D366` · outgoing bubble `#DCF8C6` · incoming bubble white · chat background `#ECE5DD`
- System font stack, ~15px body
- **Mobile only.** Fix the frame at 390px wide, centred on a neutral page background so it reads as a phone. No responsive breakpoints.
- Rounded bubbles with a small tail, timestamps bottom-right inside the bubble, double blue ticks on outgoing
- New elements should feel native: same green, same type, same spacing

---

## The seven screens

Navigate with `useState`. One file is fine.

**1. Chat list**
Standard WhatsApp Business inbox. Six conversations with names, previews, timestamps, two unread badges. Tapping Priya Shah opens screen 2.

Names: Priya Shah, Meera Patel, Anjali Desai, Kavita Joshi, Ritu Mehta, Sneha Trivedi.
Previews (Hinglish, for credibility): "Bust 36, waist 30, length 42" · "Blue wala bhejo please" · "Payment kal kar dungi" · "Didi ye available hai?" · "Thank you!" · "Size chart bhejiye"

**2. Chat — Priya Shah**
Conversation: "Didi anarkali chahiye tha" / "Sure, size bhej dijiye" / **"Bust 36, waist 30, length 42"** / "Noted, colour?" / "Red".

Clicking the measurements message opens a context menu: Reply · Forward · Copy · **Add to metadata** · Delete. (Long-press is implemented as a click.)

Tapping the chat header opens screen 4.

**3. Field picker**
Bottom sheet over the chat. Title "Save to which field?" Options: Measurements · Address · Material preference · Notes · + New field. Selecting Measurements shows a brief toast and returns to the chat.

**4. Contact profile — hero screen, make this the best one**

- Photo, "Priya Shah", +91 98xxx
- **DETAILS**: Measurements 36 / 30 / 42 · Address Satellite, Ahmedabad · Material Cotton, traditional · Buys during Diwali, weddings · Age group 25–34
- **ORDERS**:
  - Anarkali · Red M · ₹4,200 · Delivered · Paid
  - Silk saree · Green · ₹8,500 · Delivered · Paid
  - Cotton kurta · Blue M · ₹2,400 · In progress · **Unpaid**
- Buttons: "+ Add order" (screen 5), "+ Add field"

**5. Add order**
Product picker with catalogue thumbnails → colour swatches → size chips. Price auto-fills (₹2,400), editable. Optional cost fields: making cost, shipping. Stage dropdown (Enquiry / In progress / Dispatched / Delivered). Payment: Unpaid / Part paid / Paid. Save returns to screen 4.

**6. Catalogue product — second hero screen**

- Image carousel with dots
- "Cotton Anarkali Kurta", ₹2,400
- **Colour swatches**: Red, Blue, Black, Green, White — selecting swaps the images
- **Size chips**: S · M · L · XL — unavailable sizes greyed and struck through. Red has S/M/L, XL out of stock. Blue only M.
- Caption showing "1 product · 5 colours · 25 photos"
- "Send to customer" button

**7. Search**
Search bar with "unpaid" typed. Results: Priya Shah — Cotton kurta ₹2,400 unpaid · Meera Patel — Lehenga ₹1,800 unpaid · Anjali Desai — Saree set ₹6,200 unpaid.
Hint row below: "Also try: red · size M · Satellite · Diwali · ready"

---

## Navigation

Add a small floating button that lets the reviewer jump directly to any of the seven screens. They will evaluate quickly and should not have to hunt.

Also make the natural path work: chat list → chat → click message → field picker → back → tap header → profile → add order → catalogue.

---

## Build notes

- React + Tailwind, Next.js app router. Deploy target Vercel.
- Everything hardcoded. No localStorage, no fetch, no persistence.
- Use flat colour blocks as placeholders for product images rather than sourcing photos.
- Skip: onboarding, login, settings, empty states, error handling, animations beyond a simple sheet slide.
- Prioritise screens 4 and 6.
