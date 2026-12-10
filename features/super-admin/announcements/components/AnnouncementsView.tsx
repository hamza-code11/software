
"use client";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
    Search,
    Plus,
    Megaphone,
    Send,
    Clock3,
    FileText,
    Archive,
    Eye,
    X,
    Users,
    Building2,
    Layers3,
    RotateCcw,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Pagination } from "@/components/ui/pagination/pagination";

import { initialAnnouncements } from "../mock/announcements-data";
import {
    ANNOUNCEMENT_BUSINESSES,
    ANNOUNCEMENT_PLANS,
    announcementStatusLabels,
    audienceTypeLabels,
} from "../types/announcement";

import type {
    Announcement,
    AnnouncementAudienceType,
    AnnouncementStatus,
} from "../types/announcement";

import styles from "./AnnouncementsView.module.css";

const PAGE_SIZE = 8;

type AnnouncementForm = {
    title: string;
    message: string;
    audienceType: AnnouncementAudienceType;
    planIds: string[];
    businessIds: string[];
    publishAt: string;
    expiresAt: string;
};

const emptyForm: AnnouncementForm = {
    title: "",
    message: "",
    audienceType: "all_businesses",
    planIds: [],
    businessIds: [],
    publishAt: "",
    expiresAt: "",
};

const formatDate = (value: string | null) => {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
};

