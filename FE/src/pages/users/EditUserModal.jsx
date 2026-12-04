import { useEffect, useState } from "react";
import { PencilSimple } from "@phosphor-icons/react";
import Modal from "../../components/ui/Modal.jsx";
import styles from "../../styles/pages/EditUserModal.module.css";

const ROLE_OPTIONS = ["Admin", "Staff", "User"];

export default function EditUserModal({ open, user, onClose, onSave }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Reset the form whenever a different user is opened
  useEffect(() => {
    if (user) {
      setForm({
        emp_firstname: user.emp_firstname || "",
        emp_lastname: user.emp_lastname || "",
        emp_username: user.emp_username || "",
        emp_email: user.emp_email || "",
        emp_role: user.emp_role || "",
        emp_position: user.emp_position || "",
        emp_department: user.emp_department || "",
        is_active: Boolean(user.is_active),
      });
      setError("");
    }
  }, [user]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      await onSave(user.emp_id, form);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to save changes. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit user"
      description={user ? `Employee ID: ${user.emp_id}` : undefined}
      icon={PencilSimple}
      size="md"
      footer={
        <>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-user-form"
            className={styles.saveBtn}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </>
      }
    >
      {form && (
        <form
          id="edit-user-form"
          className={styles.form}
          onSubmit={handleSubmit}
        >
          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.row}>
            <label className={styles.field}>
              <span>First name</span>
              <input
                value={form.emp_firstname}
                onChange={(e) => update("emp_firstname", e.target.value)}
                required
              />
            </label>
            <label className={styles.field}>
              <span>Last name</span>
              <input
                value={form.emp_lastname}
                onChange={(e) => update("emp_lastname", e.target.value)}
                required
              />
            </label>
          </div>

          <label className={styles.field}>
            <span>Username</span>
            <input
              value={form.emp_username}
              onChange={(e) => update("emp_username", e.target.value)}
              required
            />
          </label>

          <label className={styles.field}>
            <span>Email</span>
            <input
              type="email"
              value={form.emp_email}
              onChange={(e) => update("emp_email", e.target.value)}
              required
            />
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Role</span>
              <select
                value={form.emp_role}
                onChange={(e) => update("emp_role", e.target.value)}
              >
                <option value="">—</option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Position</span>
              <input
                value={form.emp_position}
                onChange={(e) => update("emp_position", e.target.value)}
              />
            </label>
          </div>

          <label className={styles.field}>
            <span>Department</span>
            <input
              value={form.emp_department}
              onChange={(e) => update("emp_department", e.target.value)}
            />
          </label>

          <label className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update("is_active", e.target.checked)}
            />
            <span>Active account</span>
          </label>
        </form>
      )}
    </Modal>
  );
}
