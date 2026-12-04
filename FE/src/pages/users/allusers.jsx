import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  CaretDown,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import Loader from "../../components/ui/Loader";
import ButtonAnimated from "../../components/ui/ButtonAnimated";
import { useToast } from "../../components/ui/Toast";
import EditUserModal from "./EditUserModal";
import RegisterModal from "./RegisterModal";
import styles from "../../styles/pages/AllUsers.module.css";
import config from "../../config";

// Headers are used by the table in wide mode. In narrow mode they are
// hidden visually and each cell shows its own data-label instead.
const COLUMNS = [
  "Employee ID",
  "Name",
  "Username",
  "Email",
  "Role",
  "Position",
  "Department",
  "Status",
  "Actions",
];

const PAGE_SIZES = [10, 25, 50];
const AVATAR_TONES = [
  "avatarPurple",
  "avatarBlue",
  "avatarGreen",
  "avatarLime",
];

const STATUS_OPTIONS = ["Active", "Inactive"];

function getInitials(user) {
  const first = (user.emp_firstname || "").charAt(0);
  const last = (user.emp_lastname || "").charAt(0);
  return (first + last).toUpperCase() || "?";
}

function getTone(user) {
  const seed = String(user.emp_id ?? "");
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash += seed.charCodeAt(i);
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("start-gap");
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < total - 1) items.push("end-gap");
  items.push(total);
  return items;
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b)),
  );
}

function FilterSelect({ label, value, onChange, options, allLabel }) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.selectWrap}>
        <select
          className={styles.select}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{allLabel}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className={styles.selectCaret} aria-hidden="true">
          <CaretDown size={14} weight="bold" />
        </span>
      </span>
    </label>
  );
}

