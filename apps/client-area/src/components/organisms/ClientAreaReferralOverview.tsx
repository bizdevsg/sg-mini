"use client";

import { useMemo, useState } from "react";
import { Check, Coins, Link2, UserPlus } from "lucide-react";

import { ClientAreaReferralPillButton } from "@/components/atoms/ClientAreaReferralPillButton";
import { ClientAreaReferralStatCard } from "@/components/atoms/ClientAreaReferralStatCard";
import { ClientAreaReferralClientsTable } from "@/components/molecules/ClientAreaReferralClientsTable";
import { ClientAreaReferralLeadsTable } from "@/components/molecules/ClientAreaReferralLeadsTable";
import { ClientAreaReferralOverviewHeader } from "@/components/molecules/ClientAreaReferralOverviewHeader";
import { ClientAreaReferralPagination } from "@/components/molecules/ClientAreaReferralPagination";
import { ClientAreaReferralPrivacyNotice } from "@/components/molecules/ClientAreaReferralPrivacyNotice";
import { ClientAreaReferralTableToolbar } from "@/components/molecules/ClientAreaReferralTableToolbar";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { formatReferralLot } from "@/lib/client-area-referral-dashboard.shared";
import {
  DEFAULT_REFERRAL_FILTERS,
  REFERRAL_CLIENT_SORTS,
  REFERRAL_LEAD_SORTS,
  countReferralLeadsByStatus,
  fillReferralTemplate,
  filterReferralClients,
  filterReferralLeads,
  getReferralOverviewCopy,
  paginateReferralItems,
  type ReferralClient,
  type ReferralFilters,
  type ReferralLead,
  type ReferralLeadStatusFilter,
} from "@/lib/client-area-referral-overview.shared";
import type { AppLocale } from "@/locales";

type OverviewTab = "clients" | "leads";

type ClientAreaReferralOverviewProps = {
  clients: ReferralClient[];
  isSample: boolean;
  leads: ReferralLead[];
  locale: AppLocale;
};

const ICON_CLASS_NAME = "h-6 w-6";

