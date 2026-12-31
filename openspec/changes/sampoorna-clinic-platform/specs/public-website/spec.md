# Spec Delta

## Purpose

Defines the patient-facing public website for Sampoorna Eye and Dental Care Clinic, covering brand presentation, doctor profiles, services, location, social links, clinic updates, SEO previews, privacy notice, and dormant bilingual readiness.

## ADDED Requirements

### Requirement: Dual-specialty clinic overview and doctor profiles
The public website SHALL present Sampoorna's Eye and Dental specialty explorer, tagline, live Open Today status pill (`11:00 AM - 5:00 PM`), ₹200 consultation fee with walk-in/no-prepayment reassurance, address, phone numbers, and doctor cards with portraits and plain-English credential summaries for Dr. Kundan Kumar and Dr. Susmita Suman.

#### Scenario: Patient views home page on mobile
- **WHEN** a patient opens `sampoornacare.in` on a smartphone
- **THEN** the page displays the clinic brand, Eye and Dental specialty explorer, both doctor cards with plain-English training summaries, `Open Today • 11:00 AM - 5:00 PM` status, ₹200 consultation fee cue, Paliganj address, and sticky bottom Call and Book Visit bar without horizontal scrolling

### Requirement: Symptom quick-select chips and location FAQ
The public website SHALL offer one-tap symptom chips (covering vision/glasses, cataract, red eye, and tooth pain/RCT) that jump to and pre-fill the booking form, alongside a location FAQ noting Shri Balaji Medicine Centre downstairs and assistance for elderly patients reaching the 2nd floor.

#### Scenario: Eye patient taps a symptom chip
- **WHEN** a patient taps `Cataract Checkup` or `Blurry Vision / Glasses` in the hero
- **THEN** the page scrolls to the booking section with Eye selected and the reason field pre-filled

#### Scenario: Patient checks clinic accessibility
- **WHEN** a patient views the Location & FAQ section
- **THEN** the page states walk-in availability, the ground-floor pharmacy landmark, and the clinic phone number for 2nd-floor assistance for elders

### Requirement: Active notice banner and clinic updates gallery
The public website SHALL render an optional clinic notice banner when an active notice is published and a Clinic Updates / Gallery section displaying uploaded photos and announcements.

#### Scenario: Holiday notice is published
- **WHEN** an administrator publishes a holiday or health-camp notice
- **THEN** the public website displays that notice prominently until it is disabled or removed

#### Scenario: No active notice exists
- **WHEN** there are no active notices configured
- **THEN** the public website omits the notice banner cleanly with no empty placeholder bar

### Requirement: Social links and direct contact actions
The public website SHALL provide direct Call (`tel:`) and WhatsApp links for the clinic numbers (`7903742347` and `9163426881`), a Google Maps directions link, and links to configured social media profiles without requiring automated third-party API feed tokens.

#### Scenario: Patient taps WhatsApp CTA
- **WHEN** a patient taps the WhatsApp button on the public website
- **THEN** the device opens a WhatsApp chat link targeting the primary clinic WhatsApp number with a pre-filled greeting

### Requirement: Local SEO, WhatsApp link previews, and privacy policy
The public website SHALL expose Open Graph metadata, a preview card image, local clinic structured data, and a plain-language `/privacy` page describing how patient contact and visit records are stored and protected.

#### Scenario: Link shared on WhatsApp
- **WHEN** the clinic URL is shared in a messaging app that reads Open Graph tags
- **THEN** the preview displays Sampoorna's title, description covering Eye & Dental care in Paliganj, and branded preview image

#### Scenario: Patient visits privacy policy
- **WHEN** a patient navigates to `/privacy`
- **THEN** the page explains data collection, login-protected clinical storage, and clinic contact details for removal requests

### Requirement: Dormant Hindi language toggle readiness
The public website SHALL default to English and structure UI copy through a translation lookup layer so a Hindi language toggle can be enabled later without rewriting page layouts. The toggle control SHALL remain hidden while Hindi localization is inactive.

#### Scenario: Default v1 render
- **WHEN** a patient visits any public route in v1
- **THEN** all text renders in English and the Hindi toggle control is not visible
