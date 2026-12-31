# Spec Delta

## Purpose

Defines prescription printing calibrated for Sampoorna's physical pre-printed prescription cards, with adjustable print margins and an optional full-letterhead mode for blank paper.

## ADDED Requirements

### Requirement: Pre-printed prescription card mode
The prescription print view SHALL default to a body-only layout that omits the clinic letterhead and applies configurable top, bottom, left, and right margin offsets so printed content aligns accurately onto Sampoorna's physical pre-printed card.

#### Scenario: Doctor prints onto pre-printed card
- **WHEN** a doctor clicks Print Prescription with Pre-Printed Card mode enabled
- **THEN** only patient metadata, visit date, Rx medicines, advice, specialty details (when present), and follow-up date render inside the calibrated margin box with no duplicate header or footer logo

### Requirement: Configurable margin calibration per doctor
Authenticated doctors SHALL be able to adjust and save print margin offsets (in millimeters) and page size inside `/portal/settings`, and preview a calibration border test page before printing real prescriptions.

#### Scenario: Adjusting top margin offset
- **WHEN** a doctor changes the top margin offset and prints a test page
- **THEN** the updated margin persists for subsequent prescription prints by that doctor

### Requirement: Optional blank-paper letterhead mode
The print view SHALL provide a manual toggle to include a full branded Sampoorna letterhead (clinic name, doctor details, address, phone numbers, and OPD hours) when printing on blank paper.

#### Scenario: Pre-printed cards run out
- **WHEN** a doctor switches the print toggle to Blank Paper (With Letterhead)
- **THEN** the output includes the full Sampoorna header and footer around the prescription content
