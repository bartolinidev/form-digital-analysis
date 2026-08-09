// PAGE LOAD

const isInternal =
	document.referrer && document.referrer.startsWith(window.location.origin);

window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
	event: 'poz_declaration_page_load',
	entry_type: isInternal ? 'internal_navigation' : 'direct_landing',
});

// STATE -> DUPLICATION PREVENTION

let highestStepReached = 0;
let lastStep1State = null; // declaration type
let lastStep3State = null; // facility and personel pick

// Step2 - personal data (skipped)
// Step4 - marketing consent (skipped)
// Step5 - signature (no need to be saved in state)

// FORM START

document.addEventListener(
	'change',
	function (event) {
		if (event.target.closest('.radio-group') && event.target.matches('input')) {
			if (highestStepReached < 1) highestStepReached = 1;

			window.dataLayer = window.dataLayer || [];
			window.dataLayer.push({
				event: 'poz_declaration_form_start',
			});
		}
	},
	{ once: true },
);

// FOR WHO + FREQUENCY

function processStep1() {
	const declarationFor =
		document.querySelector('input[name="declarationType"]:checked')?.value ||
		'not_selected';
	const declarationFrequency =
		document.querySelector('input[name="_declarationCount"]:checked')?.value ||
		'not_selected';

	const currentState = `${declarationFor}|${declarationFrequency}`;

	if (currentState !== lastStep1State) {
		if (highestStepReached < 2) highestStepReached = 2;
		lastStep1State = currentState;

		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			event: 'poz_declaration_step_complete',
			step_number: 1,
			step_name: 'declaration_type',
			declaration_for: declarationFor,
			declaration_frequency: declarationFrequency,
		});
	}
}

// PERSONAL DATA

function processStep2() {
	if (highestStepReached < 3) {
		highestStepReached = 3;
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			event: 'poz_declaration_step_complete',
			step_number: 2,
			step_name: 'personal_data',
		});
	}
}

// FACILITY & PERSONNEL PICK

function processStep3() {
	const facilityInput = document.querySelector(
		'input[placeholder*="placówkę"]',
	);
	const doctorInput = document.querySelector('input[placeholder*="lekarza"]');
	const doctorCountInput = document.querySelector(
		'input[name="doctor_declarationCount"]:checked',
	);
	const nurseInput = document.querySelector(
		'input[placeholder*="pielęgniarkę"]',
	);
	const nurseCountInput = document.querySelector(
		'input[name="nurse_declarationCount"]:checked',
	);

	const facility = facilityInput?.value || 'not_selected';
	const doctor = doctorInput?.value || 'not_selected';
	const doctorCount = doctorCountInput?.value || 'not_selected';
	const nurse = nurseInput?.value || 'not_selected';
	const nurseCount = nurseCountInput?.value || 'not_selected';

	const currentState = `${facility}|${doctor}|${doctorCount}|${nurse}|${nurseCount}`;

	if (currentState !== lastStep3State) {
		lastStep3State = currentState;
		if (highestStepReached < 4) highestStepReached = 4;

		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			event: 'poz_declaration_step_complete',
			step_number: 3,
			step_name: 'facility_and_personnel',
			facility_name: facility,
			doctor_name: doctor,
			doctor_declaration_frequency: doctorCount,
			nurse_name: nurse,
			nurse_declaration_frequency: nurseCount,
		});
	}
}

// CONSENTS

function processStep4() {
	if (highestStepReached < 5) {
		highestStepReached = 5;
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			event: 'poz_declaration_step_complete',
			step_number: 4,
			step_name: 'consents',
		});
	}
}

// E-SIGNATURE -> LEAD

function processStep5() {
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({
		event: 'generate_lead',
		type: 'poz_declaration_online_signed',
	});
}

// LISTENERS FOR STEP SWITCH & FINAL E-SIGNATURE

document.addEventListener('click', function (event) {
	const target = event.target;

	// Catch any clicked button or accordion header
	const navigationBtn = target.closest('button, .btn');
	const header = target.closest('.accordion-header');

	// Check target of accordion button (#collapse+no. || #explanation)
	const buttonInHeader = header ? header.querySelector('button') : null;
	const headerTargetId = buttonInHeader
		? buttonInHeader.getAttribute('data-bs-target') || ''
		: '';

	// Identify interaction types
	const btnText = navigationBtn
		? navigationBtn.textContent.trim().toLowerCase()
		: '';
	const isSignBtn =
		navigationBtn && btnText.includes('podpisz profilem zaufanym');
	const isNextBtn = navigationBtn && btnText.includes('dalej');
	const isExplanation = headerTargetId.includes('explanation');
	const isAccordionHeaderClick = header && !isExplanation;

	// Early exit if the click is not a navigation trigger
	if (!isSignBtn && !isNextBtn && !isAccordionHeaderClick) return;

	// Handle Step 5 Conversion (E-Signature)
	if (isSignBtn) {
		processStep5();
		return;
	}

	// Handle Steps 1-4 Switch
	// Small delay to allow potential form validation to run <- checking correctness of entered data by app
	setTimeout(function () {
		// Get currently open step of accordion (button without class .collapsed)
		const openButton = document.querySelector(
			'.accordion-header button:not(.collapsed)',
		);
		if (!openButton) return;

		const targetId = openButton.getAttribute('data-bs-target') || '';
		if (targetId.includes('collapse1')) {
			processStep1();
		} else if (targetId.includes('collapse2')) {
			processStep2();
		} else if (targetId.includes('collapse3')) {
			processStep3();
		} else if (targetId.includes('collapse4')) {
			processStep4();
		}
	}, 100);
});
