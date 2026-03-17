# Admin Features

> Admins access a dedicated dashboard separate from the customer and vendor interfaces. All admin actions are logged for audit purposes.

---

## 4.1.1 Service Management

Admins are the sole managers of the Service taxonomy. This prevents fragmented or duplicate categories from appearing in the marketplace.

- Create a new service with name and description
- Edit service name and description at any time
- Activate a service — makes it visible to customers and selectable by vendors
- Deactivate a service — hides it from browsing; existing products under it remain but are not discoverable
- View a list of all services with status (active/inactive) and product count

> **Note:** Services cannot be deleted in MVP to preserve historical funeral case integrity. Deactivation is the off-switch.

---

## 4.1.2 Vendor Management

Vendor trust is enforced through a human approval gate. No vendor goes live without admin review.

- View all pending vendor registration applications
- Review vendor business profile: name, contact info, service category, supporting documents
- Approve a vendor — grants access to vendor dashboard and product creation
- Reject a vendor — sends rejection with optional reason; vendor can reapply
- Suspend a vendor — immediately deactivates all their products and prevents new case assignments
- Reactivate a suspended vendor
- View full vendor profile including all their products and assigned funeral cases

### Vendor Status Matrix

| Vendor Status | Can Log In? | Products Visible? | Accepts New Cases? |
|---------------|-------------|-------------------|-------------------|
| Pending       | No          | No                | No                |
| Approved      | Yes         | Yes (if products approved) | Yes        |
| Suspended     | Yes (read-only) | No            | No                |
| Rejected      | No          | No                | No                |

---

## 4.1.3 Product Moderation

Every product must pass admin review before becoming visible. This is the primary quality gate for the marketplace.

- View a queue of all pending product submissions
- Review product details: name, description, service category, variants, measurement flags
- Approve a product — product becomes visible in the service browse view
- Reject a product with a mandatory written reason — vendor is notified and can resubmit
- Deactivate an already-approved product (e.g. if inappropriate content is reported)
- View full product history including approval/rejection log

### Product Status Flow

| Status      | Visible to Customers? | Who Can Trigger?                                     |
|-------------|----------------------|-----------------------------------------------------|
| PENDING     | No                   | Created by vendor, awaiting admin review             |
| APPROVED    | Yes                  | Admin approves                                       |
| REJECTED    | No                   | Admin rejects with reason; vendor can resubmit       |
| DEACTIVATED | No                   | Admin deactivates an approved product                |

```
PENDING → APPROVED
PENDING → REJECTED
APPROVED → DEACTIVATED
REJECTED → PENDING (vendor resubmits)
```

---

## 4.1.4 Funeral Case Oversight

Admins have read-only visibility over all funeral cases to support dispute resolution and quality assurance.

- View all active and completed funeral cases across all customers
- View per-case breakdown: deceased details, date, location, selected products, vendor statuses
- Filter cases by status, date range, vendor, or service category
- View vendor acceptance/rejection history within a case
- Manually intervene in disputes (direct communication is out-of-platform in MVP; platform provides case data)
