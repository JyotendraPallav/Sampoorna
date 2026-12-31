# Spec Delta

## Purpose

Defines clinical patient record lookup, visit history, progressive-disclosure visit entry, offline draft safety, follow-up tracking, and report attachments for Sampoorna's doctors.

## ADDED Requirements

### Requirement: Patient search and visit history timeline
Authenticated doctors SHALL be able to search patients by phone number or name and view a chronological timeline of past visits, diagnoses, prescriptions, specialty notes, follow-up dates, and attached reports across Eye and Dental care.

#### Scenario: Search by partial phone number
- **WHEN** a doctor enters at least 4 digits of a patient's phone number
- **THEN** the system lists matching patient profiles with name, age/sex, phone, and last visit date

#### Scenario: View returning patient timeline
- **WHEN** a doctor opens a patient profile
- **THEN** all prior visits appear in reverse chronological order with specialty tags (`Eye` or `Dental`) and a button to print any past prescription

### Requirement: Progressive-disclosure visit entry
The visit entry form SHALL display only core fields by default (complaint, diagnosis/notes, medicines list with dose/timing/duration, advice, and follow-up date) and keep specialty-specific fields collapsed under an expandable **Advanced / Specialty Details** section.

#### Scenario: Routine visit saved using default fields
- **WHEN** a doctor fills core visit fields and saves without expanding Advanced / Specialty Details
- **THEN** the visit saves cleanly with empty optional specialty data

#### Scenario: Ophthalmologist enters refraction details
- **WHEN** a doctor expands Advanced / Specialty Details for an Eye visit and enters OD/OS visual acuity and spectacle Rx values (Sph, Cyl, Axis, Add)
- **THEN** the structured eye metrics persist with the visit and appear on both the timeline and printed prescription

#### Scenario: Dentist enters tooth and procedure details
- **WHEN** a doctor expands Advanced / Specialty Details for a Dental visit and enters tooth numbers or procedure notes
- **THEN** the dental notes persist with the visit and appear on the timeline

### Requirement: Draft auto-save and offline error resilience
The visit entry form SHALL continuously save unsaved edits as a local browser draft keyed by patient/visit context and display a clear warning banner when a network save fails without clearing the doctor's typed input.

#### Scenario: Network drops during save
- **WHEN** a doctor clicks Save while internet connectivity fails
- **THEN** the system shows a clear offline/retry banner and preserves all typed text in the form and local draft

#### Scenario: Reload recovers draft
- **WHEN** a doctor accidentally reloads or returns to the unfinished visit form after a disconnect
- **THEN** the system restores the local draft and indicates that unsaved changes are recovered

### Requirement: Optional report and photo attachments
Authenticated doctors SHALL be able to upload image or PDF attachments (such as outside lab reports or previous paper prescriptions) to a patient's visit record and view them securely via authenticated access.

#### Scenario: Doctor uploads outside report
- **WHEN** a doctor attaches a photo or PDF to a visit
- **THEN** the file is stored privately behind authentication and linked to that visit on the patient timeline
