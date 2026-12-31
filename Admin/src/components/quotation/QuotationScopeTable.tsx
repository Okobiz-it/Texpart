"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  QuotationCurrency,
  SoftwareRow,
  extractNumericQuantity,
  getCurrencySymbol,
  sanitizeDecimalInput,
} from "./quotation-defaults";

interface SyncedSoftwareRowProps {
  row: SoftwareRow;
  index: number;
  currencySymbol: string;
  onUpdate: (index: number, field: keyof SoftwareRow, value: any) => void;
  onRemove: (index: number) => void;
}

function SyncedSoftwareRow({
  row,
  index,
  currencySymbol,
  onUpdate,
  onRemove,
}: SyncedSoftwareRowProps) {
  const scopeRef = useRef<HTMLTextAreaElement>(null);
  const partRef = useRef<HTMLTextAreaElement>(null);
  const manualHeightRef = useRef<number>(38);

  const syncHeights = useCallback(() => {
    const scopeEl = scopeRef.current;
    const partEl = partRef.current;
    if (!scopeEl || !partEl) return;

    scopeEl.style.height = "auto";
    partEl.style.height = "auto";

    const targetHeight = Math.max(
      scopeEl.scrollHeight,
      partEl.scrollHeight,
      manualHeightRef.current,
      38
    );

    scopeEl.style.height = `${targetHeight}px`;
    partEl.style.height = `${targetHeight}px`;
  }, []);

  useEffect(() => {
    syncHeights();
  }, [row.scope, row.particulars, syncHeights]);

  const parsedQty = extractNumericQuantity(row.qty);
  const hasQtyText = Boolean(row.qty && String(row.qty).trim().length > 0);

  return (
    <tr className="hover:bg-slate-50/70 transition-colors align-top border-b border-slate-200">
      <td className="py-2.5 px-2 text-center border-r border-slate-200 align-top w-[52px]">
        <input
          type="text"
          value={row.sl}
          onChange={(e) => onUpdate(index, "sl", e.target.value)}
          className="w-full h-[38px] text-center text-xs font-bold bg-white border border-slate-200 rounded-[4px] focus:outline-none focus:border-[#0066CC]"
        />
      </td>
      <td className="py-2.5 px-2.5 border-r border-slate-200 align-top w-[23%]">
        <textarea
          ref={scopeRef}
          value={row.scope}
          onChange={(e) => onUpdate(index, "scope", e.target.value)}
          onInput={syncHeights}
          placeholder="e.g. Custom Garment Packaging Boxes"
          className="w-full min-h-[38px] text-xs py-2 px-2.5 resize-y font-semibold leading-snug rounded-[4px] border border-slate-200 focus:outline-none focus:border-[#0066CC] overflow-hidden"
          rows={1}
        />
      </td>
      <td className="py-2.5 px-2.5 border-r border-slate-200 align-top">
        <textarea
          ref={partRef}
          value={row.particulars}
          onChange={(e) => onUpdate(index, "particulars", e.target.value)}
          onInput={syncHeights}
          placeholder="e.g. Rigid magnetic closure luxury gift boxes with custom gold foil..."
          className="w-full min-h-[38px] text-xs py-2 px-2.5 resize-y leading-relaxed text-slate-700 rounded-[4px] border border-slate-200 focus:outline-none focus:border-[#0066CC] overflow-hidden"
          rows={1}
        />
      </td>
      <td className="py-2.5 px-2 border-r border-slate-200 align-top w-[120px]">
        <input
          type="text"
          value={row.qty ?? ""}
          onChange={(e) => onUpdate(index, "qty", e.target.value)}
          placeholder="e.g. 200 pcs"
          className="w-full h-[38px] px-2 text-center text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-[4px] focus:outline-none focus:border-[#0066CC]"
        />
        {hasQtyText && parsedQty !== null && String(row.qty).trim() !== String(parsedQty) && (
          <span className="block text-[10px] text-slate-400 text-center mt-0.5 font-mono">
            Qty: {parsedQty}
          </span>
        )}
      </td>
      <td className="py-2.5 px-2 border-r border-slate-200 align-top w-[122px]">
        <div className="relative">
          {currencySymbol && (
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 select-none">
              {currencySymbol}
            </span>
          )}
          <input
            type="text"
            inputMode="decimal"
            value={row.unit_price ?? ""}
            onChange={(e) =>
              onUpdate(index, "unit_price", sanitizeDecimalInput(e.target.value))
            }
            placeholder="0"
            className={`w-full h-[38px] pr-2 text-right text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-[4px] focus:outline-none focus:border-[#0066CC] ${
              currencySymbol ? "pl-5" : "pl-2"
            }`}
          />
        </div>
      </td>
      <td className="py-2.5 px-2 border-r border-slate-200 align-top w-[128px]">
        <div className="relative">
          {currencySymbol && (
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 select-none">
              {currencySymbol}
            </span>
          )}
          <input
            type="text"
            inputMode="decimal"
            value={row.amount ?? ""}
            onChange={(e) =>
              onUpdate(index, "amount", sanitizeDecimalInput(e.target.value))
            }
            placeholder="0"
            title="Auto-calculated from Quantity (PC) × Rate/PC (editable)"
            className={`w-full h-[38px] pr-2 text-right text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-[4px] focus:outline-none focus:border-[#0066CC] ${
              currencySymbol ? "pl-5" : "pl-2"
            }`}
          />
        </div>
      </td>
      <td className="py-2.5 px-2 text-center align-middle w-[48px]">
        <button
          type="button"
          onClick={() => onRemove(index)}
          title="Remove row"
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-[4px] transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
}

interface QuotationScopeTableProps {
  softwareRows: SoftwareRow[];
  currency: QuotationCurrency;
  onCurrencyChange: (currency: QuotationCurrency) => void;
  onAddRow: () => void;
  onUpdateRow: (index: number, field: keyof SoftwareRow, value: any) => void;
  onRemoveRow: (index: number) => void;
}

export default function QuotationScopeTable({
  softwareRows,
  currency,
  onCurrencyChange,
  onAddRow,
  onUpdateRow,
  onRemoveRow,
}: QuotationScopeTableProps) {
  const currencySymbol = getCurrencySymbol(currency);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0066CC] font-bold text-xs flex items-center justify-center">
            2
          </span>
          <h3 className="text-sm font-heading font-bold text-[#0A2540]">
            Scope of Work &amp; Particulars Table
          </h3>
        </div>

        <button
          type="button"
          onClick={onAddRow}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-heading font-bold text-[#0066CC] bg-blue-50 hover:bg-blue-100/80 rounded-[4px] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Scope Row</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-[4px]">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-heading font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-2 px-2 text-center border-r border-slate-200 w-[52px] align-middle">SL</th>
              <th className="py-2 px-2.5 border-r border-slate-200 w-[23%] align-middle">Scope of Work</th>
              <th className="py-2 px-2.5 border-r border-slate-200 align-middle">Particulars &amp; Features</th>
              <th className="py-2 px-2 text-center border-r border-slate-200 w-[120px] align-middle">Quantity (PC)</th>
              <th className="py-1.5 px-2 text-center border-r border-slate-200 w-[122px] align-middle">
                <div className="flex flex-col items-center gap-1">
                  <span className="leading-none">Rate/PC</span>
                  <select
                    value={currency}
                    onChange={(e) => onCurrencyChange(e.target.value as QuotationCurrency)}
                    aria-label="Select currency"
                    className="w-full h-6 px-1.5 text-[10px] font-semibold normal-case tracking-normal text-[#0A2540] bg-white border border-slate-200 hover:border-[#0066CC] rounded-[3px] focus:outline-none focus:border-[#0066CC] cursor-pointer transition-colors"
                  >
                    <option value="NONE">None</option>
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">Dollar ($)</option>
                  </select>
                </div>
              </th>
              <th className="py-2 px-2 text-right border-r border-slate-200 w-[128px] align-middle">
                {currencySymbol ? `Amount (${currencySymbol})` : "Amount"}
              </th>
              <th className="py-2 px-2 text-center w-[48px] align-middle">Action</th>
            </tr>
          </thead>
          <tbody>
            {softwareRows.map((row, index) => (
              <SyncedSoftwareRow
                key={index}
                row={row}
                index={index}
                currencySymbol={currencySymbol}
                onUpdate={onUpdateRow}
                onRemove={onRemoveRow}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