export default function AllUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [editingUser, setEditingUser] = useState(null);
  const [registerOpen, setRegisterOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        const res = await axios.get(`${config.baseApi}/authentication/users`, {
          signal: controller.signal,
        });
        setUsers(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (axios.isCancel(err)) return;

        if (err.response) {
          toast.error("Unable to load users", {
            description: "Something went wrong on the server. Try again later.",
          });
        } else {
          toast.error("Connection error", {
            description:
              "Unable to connect to the server. Check your internet and try again.",
          });
        }
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GROUP FIELD: change emp_role to emp_position if "group" means position
  const groupOptions = useMemo(
    () => uniqueSorted(users.map((u) => u.emp_role)),
    [users],
  );
  const departmentOptions = useMemo(
    () => uniqueSorted(users.map((u) => u.emp_department)),
    [users],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (group && u.emp_role !== group) return false; // GROUP FIELD
      if (department && u.emp_department !== department) return false;
      if (status) {
        const isActive = Number(u.is_active) === 1;
        if (status === "Active" && !isActive) return false;
        if (status === "Inactive" && isActive) return false;
      }
      if (!q) return true;
      return [
        u.emp_id,
        u.emp_firstname,
        u.emp_lastname,
        u.emp_username,
        u.emp_email,
        u.emp_department,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [users, query, group, department, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filtered.slice(startIndex, startIndex + pageSize);
  const hasFilters = Boolean(query || group || department || status);

  function handleQuery(value) {
    setQuery(value);
    setPage(1);
  }
  function handleGroup(value) {
    setGroup(value);
    setPage(1);
  }
  function handleDepartment(value) {
    setDepartment(value);
    setPage(1);
  }
  function handleStatus(value) {
    setStatus(value);
    setPage(1);
  }
  function handlePageSize(value) {
    setPageSize(Number(value));
    setPage(1);
  }
  function clearFilters() {
    setQuery("");
    setGroup("");
    setDepartment("");
    setStatus("");
    setPage(1);
  }

  async function handleSaveUser(emp_id, form) {
    const res = await axios.put(
      `${config.baseApi}/authentication/users/${emp_id}`,
      form,
    );
    setUsers((prev) =>
      prev.map((u) => (u.emp_id === emp_id ? { ...u, ...form } : u)),
    );
    toast.success("User updated", {
      description:
        res.data?.message ||
        `${form.emp_firstname} ${form.emp_lastname} was saved.`,
    });
  }

  function handleUserRegistered(newUser) {
    setUsers((prev) => [...prev, { ...newUser, created_at: new Date() }]);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>All users</h1>
              {!loading && <span className={styles.count}>{users.length}</span>}
            </div>
            <p className={styles.subtitle} aria-live="polite">
              {loading
                ? "Loading users..."
                : `Showing ${filtered.length} of ${users.length} registered accounts.`}
            </p>
          </div>

          <ButtonAnimated
            icon={Plus}
            iconPosition="left"
            onClick={() => setRegisterOpen(true)}
          >
            Register
          </ButtonAnimated>
        </div>
      </header>

      <section className={styles.card} aria-label="User list">
        <div className={styles.toolbar} role="search">
          <label className={`${styles.field} ${styles.fieldSearch}`}>
            <span className={styles.fieldLabel}>Search</span>
            <span className={styles.search}>
              <span className={styles.searchIcon} aria-hidden="true">
                <MagnifyingGlass size={18} />
              </span>
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Name, email, username, ID"
                value={query}
                onChange={(e) => handleQuery(e.target.value)}
              />
            </span>
          </label>

          <FilterSelect
            label="Group"
            value={group}
            onChange={handleGroup}
            options={groupOptions}
            allLabel="All groups"
          />
          <FilterSelect
            label="Department"
            value={department}
            onChange={handleDepartment}
            options={departmentOptions}
            allLabel="All departments"
          />
          <FilterSelect
            label="Status"
            value={status}
            onChange={handleStatus}
            options={STATUS_OPTIONS}
            allLabel="All statuses"
          />

          {hasFilters && (
            <button
              type="button"
              className={styles.clear}
              onClick={clearFilters}
            >
              <X size={14} weight="bold" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <div className={styles.loading}>
            <Loader label="Loading users" />
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <UsersThree size={28} />
            </span>
            <h2 className={styles.emptyTitle}>
              {users.length === 0 ? "No users yet" : "No matches"}
            </h2>
            <p className={styles.emptyText}>
              {users.length === 0
                ? "Registered users will show up here."
                : "Try a different search or clear the filters."}
            </p>
            {hasFilters && (
              <button
                type="button"
                className={styles.emptyAction}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {COLUMNS.map((label) => (
                      <th key={label} scope="col">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((u, index) => (
                    <tr key={`${u.emp_id}-${index}`}>
                      <td data-label="Employee ID" className={styles.mono}>
                        {u.emp_id}
                      </td>
                      <td className={styles.cellName}>
                        <div className={styles.person}>
                          <span
                            className={`${styles.avatar} ${styles[getTone(u)]}`}
                            aria-hidden="true"
                          >
                            {getInitials(u)}
                          </span>
                          <span className={styles.personName}>
                            {u.emp_firstname} {u.emp_lastname}
                          </span>
                        </div>
                      </td>
                      <td data-label="Username" className={styles.muted}>
                        {u.emp_username}
                      </td>
                      <td
                        data-label="Email"
                        className={`${styles.muted} ${styles.cellWide}`}
                      >
                        {u.emp_email}
                      </td>
                      <td data-label="Role">
                        {u.emp_role ? (
                          <span className={styles.tag}>{u.emp_role}</span>
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                      <td data-label="Position" className={styles.muted}>
                        {u.emp_position || "-"}
                      </td>
                      <td data-label="Department" className={styles.muted}>
                        {u.emp_department || "-"}
                      </td>
                      <td data-label="Status">
                        <span
                          className={`${styles.status} ${
                            Number(u.is_active) === 1
                              ? styles.statusActive
                              : styles.statusInactive
                          }`}
                        >
                          <span
                            className={`${styles.dot} ${
                              Number(u.is_active) === 1
                                ? styles.dotActive
                                : styles.dotInactive
                            }`}
                            aria-hidden="true"
                          />
                          {Number(u.is_active) === 1 ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => setEditingUser(u)}
                          aria-label={`Edit ${u.emp_firstname} ${u.emp_lastname}`}
                        >
                          <PencilSimple size={16} weight="bold" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className={styles.footer}>
              <div className={styles.footerInfo}>
                <label className={styles.perPage}>
                  <span>Rows per page</span>
                  <span className={styles.selectWrap}>
                    <select
                      className={`${styles.select} ${styles.selectSmall}`}
                      value={pageSize}
                      onChange={(e) => handlePageSize(e.target.value)}
                    >
                      {PAGE_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    <span className={styles.selectCaret} aria-hidden="true">
                      <CaretDown size={12} weight="bold" />
                    </span>
                  </span>
                </label>
                <span className={styles.range} aria-live="polite">
                  {startIndex + 1}-{startIndex + pageRows.length} of{" "}
                  {filtered.length}
                </span>
              </div>

              <nav className={styles.pager} aria-label="Pagination">
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <CaretLeft size={16} weight="bold" aria-hidden="true" />
                </button>

                <span className={styles.pageSummary}>
                  Page {currentPage} of {totalPages}
                </span>

                <ul className={styles.pageList}>
                  {getPageItems(currentPage, totalPages).map((item) =>
                    typeof item === "string" ? (
                      <li key={item} className={styles.gap} aria-hidden="true">
                        &hellip;
                      </li>
                    ) : (
                      <li key={item}>
                        <button
                          type="button"
                          className={`${styles.pageBtn} ${
                            item === currentPage ? styles.pageBtnActive : ""
                          }`}
                          onClick={() => setPage(item)}
                          aria-label={`Page ${item}`}
                          aria-current={
                            item === currentPage ? "page" : undefined
                          }
                        >
                          {item}
                        </button>
                      </li>
                    ),
                  )}
                </ul>

                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <CaretRight size={16} weight="bold" aria-hidden="true" />
                </button>
              </nav>
            </footer>
          </>
        )}
      </section>

      <EditUserModal
        open={Boolean(editingUser)}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSave={handleSaveUser}
      />

      <RegisterModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegistered={handleUserRegistered}
      />
    </div>
  );
}
