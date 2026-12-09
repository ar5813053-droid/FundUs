import { getCountry } from "@/data/countries";
import { getCurrencyMeta } from "@/data/currencies";
import { CATEGORIES } from "@/data/campaigns";

export type WizardFormValues = {
  title: string;
  category: string;
  shortDescription: string;
  story: string;
  goal: string;
  currency: string;
  beneficiaryName: string;
  organizerName: string;
  location: string;
  providerName: string;
  paymentLink: string;
  method: string;
  recipientDisplayName: string;
  instructions: string;
};

export type WizardExtras = {
  country: string;
  eligibilityAccepted: boolean;
};

/** Field-keyed errors for inline display */
export type FieldErrors = Partial<Record<string, string>>;

const MAX_GOAL = 1_000_000_000_000; // hard ceiling; server still authoritative

export function validateWizardStep(
  step: number,
  form: WizardFormValues,
  extras: WizardExtras
): FieldErrors {
  const errors: FieldErrors = {};

  if (step === 0) {
    if (!extras.eligibilityAccepted) {
      errors.eligibilityAccepted =
        "Confirm the eligibility requirements before continuing.";
    }
    return errors;
  }

  if (step === 1) {
    if (!form.title.trim()) errors.title = "Enter a campaign title.";
    else if (form.title.trim().length > 200) errors.title = "Title must be 200 characters or fewer.";

    if (!form.category) errors.category = "Select a category.";
    else if (!CATEGORIES.some((c) => c.id === form.category)) {
      errors.category = "Select a valid category.";
    }

    if (!extras.country.trim()) errors.country = "Select a country.";
    else if (!getCountry(extras.country.trim().toUpperCase())) {
      errors.country = "Select a valid country.";
    }

    if (!form.shortDescription.trim()) {
      errors.shortDescription = "Enter a short description.";
    } else if (form.shortDescription.trim().length > 500) {
      errors.shortDescription = "Short description must be 500 characters or fewer.";
    }
    return errors;
  }

  if (step === 2) {
    if (!form.story.trim()) errors.story = "Tell the campaign story.";
    else if (form.story.trim().length < 20) {
      errors.story = "Please provide a fuller story (at least 20 characters).";
    }
    // Media is optional
    return errors;
  }

  if (step === 3) {
    const code = form.currency.trim().toUpperCase();
    if (!code) errors.currency = "Select a currency.";
    else if (!getCurrencyMeta(code)) errors.currency = "Select a valid currency.";

    const goal = Number(form.goal);
    if (form.goal.trim() === "" || !Number.isFinite(goal)) {
      errors.goal = "Enter a fundraising goal greater than zero.";
    } else if (goal <= 0) {
      errors.goal = "Enter a fundraising goal greater than zero.";
    } else if (goal > MAX_GOAL) {
      errors.goal = "Goal amount is too large.";
    }
    return errors;
  }

  if (step === 4) {
    if (!form.providerName.trim()) errors.providerName = "Enter a payment provider.";
    if (!form.method.trim()) errors.method = "Enter a payment method.";
    if (!form.recipientDisplayName.trim()) {
      errors.recipientDisplayName = "Enter the recipient display name.";
    }
    const link = form.paymentLink.trim();
    const instructions = form.instructions.trim();
    if (!link && !instructions) {
      errors.paymentLink = "Provide a payment link or payment instructions.";
      errors.instructions = "Provide a payment link or payment instructions.";
    }
    if (link && !/^https?:\/\//i.test(link)) {
      errors.paymentLink = "Payment link must start with http:// or https://.";
    }
    return errors;
  }

  if (step === 5) {
    if (!form.beneficiaryName.trim()) errors.beneficiaryName = "Enter the beneficiary name.";
    if (!form.organizerName.trim()) errors.organizerName = "Enter the organizer name.";
    // location is optional public label only
    return errors;
  }

  // step 6 review — no additional fields
  return errors;
}

/** Validate steps 0–5 before final submit. Returns first failing step and its errors. */
export function validateAllWizardSteps(
  form: WizardFormValues,
  extras: WizardExtras
): { step: number; errors: FieldErrors } | null {
  for (let s = 0; s <= 5; s++) {
    const errors = validateWizardStep(s, form, extras);
    if (Object.keys(errors).length > 0) return { step: s, errors };
  }
  return null;
}

export function firstErrorKey(errors: FieldErrors): string | null {
  const keys = Object.keys(errors);
  return keys[0] ?? null;
}
