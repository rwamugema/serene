# Vendor Features

> Vendors interact with the platform through a dedicated vendor dashboard. The experience is focused on product management and fulfilment confirmation.

---

## 4.2.1 Vendor Onboarding

Onboarding follows a structured flow designed to collect enough information for admin review while remaining frictionless for legitimate businesses.

- **Step 1 — Account Registration:** email, password, business name, primary contact name, phone number
- **Step 2 — Business Profile:** service category (one or more), physical address, brief description of services offered
- **Step 3 — Submission:** profile submitted to admin queue; vendor sees "pending approval" state
- **Step 4 — Approval Notification:** vendor is notified (in-app message in MVP) and gains access to product creation

> **Note:** Vendors may only list products after approval. Attempting to access product creation before approval returns a locked state with estimated review timeline.

---

## 4.2.2 Product Creation

Product creation is a structured form that guides vendors through all required fields and optional enhancements.

- Select the parent service category from the admin-defined list
- Enter product name (max 100 characters) and full description (max 1000 characters)
- Upload up to 5 product images (JPG/PNG, max 5MB each) — stored but not displayed in MVP v1
- **Toggle: Enable Variants** — allows vendor to define variant labels (e.g. 'Small', 'Medium', 'Large'; 'White', 'Mahogany')
- **Toggle: Requires Measurements** — flags the product so customers are prompted to enter measurements when selecting it
- **Toggle: Allow Custom Requests** — adds a free-text field for customers to add special instructions
- Submit for admin review — product enters PENDING state

> **Note:** Vendors do **not** set pricing in MVP. Pricing discussions happen off-platform between vendor and family. This simplifies the trust model and avoids payment infrastructure requirements.

---

## 4.2.3 Product Management

After products are live, vendors manage their catalogue through a simple product list view.

- View all products with current status (Pending, Approved, Rejected, Deactivated)
- Edit a product — edits to an approved product revert it to PENDING for re-review
- View rejection reason if a product was rejected — and resubmit after making corrections
- Disable a product — removes it from customer browsing without deleting (can re-enable)
- View how many times a product has been included in funeral cases

---

## 4.2.4 Order (Funeral Case) Handling

When a customer adds a vendor's product to a funeral case, the vendor receives a fulfilment request. This is the vendor's primary operational workflow.

- Receive notification of new funeral case item assignment (in-app notification in MVP)
- View full case context: deceased name, funeral date, location, and all items in the case
- View product-specific details: selected variant, measurements provided (if applicable), custom request notes
- Accept the request — confirms vendor can fulfil this item for this case
- Reject the request with a reason — customer is notified and can select a different vendor product
- Update fulfilment status as the case progresses

### Vendor Fulfilment Status Flow

```
Accepted → In Progress → Ready → Delivered
```

| Vendor Status | Meaning                                 | Customer Sees                    |
|---------------|-----------------------------------------|----------------------------------|
| Pending       | Request sent, vendor has not responded  | Awaiting vendor confirmation     |
| Accepted      | Vendor confirmed they can fulfil        | Confirmed                        |
| Rejected      | Vendor cannot fulfil this request       | Please select another vendor     |
| In Progress   | Vendor is preparing the item/service    | Being prepared                   |
| Ready         | Item/service is ready for the funeral   | Ready                            |
| Delivered     | Item/service has been delivered/completed | Completed                      |