const formatDateTime = (value: string | null) => {
    if (!value) return "Not scheduled";

    return new Intl.DateTimeFormat("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(value));
};

const toLocalDateTimeInput = (value: Date) => {
    const offset = value.getTimezoneOffset() * 60000;
    return new Date(value.getTime() - offset).toISOString().slice(0, 16);
};

export function AnnouncementsView() {
    const [announcements, setAnnouncements] =
        useState<Announcement[]>(initialAnnouncements);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [audienceFilter, setAudienceFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);

    const [formOpen, setFormOpen] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [form, setForm] = useState<AnnouncementForm>(emptyForm);
    const [formError, setFormError] = useState("");

    const [previewAnnouncement, setPreviewAnnouncement] =
        useState<Announcement | null>(null);

    const [archiveTarget, setArchiveTarget] =
        useState<Announcement | null>(null);

    const filteredAnnouncements = useMemo(() => {
        const query = search.trim().toLowerCase();

        return announcements.filter((announcement) => {
            const matchesSearch =
                !query ||
                announcement.title.toLowerCase().includes(query) ||
                announcement.id.toLowerCase().includes(query) ||
                announcement.message.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "all" || announcement.status === statusFilter;

            const matchesAudience =
                audienceFilter === "all" ||
                announcement.audience.type === audienceFilter;

            return matchesSearch && matchesStatus && matchesAudience;
        });
    }, [announcements, search, statusFilter, audienceFilter]);

    const paginatedAnnouncements = filteredAnnouncements.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const publishedCount = announcements.filter(
        (item) => item.status === "published"
    ).length;

    const scheduledCount = announcements.filter(
        (item) => item.status === "scheduled"
    ).length;

    const draftCount = announcements.filter(
        (item) => item.status === "draft"
    ).length;

    const archivedCount = announcements.filter(
        (item) => item.status === "archived"
    ).length;

    const resetPage = (callback: () => void) => {
        callback();
        setCurrentPage(1);
    };

    const getAudienceLabel = (announcement: Announcement) => {
        const { audience } = announcement;

        if (audience.type === "all_businesses") {
            return "All Businesses";
        }

        if (audience.type === "selected_plan") {
            const names = ANNOUNCEMENT_PLANS.filter((plan) =>
                audience.planIds.includes(plan.id)
            ).map((plan) => plan.name);

            return names.length ? names.join(", ") : "No plans selected";
        }

        const count = audience.businessIds.length;
        return `${count} selected ${count === 1 ? "business" : "businesses"}`;
    };

    const getStatusClass = (status: AnnouncementStatus) => {
        switch (status) {
            case "published":
                return styles.publishedStatus;
            case "scheduled":
                return styles.scheduledStatus;
            case "draft":
                return styles.draftStatus;
            case "archived":
                return styles.archivedStatus;
        }
    };

    const openCreateForm = () => {
        setForm(emptyForm);
        setFormError("");
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setFormError("");
    };

    const toggleSelection = (
        field: "planIds" | "businessIds",
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: previous[field].includes(value)
                ? previous[field].filter((item) => item !== value)
                : [...previous[field], value],
        }));
    };

    const validateForm = () => {
        if (!form.title.trim()) return "Please enter an announcement title.";
        if (!form.message.trim()) return "Please enter the announcement message.";

        if (
            form.audienceType === "selected_plan" &&
            form.planIds.length === 0
        ) {
            return "Please select at least one plan.";
        }

        if (
            form.audienceType === "selected_businesses" &&
            form.businessIds.length === 0
        ) {
            return "Please select at least one business.";
        }

        if (form.publishAt && Number.isNaN(new Date(form.publishAt).getTime())) {
            return "Please enter a valid publish date.";
        }

        if (form.expiresAt && Number.isNaN(new Date(form.expiresAt).getTime())) {
            return "Please enter a valid expiry date.";
        }

        if (
            form.publishAt &&
            form.expiresAt &&
            new Date(form.expiresAt) <= new Date(form.publishAt)
        ) {
            return "Expiry date must be later than the publish date.";
        }

        return "";
    };


    const createAnnouncement = (action: "draft" | "publish" | "schedule") => {
        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        if (action === "schedule" && !form.publishAt) {
            setFormError("Please select a publish date and time to schedule.");
            return;
        }

        if (
            action === "schedule" &&
            new Date(form.publishAt).getTime() <= Date.now()
        ) {
            setFormError("Scheduled publish time must be in the future.");
            return;
        }

        if (
            action === "publish" &&
            form.publishAt &&
            new Date(form.publishAt).getTime() > Date.now()
        ) {
            setFormError(
                "The selected publish date is in the future. Use Schedule instead."
            );
            return;
        }

        const now = new Date().toISOString();

        const status: AnnouncementStatus =
            action === "draft"
                ? "draft"
                : action === "schedule"
                    ? "scheduled"
                    : "published";

        const announcement: Announcement = {
            id: `ANN-${Date.now()}`,
            title: form.title.trim(),
            message: form.message.trim(),
            audience: {
                type: form.audienceType,
                planIds:
                    form.audienceType === "selected_plan" ? form.planIds : [],
                businessIds:
                    form.audienceType === "selected_businesses"
                        ? form.businessIds
                        : [],
            },
            status,
            publishAt:
                action === "publish"
                    ? now
                    : form.publishAt
                        ? new Date(form.publishAt).toISOString()
                        : null,
            expiresAt: form.expiresAt
                ? new Date(form.expiresAt).toISOString()
                : null,
            createdAt: now,
            updatedAt: now,
        };

        setAnnouncements((previous) => [announcement, ...previous]);
        setCurrentPage(1);
        closeForm();
    };



    const openPreview = (announcement: Announcement) => {
        setPreviewAnnouncement(announcement);
        setPreviewOpen(true);
    };

    const archiveAnnouncement = () => {
        if (!archiveTarget) return;

        setAnnouncements((previous) =>
            previous.map((announcement) =>
                announcement.id === archiveTarget.id
                    ? {
                        ...announcement,
                        status: "archived",
                        updatedAt: new Date().toISOString(),
                    }
                    : announcement
            )
        );

        setArchiveTarget(null);
    };

    const publishNow = (announcement: Announcement) => {
        if (
            announcement.publishAt &&
            new Date(announcement.publishAt).getTime() > Date.now()
        ) {
            return;
        }

        setAnnouncements((previous) =>
            previous.map((item) =>
                item.id === announcement.id
                    ? {
                        ...item,
                        status: "published",
                        publishAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    }
                    : item
            )
        );
    };

    const updateForm = <K extends keyof AnnouncementForm>(
        field: K,
        value: AnnouncementForm[K]
    ) => {
        setForm((previous) => ({ ...previous, [field]: value }));
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeading}>
                <PageHeader
                    title="Announcements"
                    description="Publish platform-wide and targeted notices to RetailOS businesses."
                />

                <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={openCreateForm}
                >
                    <Plus size={17} />
                    Create Announcement
                </button>
            </div>

            <section className={styles.statsGrid}>
                <StatCard
                    icon={<Megaphone size={20} />}
                    label="Total Announcements"
                    value={announcements.length}
                    hint="All announcement records"
                    variant="green"
                />
                <StatCard
                    icon={<Send size={20} />}
                    label="Published"
                    value={publishedCount}
                    hint="Currently published records"
                    variant="blue"
                />
                <StatCard
                    icon={<Clock3 size={20} />}
                    label="Scheduled"
                    value={scheduledCount}
                    hint="Waiting for publish time"
                    variant="amber"
                />
                <StatCard
                    icon={<FileText size={20} />}
                    label="Drafts"
                    value={draftCount}
                    hint={`${archivedCount} archived`}
                    variant="purple"
                />
            </section>

            <section className={styles.tablePanel}>
                <div className={styles.panelHeader}>
                    <div>
                        <h2>Announcement Catalogue</h2>
                        <p>Search and manage platform notices.</p>
                    </div>
                    <span className={styles.resultCount}>
                        {filteredAnnouncements.length} results
                    </span>
                </div>

                <div className={styles.filters}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="search"
                            placeholder="Search title or announcement ID..."
                            value={search}
                            onChange={(event) =>
                                resetPage(() => setSearch(event.target.value))
                            }
                        />
                    </div>

                    <div className={styles.filterSelect}>
                        <Layers3 size={16} />
                        <select
                            aria-label="Filter by status"
                            value={statusFilter}
                            onChange={(event) =>
                                resetPage(() => setStatusFilter(event.target.value))
                            }
                        >
                            <option value="all">All Status</option>
                            <option value="draft">Draft</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>

                    <div className={styles.filterSelect}>
                        <Users size={16} />
                        <select
                            aria-label="Filter by audience"
                            value={audienceFilter}
                            onChange={(event) =>
                                resetPage(() => setAudienceFilter(event.target.value))
                            }
                        >
                            <option value="all">All Audiences</option>
                            <option value="all_businesses">All Businesses</option>
                            <option value="selected_plan">Selected Plan</option>
                            <option value="selected_businesses">
                                Selected Businesses
                            </option>
                        </select>
                    </div>
                </div>

                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ANNOUNCEMENT</th>
                                <th>AUDIENCE</th>
                                <th>PUBLISH DATE</th>
                                <th>EXPIRY DATE</th>
                                <th>STATUS</th>
                                <th>UPDATED</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>
                            {paginatedAnnouncements.map((announcement) => (
                                <tr key={announcement.id}>
                                    <td>
                                        <div className={styles.announcementCell}>
                                            <strong>{announcement.title}</strong>
                                            <span>{announcement.id}</span>
                                        </div>
                                    </td>

                                    <td>
                                        <div className={styles.audienceCell}>
                                            <span className={styles.audienceBadge}>
                                                {audienceTypeLabels[announcement.audience.type]}
                                            </span>
                                            <small>{getAudienceLabel(announcement)}</small>
                                        </div>
                                    </td>

                                    <td className={styles.dateCell}>
                                        {formatDate(announcement.publishAt)}
                                    </td>

                                    <td className={styles.dateCell}>
                                        {formatDate(announcement.expiresAt)}
                                    </td>

                                    <td>
                                        <span
                                            className={`${styles.statusBadge} ${getStatusClass(
                                                announcement.status
                                            )}`}
                                        >
                                            {announcementStatusLabels[announcement.status]}
                                        </span>
                                    </td>

                                    <td className={styles.dateCell}>
                                        {formatDate(announcement.updatedAt)}
                                    </td>

                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                type="button"
                                                className={styles.actionButton}
                                                title="Preview"
                                                aria-label={`Preview ${announcement.title}`}
                                                onClick={() => openPreview(announcement)}
                                            >
                                                <Eye size={16} />
                                            </button>

                                            {announcement.status === "scheduled" && (
                                                <button
                                                    type="button"
                                                    className={styles.actionButton}
                                                    title="Publish now"
                                                    aria-label={`Publish ${announcement.title} now`}
                                                    onClick={() => publishNow(announcement)}
                                                >
                                                    <Send size={15} />
                                                </button>
                                            )}

                                            {announcement.status !== "archived" && (
                                                <button
                                                    type="button"
                                                    className={`${styles.actionButton} ${styles.archiveButton}`}
                                                    title="Archive"
                                                    aria-label={`Archive ${announcement.title}`}
                                                    onClick={() => setArchiveTarget(announcement)}
                                                >
                                                    <Archive size={15} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {paginatedAnnouncements.length === 0 && (
                                <tr>
                                    <td colSpan={7}>
                                        <div className={styles.emptyState}>
                                            <Megaphone size={28} />
                                            <strong>No announcements found</strong>
                                            <p>Try changing your search or filters.</p>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearch("");
                                                    setStatusFilter("all");
                                                    setAudienceFilter("all");
                                                    setCurrentPage(1);
                                                }}
                                            >
                                                <RotateCcw size={14} />
                                                Clear filters
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className={styles.paginationRow}>
                    <span className={styles.showingText}>
                        Showing{" "}
                        <strong>
                            {filteredAnnouncements.length === 0
                                ? 0
                                : (currentPage - 1) * PAGE_SIZE + 1}
                            –{Math.min(currentPage * PAGE_SIZE, filteredAnnouncements.length)}
                        </strong>{" "}
                        of <strong>{filteredAnnouncements.length}</strong>
                    </span>

                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredAnnouncements.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setCurrentPage}
                    />
                </div>

                <div className={styles.panelFooter}>
                    <span>
                        Showing {filteredAnnouncements.length} of {announcements.length}{" "}
                        announcements
                    </span>
                    <span className={styles.footerInfo}>
                        <Megaphone size={15} />
                        Platform communication
                    </span>
                </div>
            </section>

            {/* Create announcement modal */}
            {formOpen && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeForm();
                    }}
                >
                    <section
                        className={`${styles.modal} ${styles.createModal}`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-announcement-title"
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.modalEyebrow}>PLATFORM COMMUNICATION</span>
                                <h2 id="create-announcement-title">Create Announcement</h2>
                                <p>Prepare a notice for your business users.</p>
                            </div>
                            <button
                                type="button"
                                className={styles.closeButton}
                                aria-label="Close"
                                onClick={closeForm}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            className={styles.announcementForm}
                            onSubmit={(event) => {
                                event.preventDefault();
                                createAnnouncement("draft");
                            }}
                        >
                            <label className={styles.formField}>
                                <span>Announcement Title *</span>
                                <input
                                    value={form.title}
                                    onChange={(event) => updateForm("title", event.target.value)}
                                    placeholder="e.g. Scheduled Platform Maintenance"
                                    maxLength={120}
                                    required
                                />
                            </label>

                            <label className={styles.formField}>
                                <span>Message *</span>
                                <textarea
                                    value={form.message}
                                    onChange={(event) =>
                                        updateForm("message", event.target.value)
                                    }
                                    placeholder="Write the announcement message..."
                                    rows={5}
                                    maxLength={2000}
                                    required
                                />
                                <small>{form.message.length}/2000 characters</small>
                            </label>

                            <div className={styles.formField}>
                                <span>Target Audience *</span>
                                <div className={styles.audienceOptions}>
                                    <label className={styles.audienceOption}>
                                        <input
                                            type="radio"
                                            name="audience"
                                            value="all_businesses"
                                            checked={form.audienceType === "all_businesses"}
                                            onChange={() => {
                                                updateForm("audienceType", "all_businesses");
                                                updateForm("planIds", []);
                                                updateForm("businessIds", []);
                                            }}
                                        />
                                        <div>
                                            <strong>All Businesses</strong>
                                            <small>Send to every registered business.</small>
                                        </div>
                                    </label>

                                    <label className={styles.audienceOption}>
                                        <input
                                            type="radio"
                                            name="audience"
                                            value="selected_plan"
                                            checked={form.audienceType === "selected_plan"}
                                            onChange={() => {
                                                updateForm("audienceType", "selected_plan");
                                                updateForm("businessIds", []);
                                            }}
                                        />
                                        <div>
                                            <strong>Selected Plan</strong>
                                            <small>Target businesses on chosen plans.</small>
                                        </div>
                                    </label>

                                    <label className={styles.audienceOption}>
                                        <input
                                            type="radio"
                                            name="audience"
                                            value="selected_businesses"
                                            checked={form.audienceType === "selected_businesses"}
                                            onChange={() => {
                                                updateForm("audienceType", "selected_businesses");
                                                updateForm("planIds", []);
                                            }}
                                        />
                                        <div>
                                            <strong>Selected Businesses</strong>
                                            <small>Choose individual business accounts.</small>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {form.audienceType === "selected_plan" && (
                                <div className={styles.selectionPanel}>
                                    <strong>Select Plans</strong>
                                    <div className={styles.checkboxList}>
                                        {ANNOUNCEMENT_PLANS.map((plan) => (
                                            <label key={plan.id}>
                                                <input
                                                    type="checkbox"
                                                    checked={form.planIds.includes(plan.id)}
                                                    onChange={() => toggleSelection("planIds", plan.id)}
                                                />
                                                {plan.name}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {form.audienceType === "selected_businesses" && (
                                <div className={styles.selectionPanel}>
                                    <strong>Select Businesses</strong>
                                    <div className={styles.checkboxList}>
                                        {ANNOUNCEMENT_BUSINESSES.map((business) => (
                                            <label key={business.id}>
                                                <input
                                                    type="checkbox"
                                                    checked={form.businessIds.includes(business.id)}
                                                    onChange={() =>
                                                        toggleSelection("businessIds", business.id)
                                                    }
                                                />
                                                <span>
                                                    {business.name}
                                                    <small>{business.id}</small>
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className={styles.dateFields}>
                                <label className={styles.formField}>
                                    <span>Publish Date & Time</span>
                                    <input
                                        type="datetime-local"
                                        value={form.publishAt}
                                        min={toLocalDateTimeInput(new Date())}
                                        onChange={(event) =>
                                            updateForm("publishAt", event.target.value)
                                        }
                                    />
                                    <small>Leave empty for a draft.</small>
                                </label>

                                <label className={styles.formField}>
                                    <span>Expiry Date & Time</span>
                                    <input
                                        type="datetime-local"
                                        value={form.expiresAt}
                                        min={form.publishAt || toLocalDateTimeInput(new Date())}
                                        onChange={(event) =>
                                            updateForm("expiresAt", event.target.value)
                                        }
                                    />
                                    <small>Optional end date for the notice.</small>
                                </label>
                            </div>

                            {formError && (
                                <p className={styles.formError} role="alert">
                                    {formError}
                                </p>
                            )}


                            <div className={styles.formFooter}>
                                <button
                                    type="button"
                                    className={styles.secondaryButton}
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className={styles.secondaryButton}>
                                    <FileText size={15} />
                                    Save Draft
                                </button>

                                {form.publishAt &&
                                    new Date(form.publishAt).getTime() > Date.now() ? (
                                    <button
                                        type="button"
                                        className={styles.primaryButton}
                                        onClick={() => createAnnouncement("schedule")}
                                    >
                                        <Clock3 size={15} />
                                        Schedule
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className={styles.primaryButton}
                                        onClick={() => createAnnouncement("publish")}
                                    >
                                        <Send size={15} />
                                        Publish Now
                                    </button>
                                )}
                            </div>

                        </form>
                    </section>
                </div>
            )}

            {/* Business dashboard preview */}
            {previewOpen && previewAnnouncement && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setPreviewOpen(false);
                    }}
                >
                    <section
                        className={styles.previewModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="preview-title"
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.modalEyebrow}>BUSINESS DASHBOARD</span>
                                <h2 id="preview-title">Announcement Preview</h2>
                            </div>
                            <button
                                type="button"
                                className={styles.closeButton}
                                aria-label="Close preview"
                                onClick={() => setPreviewOpen(false)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className={styles.previewCanvas}>
                            <div className={styles.previewTopbar}>
                                <Building2 size={18} />
                                <strong>RetailOS</strong>
                                <span>Business Dashboard</span>
                            </div>

                            <div className={styles.previewContent}>
                                <div className={styles.previewNotice}>
                                    <div className={styles.previewNoticeIcon}>
                                        <Megaphone size={20} />
                                    </div>
                                    <div className={styles.previewNoticeContent}>
                                        <span>PLATFORM ANNOUNCEMENT</span>
                                        <h3>{previewAnnouncement.title}</h3>
                                        <p>{previewAnnouncement.message}</p>
                                        <small>
                                            Published{" "}
                                            {formatDateTime(previewAnnouncement.publishAt)}
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.previewFooter}>
                            <span>
                                Audience: {getAudienceLabel(previewAnnouncement)}
                            </span>
                            <button
                                type="button"
                                className={styles.secondaryButton}
                                onClick={() => setPreviewOpen(false)}
                            >
                                Close Preview
                            </button>
                        </div>
                    </section>
                </div>
            )}

            {/* Archive confirmation */}
            {archiveTarget && (
                <div className={styles.modalOverlay}>
                    <section
                        className={styles.confirmModal}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="archive-title"
                    >
                        <div className={styles.confirmIcon}>
                            <Archive size={22} />
                        </div>
                        <h2 id="archive-title">Archive announcement?</h2>
                        <p>
                            Are you sure you want to archive{" "}
                            <strong>{archiveTarget.title}</strong>? This will update its
                            status in the announcement list.
                        </p>
                        <div className={styles.confirmActions}>
                            <button
                                type="button"
                                className={styles.secondaryButton}
                                onClick={() => setArchiveTarget(null)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className={styles.dangerButton}
                                onClick={archiveAnnouncement}
                            >
                                Archive Announcement
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

function StatCard({
    icon,
    label,
    value,
    hint,
    variant,
}: {
    icon: React.ReactNode;
    label: string;
    value: number;
    hint: string;
    variant: "green" | "blue" | "amber" | "purple";
}) {
    return (
        <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles[variant]}`}>
                {icon}
            </div>
            <div className={styles.statContent}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{hint}</small>
            </div>
        </div>
    );
}

