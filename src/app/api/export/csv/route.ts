import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth-server";
import { getJakartaMonthRange } from "@/lib/datetime";
import {
  getMonthlyReport,
  isValidReportMonth,
} from "@/lib/monthly-report";

const transactionDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function escapeCsv(value: string, untrustedText = false): string {
  const safeValue =
    untrustedText && /^\s*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

function buildCsv(
  transactions: Awaited<ReturnType<typeof getMonthlyReport>>["transactions"],
  summaries: Awaited<ReturnType<typeof getMonthlyReport>>["summaries"],
): string {
  const rows: string[][] = [
    ["Daftar Transaksi"],
    ["Tanggal dan waktu (Asia/Jakarta)", "Jenis", "Kategori", "Catatan", "Jumlah (Rp)"],
  ];

  for (const transaction of transactions) {
    rows.push([
      transactionDateFormatter.format(new Date(transaction.occurred_at)),
      transaction.type === "income" ? "Pemasukan" : "Pengeluaran",
      transaction.category,
      transaction.note ?? "",
      String(transaction.amount),
    ]);
  }

  rows.push(
    [],
    ["Rekap Bulanan"],
    [
      "Bulan",
      "Saldo awal (Rp)",
      "Pemasukan (Rp)",
      "Pengeluaran (Rp)",
      "Selisih (Rp)",
      "Saldo akhir (Rp)",
    ],
  );

  for (const summary of summaries) {
    rows.push([
      summary.month,
      summary.openingBalance.toString(),
      summary.income.toString(),
      summary.expense.toString(),
      summary.difference.toString(),
      summary.closingBalance.toString(),
    ]);
  }

  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((value, index) => escapeCsv(value, row.length === 5 && index === 3))
          .join(","),
      )
      .join("\r\n")
  );
}

export async function GET(request: NextRequest) {
  await requireSession();

  const selectedMonths = request.nextUrl.searchParams.getAll("month");
  if (selectedMonths.length > 1) {
    return NextResponse.json(
      { error: "Pilih satu bulan untuk ekspor." },
      { status: 400 },
    );
  }

  const month = selectedMonths[0];
  if (month !== undefined && !isValidReportMonth(month)) {
    return NextResponse.json(
      { error: "Format bulan ekspor tidak valid." },
      { status: 400 },
    );
  }

  const report = await getMonthlyReport();
  const summaries = month
    ? report.summaries.filter((summary) => summary.month === month)
    : report.summaries;

  if (month && summaries.length === 0) {
    return NextResponse.json(
      { error: "Rekap untuk bulan tersebut tidak ditemukan." },
      { status: 404 },
    );
  }

  const range = month ? getJakartaMonthRange(month) : null;
  const transactions = range
    ? report.transactions.filter((transaction) => {
        const occurredAt = new Date(transaction.occurred_at);
        return (
          occurredAt >= new Date(range.start) &&
          occurredAt < new Date(range.end)
        );
      })
    : report.transactions;
  const filename = month ? `centflow-${month}.csv` : "centflow-all.csv";
  const csv = buildCsv(transactions, summaries);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