export function ClientAreaReferralOverview({
  clients,
  isSample,
  leads,
  locale,
}: ClientAreaReferralOverviewProps) {
  const copy = getReferralOverviewCopy(locale);
  const [tab, setTab] = useState<OverviewTab>("clients");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(DEFAULT_REFERRAL_FILTERS);
  const [leadStatus, setLeadStatus] = useState<ReferralLeadStatusFilter>("all");
  const [page, setPage] = useState(1);

  const filteredClients = useMemo(
    () => filterReferralClients(clients, query, filters),
    [clients, query, filters],
  );
  const filteredLeads = useMemo(
    () => filterReferralLeads(leads, query, leadStatus, filters),
    [leads, query, leadStatus, filters],
  );
  const leadCounts = useMemo(() => countReferralLeadsByStatus(leads), [leads]);

  const isClientsTab = tab === "clients";
  const clientsPage = paginateReferralItems(filteredClients, page);
  const leadsPage = paginateReferralItems(filteredLeads, page);
  const pageData = isClientsTab ? clientsPage : leadsPage;
  const isFiltering =
    query.trim() !== "" ||
    filters.from !== "" ||
    filters.to !== "" ||
    (isClientsTab
      ? filters.validation !== "all"
      : filters.accountType !== "all" || leadStatus !== "all");
  const section = isClientsTab ? copy.clients : copy.leads;
  const emptyMessage = isFiltering ? copy.noResults : section.empty;

  function resetFilters() {
    setQuery("");
    setLeadStatus("all");
    setFilters(DEFAULT_REFERRAL_FILTERS);
    setPage(1);
  }

  function selectTab(nextTab: OverviewTab) {
    setTab(nextTab);
    resetFilters();
  }

  function updateFilters(patch: Partial<ReferralFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  }

  const sortOptions = (
    isClientsTab ? REFERRAL_CLIENT_SORTS : REFERRAL_LEAD_SORTS
  ).map((value) => ({ label: copy.filters.sortOptions[value], value }));
  const categorySelect = isClientsTab
    ? {
        label: copy.filters.validation,
        onChange: (value: string) =>
          updateFilters({
            validation: value as ReferralFilters["validation"],
          }),
        options: [
          { label: copy.filters.all, value: "all" },
          { label: copy.filters.valid, value: "valid" },
          { label: copy.filters.pending, value: "pending" },
        ],
        value: filters.validation,
      }
    : {
        label: copy.filters.accountType,
        onChange: (value: string) =>
          updateFilters({
            accountType: value as ReferralFilters["accountType"],
          }),
        options: [
          { label: copy.filters.all, value: "all" },
          { label: copy.leads.accountLive, value: "live" },
          { label: copy.leads.accountDemo, value: "demo" },
        ],
        value: filters.accountType,
      };

  const totalAccounts = clients.reduce(
    (sum, client) => sum + client.totalAccounts,
    0,
  );
  const totalLotSide = clients.reduce(
    (sum, client) => sum + client.totalLotSide,
    0,
  );

  return (
    <div className="space-y-6">
      <ClientAreaReferralOverviewHeader
        backHref={resolveLocalizedHref(
          locale,
          "/client-area/account/kode-referal/dashboard",
        )}
        backLabel={copy.back}
        breadcrumbCurrent={copy.breadcrumbCurrent}
        breadcrumbRoot={copy.breadcrumbRoot}
        sampleBadge={isSample ? copy.sampleBadge : undefined}
        subtitle={copy.subtitle}
        title={copy.title}
      />

      <div className="flex flex-wrap gap-3" role="tablist">
        <ClientAreaReferralPillButton
          active={isClientsTab}
          count={clients.length}
          onClick={() => selectTab("clients")}
          variant="tab"
        >
          {copy.tabs.clients}
        </ClientAreaReferralPillButton>
        <ClientAreaReferralPillButton
          active={!isClientsTab}
          count={leads.length}
          onClick={() => selectTab("leads")}
          variant="tab"
        >
          {copy.tabs.leads}
        </ClientAreaReferralPillButton>
      </div>

      {isClientsTab ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <ClientAreaReferralStatCard
            hint={copy.clients.stats.total.hint}
            icon={<Check aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.clients.stats.total.label}
            value={String(clients.length)}
          />
          <ClientAreaReferralStatCard
            hint={copy.clients.stats.accounts.hint}
            icon={<Coins aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.clients.stats.accounts.label}
            value={String(totalAccounts)}
          />
          <ClientAreaReferralStatCard
            hint={copy.clients.stats.lot.hint}
            icon={<Link2 aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.clients.stats.lot.label}
            value={formatReferralLot(totalLotSide)}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ClientAreaReferralStatCard
            hint={copy.leads.stats.total.hint}
            icon={<Check aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.leads.stats.total.label}
            value={String(leads.length)}
          />
          <ClientAreaReferralStatCard
            hint={copy.leads.stats.noDeposit.hint}
            icon={<UserPlus aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.leads.stats.noDeposit.label}
            value={String(leadCounts.no_deposit)}
          />
          <ClientAreaReferralStatCard
            hint={copy.leads.stats.awaitingKyc.hint}
            icon={<Coins aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.leads.stats.awaitingKyc.label}
            value={String(leadCounts.awaiting_kyc)}
          />
          <ClientAreaReferralStatCard
            hint={copy.leads.stats.incomplete.hint}
            icon={<Link2 aria-hidden="true" className={ICON_CLASS_NAME} />}
            label={copy.leads.stats.incomplete.label}
            value={String(leadCounts.incomplete)}
          />
        </div>
      )}

      <ClientAreaReferralPrivacyNotice
        description={copy.privacy.description}
        title={copy.privacy.title}
      />

      <section
        className="space-y-5 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 backdrop-blur-lg sm:p-7"
        role="tabpanel"
      >
        <ClientAreaReferralTableToolbar
          search={{
            label: copy.searchLabel,
            onChange: (value) => {
              setQuery(value);
              setPage(1);
            },
            placeholder: copy.searchPlaceholder,
            value: query,
          }}
          labels={{
            apply: copy.filters.apply,
            button: copy.filters.button,
            close: copy.filters.close,
          }}
          dates={[
            {
              label: copy.filters.from,
              max: filters.to,
              onChange: (from) => updateFilters({ from }),
              value: filters.from,
            },
            {
              label: copy.filters.to,
              min: filters.from,
              onChange: (to) => updateFilters({ to }),
              value: filters.to,
            },
          ]}
          reset={{
            disabled: !isFiltering && filters.sort === "newest",
            label: copy.filters.reset,
            onClick: resetFilters,
          }}
          selects={[
            {
              label: copy.filters.sort,
              onChange: (value) =>
                updateFilters({ sort: value as ReferralFilters["sort"] }),
              options: sortOptions,
              value: filters.sort,
            },
            categorySelect,
          ]}
          subtitle={section.subtitle}
          title={section.title}
        />

        {isClientsTab ? (
          <ClientAreaReferralClientsTable
            clients={clientsPage.items}
            copy={copy}
            emptyMessage={emptyMessage}
            locale={locale}
          />
        ) : (
          <ClientAreaReferralLeadsTable
            copy={copy}
            emptyMessage={emptyMessage}
            leads={leadsPage.items}
            locale={locale}
            onStatusChange={(status) => {
              setLeadStatus(status);
              setPage(1);
            }}
            status={leadStatus}
          />
        )}

        {pageData.total > 0 ? (
          <ClientAreaReferralPagination
            labels={copy.pagination}
            onPageChange={setPage}
            page={pageData.page}
            pageCount={pageData.pageCount}
            showing={fillReferralTemplate(section.showing, {
              count: pageData.items.length,
              total: pageData.total,
            })}
          />
        ) : null}
      </section>
    </div>
  );
}
