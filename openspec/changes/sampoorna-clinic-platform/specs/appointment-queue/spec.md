# Spec Delta

## Purpose

Defines how patients request appointments online and how doctors manage both incoming requests and walk-in patients inside a live clinic queue.

## ADDED Requirements

### Requirement: Online appointment request submission
The system SHALL allow patients to submit an appointment request directly on `/` (`#book`) or `/book` with name, phone number, specialty (Eye or Dental), preferred date, session (`Morning 11 AM - 2 PM` or `Afternoon 2 PM - 5 PM`), optional note, and an explicit privacy consent checkbox, plus an optional pre-filled WhatsApp handoff.

#### Scenario: Valid request submitted
- **WHEN** a patient fills required fields, selects a session, checks the consent box, and submits the booking form
- **THEN** the system saves the request with status `requested` and shows a confirmation message stating no online payment is required along with clinic phone and WhatsApp options

#### Scenario: Patient chooses WhatsApp handoff
- **WHEN** a patient clicks `Send via WhatsApp` after selecting a specialty or symptom
- **THEN** the system opens a WhatsApp chat URL pre-filled with the selected specialty and reason for the primary clinic number

#### Scenario: Consent checkbox unchecked
- **WHEN** a patient tries to submit the form without checking the consent box
- **THEN** the system blocks submission and displays a clear inline validation prompt

### Requirement: Fast walk-in entry inside Today's Queue
Authenticated doctors SHALL be able to add a walk-in patient directly to Today's Queue by entering name, phone, age/sex (optional at intake), and specialty (Eye or Dental), reusing an existing patient record if the phone number matches.

#### Scenario: Returning patient walks in
- **WHEN** a doctor adds a walk-in using a phone number that already exists
- **THEN** the system links the queue entry to the existing patient profile instead of creating a duplicate patient

#### Scenario: New walk-in patient
- **WHEN** a doctor adds a walk-in with a new phone number
- **THEN** the system creates both the patient record and a queue entry with status `waiting`

### Requirement: Queue status lifecycle and automatic refresh
The portal queue SHALL display requests and walk-ins filtered by date and specialty with statuses (`requested`, `waiting`, `in_consultation`, `completed`, `cancelled`, `no_show`) and refresh automatically when entries change.

#### Scenario: New web request arrives while queue is open
- **WHEN** a patient submits an appointment request from the public website while a doctor has Today's Queue open
- **THEN** the queue view updates automatically without requiring a manual page reload

#### Scenario: Doctor updates entry status
- **WHEN** a doctor transitions a queue entry from `waiting` to `completed`
- **THEN** the updated status persists and remains visible in appointment history
