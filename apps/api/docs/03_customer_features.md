# Customer Features

> The customer experience is designed for minimal friction. A grieving family representative must be able to build a complete funeral arrangement without training or support.

---

## 4.3.1 Funeral Case Creation

A Funeral Case is the organising container for the entire arrangement. Creation takes under 2 minutes.

- Enter deceased's full name
- Enter date of passing
- Enter planned funeral date and time
- Enter funeral location (venue name and address or area)
- Add optional notes about cultural, religious, or family preferences
- Case is created with status: **Draft** — customer can begin adding products immediately

> **Note:** Customers can have multiple active funeral cases (e.g. a family handling multiple losses, or a funeral home acting on behalf of a family).

---

## 4.3.2 Service Browsing

The browse experience is structured around services (categories) to guide families through the logical components of a funeral.

- View all active services on the platform homepage
- Select a service to see all approved, active products listed under it
- Filter products within a service by vendor *(future enhancement)*
- Each product card displays:
  - Product name
  - Vendor business name
  - Short description
  - Variant count
  - Measurement required flag
  - Custom request available flag

---

## 4.3.3 Product Selection

Product selection is the moment a customer adds a vendor offering to their funeral case.

- Open product detail page: full description, vendor info, all available variants
- **If product has variants:** select one variant (required before adding to case)
- **If product requires measurements:** fill in measurement fields (e.g. height, weight, chest — vendor-defined labels)
- **If product allows custom requests:** enter free-text notes (e.g. "please engrave initials J.K.M")
- Select the funeral case to add this product to (if customer has multiple active cases)
- Add to case — creates a FuneralCaseItem with PENDING vendor status

> **Note:** Customers may add multiple products from different vendors across multiple services to a single funeral case.

---

## 4.3.4 Case Tracking

Once products are added, the customer's funeral case becomes a live coordination dashboard.

- View all items in the case grouped by service category
- See per-item vendor status: Pending / Accepted / In Progress / Ready / Delivered
- See overall case completion percentage based on vendor confirmations
- Remove an item from the case if a vendor rejects and customer does not want to replace it
- Browse and replace a rejected item with an alternative product from a different vendor

> **Note:** No payment is processed on-platform in MVP. Financial arrangements are made directly between the family and each vendor.

### Case Status Overview

| Case Status | Meaning                                                |
|-------------|--------------------------------------------------------|
| Draft       | Case created, products being selected                  |
| Active      | At least one product added and sent to a vendor        |
| Completed   | All vendor items marked as Delivered                   |
| Cancelled   | Case closed by customer or admin                       |
