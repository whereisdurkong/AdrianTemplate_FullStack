import { useEffect, useRef, useState } from "react";
import {
  User,
  IdentificationBadge,
  EnvelopeSimple,
  LockKey,
  Eye,
  EyeSlash,
  Buildings,
  UsersThree,
  Briefcase,
  ShieldCheck,
  CaretDown,
  Check,
  X,
} from "@phosphor-icons/react";
import styles from "../../styles/pages/RegisterModal.module.css";
import axios from "axios";
import config from "../../config";
import { useToast } from "../../components/ui/Toast";

const ROLE_OPTIONS = ["Admin", "Manager", "Staff", "Supervisor"];
const GROUP_OPTIONS = ["Operations", "Finance", "HR", "IT", "Sales"];

const EMPTY_FORM = {
  emp_firstname: "",
  emp_lastname: "",
  emp_username: "",
  emp_email: "",
  emp_role: "",
  emp_position: "",
  emp_password: "",
  confirm_password: "",
  emp_group: "",
  emp_department: "",
  is_active: true,
};

export default function RegisterModal({ open, onClose, onRegistered }) {
  const dialogRef = useRef(null);
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Drive the native <dialog> from the `open` prop, same pattern as Modal.jsx
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Reset the form each time the modal is opened fresh
  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitted(false);
    }
  }, [open]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const next = {};
    if (!form.emp_firstname.trim())
      next.emp_firstname = "First name is required.";
    if (!form.emp_lastname.trim()) next.emp_lastname = "Last name is required.";
    if (!form.emp_username.trim()) next.emp_username = "Username is required.";
    if (!form.emp_email.trim()) {
      next.emp_email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emp_email)) {
      next.emp_email = "Enter a valid email address.";
    }
    if (!form.emp_password) {
      next.emp_password = "Password is required.";
    } else if (form.emp_password.length < 8) {
      next.emp_password = "Use at least 8 characters.";
    }
    if (!form.confirm_password) {
      next.confirm_password = "Confirm your password.";
    } else if (form.confirm_password !== form.emp_password) {
      next.confirm_password = "Passwords do not match.";
    }
    if (!form.emp_role) next.emp_role = "Select a role.";
    if (!form.emp_position.trim()) next.emp_position = "Position is required.";
    if (!form.emp_group) next.emp_group = "Select a group.";
    if (!form.emp_department.trim())
      next.emp_department = "Department is required.";
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);

    const messages = Object.values(next);
    if (messages.length > 0) {
      const extra = messages.length - 1;
      toast.error(messages[0], {
        description:
          extra > 0
            ? `${extra} more ${extra === 1 ? "field needs" : "fields need"} attention.`
            : undefined,
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        emp_firstname: form.emp_firstname.trim(),
        emp_lastname: form.emp_lastname.trim(),
        emp_username: form.emp_username.trim(),
        emp_password: form.emp_password,
        emp_email: form.emp_email.trim(),
        emp_role: form.emp_role,
        emp_position: form.emp_position.trim(),
        emp_group: form.emp_group,
        emp_department: form.emp_department.trim(),
        is_active: form.is_active,
        current_user: "SYSTEM",
      };

      const res = await axios.post(
        `${config.baseApi}/authentication/register`,
        payload,
      );
      setSubmitted(true);
      toast.success("Employee registered", {
        description: `${payload.emp_firstname} can now sign in.`,
      });
      onRegistered?.({ ...payload, emp_id: res.data?.emp_id });
    } catch (err) {
      toast.error("Registration failed", {
        description: getErrorMessage(err, "Please try again."),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {open && (
        <div className={styles.card}>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>

          <div className={styles.formPanel}>
            {submitted ? (
              <div className={styles.successState} role="status">
                <div className={styles.successIconWrap}>
                  <ShieldCheck
                    size={36}
                    weight="fill"
                    className={styles.successIcon}
                  />
                </div>
                <p className={styles.successText}>
                  Employee registered successfully
                </p>
                <p className={styles.successSubtext}>
                  {form.emp_firstname || "The new employee"} can now sign in
                  with their username and password.
                </p>
                <div className={styles.successActions}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => {
                      setSubmitted(false);
                      setForm(EMPTY_FORM);
                    }}
                  >
                    Register another
                  </button>
                  <button
                    type="button"
                    className={styles.submitButton}
                    onClick={onClose}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.formTitleRow}>
                  <div className={styles.formTitleMain}>
                    <div className={styles.iconBadge}>
                      <IdentificationBadge size={22} weight="fill" />
                    </div>
                    <div>
                      <h2 className={styles.formHeading}>Add a team member</h2>
                      <p className={styles.formSubheading}>
                        Set their role, group, and department.
                      </p>
                    </div>
                  </div>
                </div>

                <div className={styles.sectionLabel}>
                  <span className={styles.sectionDot} />
                  Identity
                </div>
                <div className={styles.row}>
                  <Field
                    styles={styles}
                    label="First name"
                    htmlFor="emp_firstname"
                    error={errors.emp_firstname}
                  >
                    <User size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_firstname"
                      className={styles.input}
                      value={form.emp_firstname}
                      onChange={(e) => update("emp_firstname", e.target.value)}
                      autoComplete="given-name"
                      maxLength={100}
                      aria-invalid={Boolean(errors.emp_firstname)}
                    />
                  </Field>
                  <Field
                    styles={styles}
                    label="Last name"
                    htmlFor="emp_lastname"
                    error={errors.emp_lastname}
                  >
                    <User size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_lastname"
                      className={styles.input}
                      value={form.emp_lastname}
                      onChange={(e) => update("emp_lastname", e.target.value)}
                      autoComplete="family-name"
                      maxLength={100}
                      aria-invalid={Boolean(errors.emp_lastname)}
                    />
                  </Field>
                  <Field
                    styles={styles}
                    label="Username"
                    htmlFor="emp_username"
                    error={errors.emp_username}
                  >
                    <IdentificationBadge
                      size={18}
                      className={styles.fieldIcon}
                    />
                    <input
                      id="emp_username"
                      className={styles.input}
                      value={form.emp_username}
                      onChange={(e) => update("emp_username", e.target.value)}
                      autoComplete="username"
                      maxLength={50}
                      aria-invalid={Boolean(errors.emp_username)}
                    />
                  </Field>
                </div>

                <div className={styles.row}>
                  <Field
                    styles={styles}
                    label="Email"
                    htmlFor="emp_email"
                    error={errors.emp_email}
                  >
                    <EnvelopeSimple size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_email"
                      type="email"
                      className={styles.input}
                      value={form.emp_email}
                      onChange={(e) => update("emp_email", e.target.value)}
                      autoComplete="email"
                      maxLength={150}
                      aria-invalid={Boolean(errors.emp_email)}
                    />
                  </Field>
                  <Field
                    styles={styles}
                    label="Role"
                    htmlFor="emp_role"
                    error={errors.emp_role}
                    bare
                  >
                    <Dropdown
                      styles={styles}
                      id="emp_role"
                      value={form.emp_role}
                      onChange={(v) => update("emp_role", v)}
                      options={ROLE_OPTIONS}
                      placeholder="Select role"
                      error={errors.emp_role}
                      icon={
                        <ShieldCheck size={18} className={styles.fieldIcon} />
                      }
                    />
                  </Field>
                  <Field
                    styles={styles}
                    label="Position"
                    htmlFor="emp_position"
                    error={errors.emp_position}
                  >
                    <Briefcase size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_position"
                      className={styles.input}
                      value={form.emp_position}
                      onChange={(e) => update("emp_position", e.target.value)}
                      maxLength={100}
                      aria-invalid={Boolean(errors.emp_position)}
                    />
                  </Field>
                </div>

                <div className={`${styles.divider} ${styles.dividerPurple}`} />

                <div className={styles.sectionLabel}>
                  <span
                    className={`${styles.sectionDot} ${styles.sectionDotPurple}`}
                  />
                  Role &amp; placement
                </div>
                <div className={styles.row}>
                  <Field
                    styles={styles}
                    label="Group"
                    htmlFor="emp_group"
                    error={errors.emp_group}
                    bare
                  >
                    <Dropdown
                      styles={styles}
                      id="emp_group"
                      value={form.emp_group}
                      onChange={(v) => update("emp_group", v)}
                      options={GROUP_OPTIONS}
                      placeholder="Select group"
                      error={errors.emp_group}
                      icon={
                        <UsersThree size={18} className={styles.fieldIcon} />
                      }
                      rootClassName={styles.dropdownRootPurple}
                    />
                  </Field>
                  <Field
                    styles={styles}
                    label="Department"
                    htmlFor="emp_department"
                    error={errors.emp_department}
                  >
                    <Buildings size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_department"
                      className={styles.input}
                      value={form.emp_department}
                      onChange={(e) => update("emp_department", e.target.value)}
                      maxLength={100}
                      aria-invalid={Boolean(errors.emp_department)}
                    />
                  </Field>
                  <label className={styles.toggleRow} htmlFor="is_active">
                    <span className={styles.switch}>
                      <input
                        id="is_active"
                        type="checkbox"
                        className={styles.switchInput}
                        checked={form.is_active}
                        onChange={(e) => update("is_active", e.target.checked)}
                      />
                      <span className={styles.switchTrack}>
                        <span className={styles.switchThumb} />
                      </span>
                    </span>
                    <span>Active immediately</span>
                  </label>
                </div>

                <div className={styles.divider} />

                <div className={styles.sectionLabel}>
                  <span className={styles.sectionDot} />
                  Security
                </div>
                <div className={styles.row}>
                  <Field
                    styles={styles}
                    label="Password"
                    htmlFor="emp_password"
                    error={errors.emp_password}
                  >
                    <LockKey size={18} className={styles.fieldIcon} />
                    <input
                      id="emp_password"
                      type={showPassword ? "text" : "password"}
                      className={styles.input}
                      value={form.emp_password}
                      onChange={(e) => update("emp_password", e.target.value)}
                      autoComplete="new-password"
                      maxLength={255}
                      aria-invalid={Boolean(errors.emp_password)}
                    />
                    <button
                      type="button"
                      className={styles.visibilityButton}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? (
                        <EyeSlash size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </Field>
                  <Field
                    styles={styles}
                    label="Confirm password"
                    htmlFor="confirm_password"
                    error={errors.confirm_password}
                  >
                    <LockKey size={18} className={styles.fieldIcon} />
                    <input
                      id="confirm_password"
                      type={showConfirm ? "text" : "password"}
                      className={styles.input}
                      value={form.confirm_password}
                      onChange={(e) =>
                        update("confirm_password", e.target.value)
                      }
                      autoComplete="new-password"
                      maxLength={255}
                      aria-invalid={Boolean(errors.confirm_password)}
                    />
                    <button
                      type="button"
                      className={styles.visibilityButton}
                      aria-label={
                        showConfirm ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? <EyeSlash size={18} /> : <Eye size={18} />}
                    </button>
                  </Field>
                </div>

                <div className={styles.submitRow}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={onClose}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={submitting}
                  >
                    {submitting ? "Registering…" : "Register employee"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function getErrorMessage(err, fallback) {
  return (
    err?.response?.data?.error ||
    err?.response?.data?.msg ||
    (err?.request && !err?.response
      ? "The server didn't respond."
      : undefined) ||
    fallback
  );
}

function Field({ styles, label, htmlFor, error, children, bare = false }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {bare ? (
        children
      ) : (
        <div
          className={`${styles.inputWrap} ${
            error ? styles.inputWrapError : ""
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

function Dropdown({
  styles,
  id,
  value,
  onChange,
  options,
  placeholder,
  icon,
  error,
  rootClassName = "",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((v) => !v);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={`${styles.dropdownRoot} ${rootClassName}`} ref={rootRef}>
      <button
        type="button"
        id={id}
        className={`${styles.dropdownTrigger} ${
          error ? styles.dropdownTriggerError : ""
        }`}
        aria-invalid={Boolean(error)}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {icon}
        <span
          className={value ? styles.dropdownValue : styles.dropdownPlaceholder}
        >
          {value || placeholder}
        </span>
        <CaretDown
          size={14}
          weight="bold"
          className={`${styles.dropdownCaret} ${
            open ? styles.dropdownCaretOpen : ""
          }`}
        />
      </button>

      {open && (
        <ul className={styles.dropdownList} role="listbox">
          {options.map((opt) => (
            <li key={opt} role="option" aria-selected={opt === value}>
              <button
                type="button"
                className={styles.dropdownOption}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
              >
                <span>{opt}</span>
                {opt === value && (
                  <Check
                    size={14}
                    weight="bold"
                    className={styles.dropdownCheck}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
