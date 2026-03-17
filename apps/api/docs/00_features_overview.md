# Amahoro Platform — Features Overview

> **Amahoro** is a funeral management and marketplace platform that connects bereaved families with trusted, vetted funeral service vendors in a single coordinated experience.
>
> Platform focus: **coordination, trust, and simplicity** — not aggressive ecommerce.

---

## Guiding Principles

| Principle                  | Meaning in Practice                                                                 |
|----------------------------|-------------------------------------------------------------------------------------|
| Dignity over speed         | No aggressive upselling. No countdown timers. Families move at their own pace.      |
| Simplicity over features   | Every screen should be usable by a grieving person in under 60 seconds.             |
| Trust over automation      | Vendors are human-verified. Products are admin-moderated. No anonymous listings.    |
| Manual-first, tech-assisted| The platform supports human coordination — it does not replace it.                  |

---

## User Roles

| Role     | Who They Are                                          | Primary Goal                                              |
|----------|-------------------------------------------------------|-----------------------------------------------------------|
| Admin    | Platform owner / operations team                      | Moderate, approve, and oversee the entire ecosystem       |
| Vendor   | Funeral service businesses                            | List services, receive case requests, confirm fulfilment  |
| Customer | Family representative organizing a funeral            | Build a funeral case, select vendors, track progress      |

---

## Core Concepts

### Service
An admin-defined category of funeral need. The top-level taxonomy of the marketplace.
- Examples: Caskets, Clothing, Flowers, Transport, Burial Services

### Product
A specific offering created by a Vendor under a Service. All products must be admin-approved before becoming visible to customers.
- May optionally include: variants, measurement requirements, custom request fields

### Funeral Case
A grouping entity created by a Customer to coordinate a complete funeral arrangement. Contains: deceased details, funeral date, location, and one or more selected products from vendors.

---

## Feature Files

| File | Role | Features Covered |
|------|------|-----------------|
| [01_admin_features.md](./01_admin_features.md) | Admin | Service management, vendor management, product moderation, case oversight |
| [02_vendor_features.md](./02_vendor_features.md) | Vendor | Onboarding, product creation, product management, order handling |
| [03_customer_features.md](./03_customer_features.md) | Customer | Case creation, service browsing, product selection, case tracking |

---

## MVP Scope Summary

### Included
- Vendor onboarding & admin approval flow
- Service category management
- Product creation, moderation & management
- Funeral case creation with deceased details
- Product selection with variants, measurements & custom requests
- Vendor confirmation & fulfilment status updates
- Customer case tracking
- Role-based access control across all three roles

### Excluded from MVP
- Online payments
- Pricing display
- Automated email/SMS notifications
- Inventory tracking
- Logistics optimisation
- Mobile app (iOS/Android)
- Vendor analytics
- Review & rating system
- Multi-language support

---

## MVP Success Criteria

- [ ] At least 5 vendors onboarded, approved, and listing active products
- [ ] At least 3 customers have created complete funeral cases across multiple vendors
- [ ] Vendors can receive, review, and confirm or reject case items without assistance
- [ ] Admins can moderate the full flow without developer intervention
- [ ] Zero data integrity errors across a 30-day pilot period
- [ ] Customer feedback confirms case assembly requires no training or documentation
