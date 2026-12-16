# Digital Form Analytics

This repository contains a JavaScript tracking example using Google Tag Manager's [data layer](https://developers.google.com/tag-platform/tag-manager/datalayer) for a Polish primary-care (POZ) e-declaration form.

## What the script tracks

| Event | When it is sent | Parameters |
| --- | --- | --- |
| `poz_declaration_page_load` | When the script runs | `entry_type`: `internal_navigation` if the referrer starts with the current site origin, otherwise `direct_landing` |
| `poz_declaration_form_start` | Once, on the first change to an input inside `.radio-group` | — |
| `poz_declaration_step_complete` | When the corresponding accordion step is opened or its tracked selection changes | `step_number`, `step_name`, and, for steps 1 and 3, the selected form values |
| `generate_lead` | When the user clicks the button whose text contains “podpisz Profilem Zaufanym” (“sign with a Trusted Profile”) | `type: poz_declaration_online_signed` |

The tracked steps are declaration type and frequency (step 1), personal data (step 2), facility and personnel (step 3), and consents (step 4). Step 2 and step 4 events contain only step metadata. Step 1 and step 3 are sent again if their tracked selections change; unchanged selections are not sent again. The script tracks the signature-button click, not whether signing or submission ultimately succeeds.

## Privacy considerations

The script pushes facility, doctor, and nurse names entered in the form to the dataLayer. Before deployment, the data controller should verify that collecting these values and sharing them with any analytics service is covered by an appropriate legal basis and privacy information. Do not treat the form’s Profil Zaufany (Trusted Profile) signature or Google Consent Mode as consent to analytics processing. Where possible, avoid sending names or other directly identifying data to analytics.

> [!NOTE]
> See also: [Google Consent Mode documentation](https://developers.google.com/tag-platform/security/guides/consent?consentmode=advanced)
