# Spec Delta

## Purpose

Defines authentication, role-based access boundaries, and no-code public website content management with immediate public refresh inside `/portal`.

## ADDED Requirements

### Requirement: Authenticated portal access and role boundaries
All `/portal` routes and patient data operations SHALL require authentication. The system SHALL support distinct doctor accounts (`role = 'doctor'`) in v1 and enforce a dormant `staff` role model (`role = 'staff'`) that can manage queue entries and public site content without access to clinical notes or prescriptions.

#### Scenario: Unauthenticated visitor accesses portal
- **WHEN** a signed-out visitor navigates to `/portal` or any nested portal route
- **THEN** the system redirects to the portal login screen without returning patient data

#### Scenario: Dormant staff role isolation
- **WHEN** a user account is assigned `role = 'staff'`
- **THEN** database access rules deny reading or mutating clinical visit notes, diagnoses, and prescriptions while permitting queue intake and public content updates

### Requirement: No-code website content editor
Authenticated doctors SHALL be able to edit OPD hours, clinic subtitle/contact info, holiday or camp notices, Eye and Dental services list, gallery photos, and social media links using plain form controls in `/portal/settings` without modifying code.

#### Scenario: Updating OPD hours
- **WHEN** Dr. Susmita updates OPD hours and saves
- **THEN** the updated hours appear on the public website and footer immediately

#### Scenario: Uploading a clinic photo
- **WHEN** a doctor uploads a clinic camp photo with a short caption
- **THEN** the photo appears in the public Clinic Updates / Gallery section and can be removed later with one click

### Requirement: Instant public content refresh without redeployment
Saving any public website content change in `/portal` SHALL trigger on-demand cache revalidation so visitors see updated notices, hours, services, or photos within seconds without rebuilding or redeploying the app.

#### Scenario: Notice banner toggled off
- **WHEN** a doctor disables an active notice banner and saves
- **THEN** the next public page request omits the banner immediately
