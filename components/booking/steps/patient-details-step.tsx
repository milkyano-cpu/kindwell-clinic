"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { PatientDetails, StepProps } from "@/lib/booking/types";
import { validatePatient, type PatientFieldErrors } from "@/lib/booking/patient-validation";
import { RELATIONSHIPS } from "@/lib/booking/relationships";

const emptyPatient: PatientDetails = {
  title: "", firstName: "", lastName: "", dob: "", gender: "",
  address1: "", suburb: "", state: "", postcode: "",
  mobile: "", email: "", emergencyContactName: "", emergencyContactPhone: "",
  emergencyRelationship: "", medicareNumber: "", ihiNumber: "",
};


const TITLES = ["Mr", "Mrs", "Ms", "Miss", "Dr", "Prof", "Mx"];
const GENDERS = ["Male", "Female"];
const STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];

function TextField({ label, value, placeholder, error, onChange, maxLength,}: { label: string; value: string; placeholder?: string; error?: string; maxLength?: number; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <input
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 ${
          error ? "border-red-400 focus:ring-red-400" : "border-gray-300 focus:ring-[#6E78FF]"
        }`}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function SelectField({ label, value, placeholder, options, error, onChange }: { label: string; value: string; placeholder: string; options: string[]; error?: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none rounded-lg border bg-white px-4 py-3 text-sm focus:outline-none focus:ring-1 ${
            error ? "border-red-400 focus:ring-red-400" : "border-gray-300 focus:ring-[#6E78FF]"
          }`}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function SuburbField({ value, postcode, state, error, onChange }: { value: string; postcode: string; state: string; error?: string; onChange: (v: string) => void }) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isMounted = useRef(false);

  // Sync display text when parent clears the value
  useEffect(() => { setInputText(value); }, [value]);

  useEffect(() => {
    if (!/^\d{4}$/.test(postcode) || !state) {
      setSuggestions([]);
      if (isMounted.current) { onChange(""); setInputText(""); }
      isMounted.current = true;
      return;
    }
    setLoading(true);
    fetch(`/api/suburbs?postcode=${postcode}&state=${state}`)
      .then((r) => r.json())
      .then((d) => setSuggestions(d.suburbs ?? []))
      .catch(() => setSuggestions([]))
      .finally(() => setLoading(false));
    // Only clear when postcode/state changes after initial mount
    if (isMounted.current) { onChange(""); setInputText(""); }
    isMounted.current = true;
  }, [postcode, state]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const isReady = /^\d{4}$/.test(postcode) && !!state;
  const noData = isReady && !loading && suggestions.length === 0;
  const disabled = !isReady || loading || noData;

  const filtered = suggestions.filter((s) => s.toLowerCase().startsWith(inputText.toLowerCase()));
  const showList = open && filtered.length > 0;

  const handleSelect = (s: string) => { onChange(s); setInputText(s); setOpen(false); };
  const handleBlur = () => {
    // Revert display text to last valid selection if user typed something not in the list
    if (!suggestions.includes(inputText)) { setInputText(value); }
    setOpen(false);
  };

  const placeholder = !isReady
    ? "Fill in state & postcode first."
    : loading
    ? "Loading suburbs…"
    : noData
    ? "No suburbs found for this postcode."
    : "Type to search and select a suburb.";

  return (
    <div className="space-y-1.5" ref={ref}>
      <label className="text-sm font-medium">City / Suburb*</label>
      <div className="relative">
        <input
          value={inputText}
          placeholder={placeholder}
          autoComplete="off"
          disabled={disabled}
          onChange={(e) => { setInputText(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          className={`w-full rounded-lg border px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed ${
            error ? "border-red-400 focus:ring-red-400" : "border-gray-300 focus:ring-[#6E78FF]"
          }`}
        />
        {showList && (
          <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-md text-sm">
            {filtered.map((s) => (
              <li
                key={s}
                onMouseDown={() => handleSelect(s)}
                className="cursor-pointer px-4 py-2 hover:bg-[#6E78FF]/10"
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

const today = new Date();
today.setHours(0, 0, 0, 0);
const maxDob = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());

function formatDobDisplay(date: Date) {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function parseDob(value: string): Date | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return undefined;
  const d = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  return isNaN(d.getTime()) ? undefined : d;
}

function DOBField({ value, error, onChange }: { value: string; error?: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = parseDob(value);

  const handleSelect = (d: Date | undefined) => {
    if (d) {
      onChange(formatDobDisplay(d));
      setOpen(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">Date of Birth*</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 text-sm focus:outline-none focus:ring-1 ${
              error ? "border-red-400 focus:ring-red-400" : "border-gray-300 focus:ring-[#6E78FF]"
            }`}
          >
            <span className={value ? "text-foreground" : "text-gray-400"}>
              {value || "DD/MM/YYYY"}
            </span>
            <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4" align="start">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            disabled={(d) => d > maxDob}
            defaultMonth={selected ?? maxDob}
            captionLayout="dropdown"
            startMonth={new Date(1920, 0)}
            endMonth={maxDob}
          />
        </PopoverContent>
      </Popover>
      {error ? <p className="text-xs text-red-600">{error}</p> : <p className="text-xs text-muted-foreground">You must be 18 or older to book.</p>}
    </div>
  );
}

export function PatientDetailsStep({ data, update, next, back }: StepProps) {
  const patient = data.patient ?? { ...emptyPatient, email: data.email ?? "", mobile: data.mobile ?? "" };
  const emailLocked = !!data.email;
  const mobileLocked = !!data.mobile;
  const [errors, setErrors] = useState<PatientFieldErrors>({});
  const [touched, setTouched] = useState(false);

  const setField = (key: keyof PatientDetails, value: string) => {
    const updated = { ...patient, [key]: value };
    // The intake form belongs to one person; a different name or birth date needs a new form
    const identityChanged = (key === "firstName" || key === "lastName" || key === "dob") && value !== patient[key];
    update({ patient: updated, ...(identityChanged ? { intakeRef: null, intakeSubmitted: false } : {}) });
    if (touched) setErrors(validatePatient(updated));
  };

  const handleContinue = () => {
    const fieldErrors = validatePatient(patient);
    setErrors(fieldErrors);
    setTouched(true);
    if (Object.keys(fieldErrors).length === 0) next();
  };


  return (
    <div className="space-y-6 py-15">
      <div className="text-center space-y-1.5">
        <h1 className="text-4xl font-bold text-[#6E78FF] text-balance">A few details about you.</h1>
        <p className="text-sm text-muted-foreground">Your information is encrypted and only used for your care.</p>
        <p className="text-sm text-[#6E78FF]/70">Your selected slot is available — complete the form to secure it.</p>
      </div>

      <div className="mt-10 rounded-2xl bg-white p-10 shadow-sm space-y-8">
        <div className="space-y-4">
          <p className="text-sm font-semibold">About you</p>
          <SelectField label="Title*" value={patient.title} placeholder="Please select a title" options={TITLES} error={errors.title} onChange={(v) => setField("title", v)} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="First Name*" value={patient.firstName} placeholder="First name" error={errors.firstName} onChange={(v) => setField("firstName", v)} />
            <TextField label="Last Name*" value={patient.lastName} placeholder="Last name" error={errors.lastName} onChange={(v) => setField("lastName", v)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <DOBField value={patient.dob} error={errors.dob} onChange={(v) => setField("dob", v)} />
            <SelectField label="Gender*" value={patient.gender} placeholder="Gender" options={GENDERS} error={errors.gender} onChange={(v) => setField("gender", v)} />
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold">Address</p>
          <TextField label="Address*" value={patient.address1} placeholder="Please enter your street address." error={errors.address1} onChange={(v) => setField("address1", v)} />
          <div className="grid grid-cols-2 gap-4">
            <SelectField label="State*" value={patient.state} placeholder="Please select your state." options={STATES} error={errors.state} onChange={(v) => setField("state", v)} />
            <TextField label="Postcode*" value={patient.postcode} placeholder="Postcode" error={errors.postcode} onChange={(v) => setField("postcode", v)} />
          </div>
          <SuburbField value={patient.suburb} postcode={patient.postcode} state={patient.state} error={errors.suburb} onChange={(v) => setField("suburb", v)} />
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold">Contact & emergency</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Mobile Phone*</label>
              <div className={`flex rounded-lg border focus-within:ring-1 ${errors.mobile ? "border-red-400 focus-within:ring-red-400" : "border-gray-300 focus-within:ring-[#6E78FF]"}`}>
                <span className="flex items-center px-3 text-sm text-gray-500 border-r">AU</span>
                <input
                  value={patient.mobile}
                  placeholder="04xxxxxxxxx"
                  maxLength={11}
                  inputMode="tel"
                  readOnly={mobileLocked}
                  onChange={mobileLocked ? undefined : (e) => setField("mobile", e.target.value)}
                  className={`w-full rounded-r-lg px-3 py-3 text-sm placeholder:text-gray-400 focus:outline-none ${mobileLocked ? "bg-gray-50 text-gray-500 cursor-not-allowed" : ""}`}
                />
              </div>
              {errors.mobile && <p className="text-xs text-red-600">{errors.mobile}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email Address*</label>
              <input
                type="email"
                value={patient.email}
                readOnly={emailLocked}
                placeholder="google@gmail.com"
                onChange={emailLocked ? undefined : (e) => setField("email", e.target.value)}
                className={`w-full rounded-lg border px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 ${
                  emailLocked
                    ? "bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200"
                    : errors.email
                    ? "border-red-400 focus:ring-red-400"
                    : "border-gray-300 focus:ring-[#6E78FF]"
                }`}
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Emergency Contact Name*" value={patient.emergencyContactName} placeholder="Emergency contact" error={errors.emergencyContactName} onChange={(v) => setField("emergencyContactName", v)} />
            <TextField
              label="Emergency Contact Phone*"
              value={patient.emergencyContactPhone}
              placeholder="04xxxxxxxxx"
              maxLength={12}
              error={errors.emergencyContactPhone}
              onChange={(v) => setField("emergencyContactPhone", v)}
            />
          </div>
          <SelectField
            label="Relationship to Patient*"
            value={patient.emergencyRelationship}
            placeholder="Select relationship"
            options={RELATIONSHIPS.map((r) => r.label)}
            error={errors.emergencyRelationship}
            onChange={(v) => setField("emergencyRelationship", v)}
          />
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold">Medicare (for rebates)</p>
          <div className="rounded-lg px-4 py-3 text-sm bg-[#6E78FF]/10 text-[#6E78FF]">
            Enter at least one identifier to claim a Medicare rebate where eligible.
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <TextField label="Medicare Number + IRN" value={patient.medicareNumber} placeholder="Medicare number" error={errors.medicareNumber} onChange={(v) => setField("medicareNumber", v)} />
              <p className="text-xs text-muted-foreground">10 digits + 1 IRN digit (11 total).</p>
            </div>
            <div className="space-y-1.5">
              <TextField label="IHI Number" value={patient.ihiNumber} placeholder="IHI number" error={errors.ihiNumber} onChange={(v) => setField("ihiNumber", v)} />
              <p className="text-xs text-muted-foreground">16 digits.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button onClick={handleContinue} className="w-full max-w-xs py-6 text-base bg-[#6E78FF] hover:bg-[#6E78FF]/90">
          Continue
        </Button>
        <button
          onClick={back}
          className="cursor-pointer text-xs font-semibold tracking-wide text-foreground underline underline-offset-4 transition-colors hover:text-[#6E78FF]"
        >
          BACK
        </button>
      </div>
    </div>
  );
}