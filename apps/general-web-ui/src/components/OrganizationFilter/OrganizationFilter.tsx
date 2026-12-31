import { useState } from "react";
import { text } from "@/text";
import type { Filters } from "@/search";
import styles from "./OrganizationFilter.module.css";

const labels = text.organizationFilter;
const limits = [5000, 10000, 30000];

export function OrganizationFilter({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const { frequencies = [] } = filters;
  const [custom, setCustom] = useState(false);
  const [amount, setAmount] = useState("10000");

  function setCost(value: string) {
    onChange({
      ...filters,
      maxAnnualCost: value === "" ? undefined : Number(value),
    });
  }

  return (
    <div className={styles.fields}>
      <label>
        {labels.category}
        <select
          value={filters.category ?? ""}
          onChange={(e) =>
            onChange({ ...filters, category: e.target.value || undefined })
          }
        >
          <option value="">{labels.all}</option>
          {labels.categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <div role="group" aria-label={labels.frequency}>
        {labels.frequency}
        <div className={styles.choices}>
          {labels.frequencies.map((frequency) => {
            const selected = frequencies.includes(frequency);
            return (
              <button
                key={frequency}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onChange({
                    ...filters,
                    frequencies: selected
                      ? frequencies.filter((value) => value !== frequency)
                      : [...frequencies, frequency],
                  })
                }
              >
                {frequency}
              </button>
            );
          })}
        </div>
      </div>
      <label>
        {labels.cost}
        <select
          value={custom ? "custom" : (filters.maxAnnualCost ?? "")}
          onChange={(e) => {
            const value = e.target.value;
            setCustom(value === "custom");
            setCost(value === "custom" ? amount : value);
          }}
        >
          <option value="">{labels.unlimited}</option>
          <option value="0">{labels.free}</option>
          {limits.map((limit) => (
            <option key={limit} value={limit}>
              {labels.limit({ amount: limit })}
            </option>
          ))}
          <option value="custom">{labels.custom}</option>
        </select>
      </label>
      {custom && (
        <label className={styles.amount}>
          {labels.annual}
          <input
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(e) => {
              const value = e.target.value.normalize("NFKC");
              if (!/^\d*$/.test(value)) return;
              setAmount(value);
              setCost(value);
            }}
          />
          {labels.yenLimit}
        </label>
      )}
    </div>
  );
}
