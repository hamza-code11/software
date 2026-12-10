
"use client";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Search,
  SlidersHorizontal,
  LifeBuoy,
  Clock3,
  AlertTriangle,
  CheckCircle2,
  Eye,
  X,
  Send,
  Paperclip,
  UserRound,
  MessageSquare,
  StickyNote,
  RotateCcw,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Pagination } from "@/components/ui/pagination/pagination";

import { initialSupportTickets } from "../mock/support-tickets-data";
import {
  SUPPORT_ADMINS,
  ticketCategoryLabels,
  ticketPriorityLabels,
  ticketStatusLabels,
} from "../types/support-ticket";

import type {
  SupportTicket,
  TicketMessage,
  TicketPriority,
  TicketStatus,
} from "../types/support-ticket";

import styles from "./SupportTicketsView.module.css";

const PAGE_SIZE = 8;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export function SupportTicketsView() {
  const [tickets, setTickets] = useState<SupportTicket[]>(
    initialSupportTickets
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    null
  );

  const [reply, setReply] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [composerMode, setComposerMode] = useState<"reply" | "note">("reply");

  const selectedTicket =
    tickets.find((ticket) => ticket.id === selectedTicketId) ?? null;

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !query ||
        ticket.ticketNumber.toLowerCase().includes(query) ||
        ticket.businessName.toLowerCase().includes(query) ||
        ticket.subject.toLowerCase().includes(query) ||
        ticket.businessId.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || ticket.priority === priorityFilter;

      const matchesCategory =
        categoryFilter === "all" || ticket.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      );
    });
  }, [tickets, search, statusFilter, priorityFilter, categoryFilter]);

  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openCount = tickets.filter(
    (ticket) => ticket.status === "open"
  ).length;

  const inProgressCount = tickets.filter(
    (ticket) => ticket.status === "in_progress"
  ).length;

  const urgentCount = tickets.filter(
    (ticket) =>
      ticket.priority === "urgent" &&
      !["resolved", "closed"].includes(ticket.status)
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === "resolved"
  ).length;

  const resetPage = (callback: () => void) => {
    callback();
    setCurrentPage(1);
  };

  const updateTicket = (
    ticketId: string,
    updates: Partial<SupportTicket>
  ) => {
    setTickets((previous) =>
      previous.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : ticket
      )
    );
  };

  const addMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedTicket) return;

    const content =
      composerMode === "reply" ? reply.trim() : internalNote.trim();

    if (!content) return;

    const message: TicketMessage = {
      id: `M-${Date.now()}`,
      sender: "Current Admin",
      senderType: "admin",
      message: content,
      createdAt: new Date().toISOString(),
      internal: composerMode === "note",
    };

    updateTicket(selectedTicket.id, {
      messages: [...selectedTicket.messages, message],
    });

    setReply("");
    setInternalNote("");
  };

  const getStatusClass = (status: TicketStatus) => {
    switch (status) {
      case "open":
        return styles.openStatus;
      case "in_progress":
        return styles.progressStatus;
      case "waiting_for_customer":
        return styles.waitingStatus;
      case "resolved":
        return styles.resolvedStatus;
      case "closed":
        return styles.closedStatus;
    }
  };

  const getPriorityClass = (priority: TicketPriority) => {
    switch (priority) {
      case "urgent":
        return styles.urgentPriority;
      case "high":
        return styles.highPriority;
      case "normal":
        return styles.normalPriority;
      case "low":
        return styles.lowPriority;
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <PageHeader
          title="Support Tickets"
          description="Track and resolve support requests from RetailOS businesses."
        />
      </div>

      {/* Summary cards */}
      <section className={styles.statsGrid}>
        <StatCard
          icon={<LifeBuoy size={20} />}
          label="Total Tickets"
          value={tickets.length}
          hint="All support requests"
          variant="green"
        />
        <StatCard
          icon={<Clock3 size={20} />}
          label="Open Tickets"
          value={openCount}
          hint="Waiting to be handled"
          variant="blue"
        />
        <StatCard
          icon={<AlertTriangle size={20} />}
          label="Urgent Tickets"
          value={urgentCount}
          hint="Require immediate attention"
          variant="amber"
        />
        <StatCard
          icon={<CheckCircle2 size={20} />}
          label="Resolved"
          value={resolvedCount}
          hint={`${inProgressCount} currently in progress`}
          variant="purple"
        />
      </section>

      {/* Tickets table */}
      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>All Support Tickets</h2>
            <p>Search, review and manage business support requests.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredTickets.length} results
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="search"
              placeholder="Search ticket, business or subject..."
              value={search}
              onChange={(event) =>
                resetPage(() => setSearch(event.target.value))
              }
            />
          </div>

          <div className={styles.filterSelect}>
            <SlidersHorizontal size={16} />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                resetPage(() => setStatusFilter(event.target.value))
              }
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="waiting_for_customer">
                Waiting for Customer
              </option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className={styles.filterSelect}>
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(event) =>
                resetPage(() => setPriorityFilter(event.target.value))
              }
            >
              <option value="all">All Priority</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className={styles.filterSelect}>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) =>
                resetPage(() => setCategoryFilter(event.target.value))
              }
            >
              <option value="all">All Categories</option>
              <option value="technical">Technical</option>
              <option value="billing">Billing</option>
              <option value="account">Account</option>
              <option value="subscription">Subscription</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>TICKET</th>
                <th>BUSINESS</th>
                <th>SUBJECT</th>
                <th>CATEGORY</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>CREATED DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <strong className={styles.ticketNumber}>
                      {ticket.ticketNumber}
                    </strong>
                  </td>

                  <td>
                    <div className={styles.businessCell}>
                      <strong>{ticket.businessName}</strong>
                      <span>{ticket.businessId}</span>
                    </div>
                  </td>

                  <td>
                    <span className={styles.subjectCell}>
                      {ticket.subject}
                    </span>
                  </td>

                  <td>
                    <span className={styles.categoryBadge}>
                      {ticketCategoryLabels[ticket.category]}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`${styles.priorityBadge} ${getPriorityClass(
                        ticket.priority
                      )}`}
                    >
                      {ticketPriorityLabels[ticket.priority]}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`${styles.statusBadge} ${getStatusClass(
                        ticket.status
                      )}`}
                    >
                      {ticketStatusLabels[ticket.status]}
                    </span>
                  </td>

                  <td className={styles.dateCell}>
                    {formatDate(ticket.createdAt)}
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.actionButton}
                      title="View ticket"
                      aria-label={`View ${ticket.ticketNumber}`}
                      onClick={() => {
                        setSelectedTicketId(ticket.id);
                        setReply("");
                        setInternalNote("");
                        setComposerMode("reply");
                      }}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {paginatedTickets.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyState}>
                      <LifeBuoy size={28} />
                      <strong>No support tickets found</strong>
                      <p>Try changing your search or filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("all");
                          setPriorityFilter("all");
                          setCategoryFilter("all");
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
              {filteredTickets.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              –{Math.min(currentPage * PAGE_SIZE, filteredTickets.length)}
            </strong>{" "}
            of <strong>{filteredTickets.length}</strong>
          </span>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredTickets.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.panelFooter}>
          <span>
            Showing {filteredTickets.length} of {tickets.length} support
            tickets
          </span>
          <span className={styles.footerInfo}>
            <MessageSquare size={15} />
            Business support requests
          </span>
        </div>
      </section>

      {/* Ticket detail drawer */}
      {selectedTicket && (
        <div
          className={styles.drawerOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTicketId(null);
            }
          }}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-drawer-title"
          >
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.drawerEyebrow}>
                  {selectedTicket.ticketNumber}
                </span>
                <h2 id="ticket-drawer-title">Ticket details</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close ticket details"
                onClick={() => setSelectedTicketId(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.ticketIntro}>
                <div className={styles.ticketIntroTop}>
                  <span
                    className={`${styles.statusBadge} ${getStatusClass(
                      selectedTicket.status
                    )}`}
                  >
                    {ticketStatusLabels[selectedTicket.status]}
                  </span>

                  <span
                    className={`${styles.priorityBadge} ${getPriorityClass(
                      selectedTicket.priority
                    )}`}
                  >
                    {ticketPriorityLabels[selectedTicket.priority]} priority
                  </span>
                </div>

                <h3>{selectedTicket.subject}</h3>

                <div className={styles.businessMeta}>
                  <UserRound size={15} />
                  <span>{selectedTicket.businessName}</span>
                  <span>·</span>
                  <span>{selectedTicket.businessId}</span>
                </div>

                <div className={styles.ticketMeta}>
                  <span>
                    Category:{" "}
                    <strong>
                      {ticketCategoryLabels[selectedTicket.category]}
                    </strong>
                  </span>
                  <span>
                    Created:{" "}
                    <strong>{formatDate(selectedTicket.createdAt)}</strong>
                  </span>
                </div>
              </div>

              <div className={styles.managementSection}>
                <h3>Ticket management</h3>

                <div className={styles.managementGrid}>
                  <label>
                    <span>Assigned to</span>
                    <select
                      value={selectedTicket.assignedTo}
                      onChange={(event) =>
                        updateTicket(selectedTicket.id, {
                          assignedTo: event.target.value,
                        })
                      }
                    >
                      <option value="Unassigned">Unassigned</option>
                      {SUPPORT_ADMINS.map((admin) => (
                        <option key={admin} value={admin}>
                          {admin}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span>Priority</span>
                    <select
                      value={selectedTicket.priority}
                      onChange={(event) =>
                        updateTicket(selectedTicket.id, {
                          priority: event.target.value as TicketPriority,
                        })
                      }
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </label>

                  <label className={styles.fullWidth}>
                    <span>Status</span>
                    <select
                      value={selectedTicket.status}
                      onChange={(event) =>
                        updateTicket(selectedTicket.id, {
                          status: event.target.value as TicketStatus,
                        })
                      }
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="waiting_for_customer">
                        Waiting for Customer
                      </option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className={styles.conversationSection}>
                <div className={styles.sectionTitle}>
                  <h3>Conversation</h3>
                  <span>{selectedTicket.messages.length} messages</span>
                </div>

                <div className={styles.messageList}>
                  {selectedTicket.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`${styles.message} ${
                        message.internal ? styles.internalMessage : ""
                      }`}
                    >
                      <div className={styles.messageHeader}>
                        <strong>{message.sender}</strong>
                        <span>
                          {message.internal
                            ? "Internal note"
                            : message.senderType === "business"
                              ? "Business"
                              : "Admin"}
                        </span>
                      </div>

                      <p>{message.message}</p>

                      <time>{formatDateTime(message.createdAt)}</time>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.attachmentsSection}>
                <h3>
                  <Paperclip size={16} />
                  Attachments
                </h3>

                {selectedTicket.attachments.length > 0 ? (
                  <div className={styles.attachmentList}>
                    {selectedTicket.attachments.map((attachment) => (
                      <div key={attachment}>
                        <Paperclip size={14} />
                        <span>{attachment}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.noAttachments}>
                    No attachments provided.
                  </p>
                )}
                <span className={styles.placeholderHint}>
                  Attachment preview is a UI placeholder in this demo.
                </span>
              </div>

              <div className={styles.composerSection}>
                <div className={styles.composerTabs}>
                  <button
                    type="button"
                    className={
                      composerMode === "reply" ? styles.activeTab : ""
                    }
                    onClick={() => setComposerMode("reply")}
                  >
                    <MessageSquare size={15} />
                    Reply
                  </button>

                  <button
                    type="button"
                    className={
                      composerMode === "note" ? styles.activeTab : ""
                    }
                    onClick={() => setComposerMode("note")}
                  >
                    <StickyNote size={15} />
                    Internal note
                  </button>
                </div>

                <form onSubmit={addMessage}>
                  <textarea
                    value={composerMode === "reply" ? reply : internalNote}
                    onChange={(event) =>
                      composerMode === "reply"
                        ? setReply(event.target.value)
                        : setInternalNote(event.target.value)
                    }
                    placeholder={
                      composerMode === "reply"
                        ? "Write a reply to the business..."
                        : "Write an internal note for platform staff..."
                    }
                    rows={4}
                    required
                  />

                  <div className={styles.composerFooter}>
                    <span>
                      {composerMode === "note"
                        ? "Only platform admins can see this note."
                        : "This reply will appear in the conversation."}
                    </span>

                    <button type="submit" className={styles.sendButton}>
                      <Send size={15} />
                      {composerMode === "reply" ? "Send Reply" : "Add Note"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </aside>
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

