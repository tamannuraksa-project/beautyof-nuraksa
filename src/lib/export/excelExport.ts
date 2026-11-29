import type ExcelJS from 'exceljs';

export interface ExcelSheetColumn {
  header: string;
  key: string;
  width?: number;
  isCurrency?: boolean;
}

export interface ExcelSummaryRow {
  label: string;
  value: string | number;
  isCurrency?: boolean;
}

export interface ExtraExcelSheet {
  sheetName: string;
  reportTitle: string;
  columns: ExcelSheetColumn[];
  rows: Array<Record<string, unknown>>;
}

function writeTableSheet(
  sheet: ExcelJS.Worksheet,
  reportTitle: string,
  periodLabel: string,
  summaryRows: ExcelSummaryRow[],
  columns: ExcelSheetColumn[],
  rows: Array<Record<string, unknown>>
) {
  sheet.addRow(['TAHURA NURAKSA, LOMBOK BARAT, NUSA TENGGARA BARAT']);
  sheet.addRow([reportTitle]);
  sheet.addRow([`Periode: ${periodLabel} | Zona Waktu: Asia/Makassar (WITA)`]);
  sheet.addRow([]);

  sheet.getRow(1).font = { bold: true, size: 13 };
  sheet.getRow(2).font = { bold: true, size: 11 };

  if (summaryRows.length > 0) {
    const summaryTitleRow = sheet.addRow(['RINGKASAN']);
    summaryTitleRow.font = { bold: true, size: 11 };
    summaryRows.forEach((s) => {
      const added = sheet.addRow([s.label, s.value]);
      if (s.isCurrency) {
        added.getCell(2).numFmt = '"Rp"#,##0';
      }
    });
    sheet.addRow([]);
  }

  const headerRow = sheet.addRow(columns.map((c) => c.header));
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF062B43' },
    };
  });

  rows.forEach((r) => {
    const added = sheet.addRow(columns.map((c) => r[c.key] ?? ''));
    columns.forEach((c, idx) => {
      if (c.isCurrency) {
        const cell = added.getCell(idx + 1);
        cell.numFmt = '"Rp"#,##0';
      }
    });
  });

  columns.forEach((c, idx) => {
    const baseWidth = c.width || 22;
    sheet.getColumn(idx + 1).width = idx === 0 && summaryRows.length > 0 ? Math.max(baseWidth, 58) : baseWidth;
  });
}

export async function exportReportToExcel(options: {
  fileName: string;
  sheetName: string;
  reportTitle: string;
  periodLabel: string;
  summaryRows: ExcelSummaryRow[];
  columns: ExcelSheetColumn[];
  rows: Array<Record<string, unknown>>;
  extraSheets?: ExtraExcelSheet[];
}): Promise<void> {
  const ExcelJSModule = (await import('exceljs')).default;
  const workbook = new ExcelJSModule.Workbook();
  workbook.creator = 'Sistem Informasi Wisata Tahura Nuraksa';
  workbook.created = new Date();

  const mainSheet = workbook.addWorksheet(options.sheetName.slice(0, 31));
  writeTableSheet(
    mainSheet,
    options.reportTitle,
    options.periodLabel,
    options.summaryRows,
    options.columns,
    options.rows
  );

  if (options.extraSheets && options.extraSheets.length > 0) {
    options.extraSheets.forEach((extra) => {
      const sheet = workbook.addWorksheet(extra.sheetName.slice(0, 31));
      writeTableSheet(
        sheet,
        extra.reportTitle,
        options.periodLabel,
        [],
        extra.columns,
        extra.rows
      );
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = options.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
